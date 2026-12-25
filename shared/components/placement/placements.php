<?php

declare(strict_types=1);

if (!defined('ABSPATH')) {
    exit(0);
}

// Each standalone plugin loads its own copy, even when both are active.
return new class {
    private string $blockName;
    private string $shortcode;

    private const STATUSES = ['publish', 'draft', 'pending', 'private', 'future'];
    private const PER_PAGE = 20;

    public function register(string $namespace, string $blockName, string $shortcode, ?callable $allowWidget = null): void {
        $this->blockName = $blockName;
        $this->shortcode = $shortcode;
        $permission = static function (\WP_REST_Request $request) use ($allowWidget): bool {
            return current_user_can('manage_options') && (!$allowWidget || $allowWidget($request['widgetId']));
        };
        $widget = [
            'required' => true,
            'type' => 'string',
            'pattern' => '^[a-zA-Z0-9_-]{1,128}\z',
        ];
        register_rest_route($namespace, '/placements', [
            [
                'methods' => \WP_REST_Server::READABLE,
                'permission_callback' => $permission,
                'callback' => [$this, 'listing'],
                'args' => [
                    'widgetId' => $widget,
                    'type' => ['default' => 'all', 'enum' => ['all', 'page', 'post'], 'type' => 'string'],
                    'search' => ['default' => '', 'type' => 'string', 'sanitize_callback' => 'sanitize_text_field'],
                    'page' => ['default' => 1, 'type' => 'integer', 'minimum' => 1],
                ],
            ],
            [
                'methods' => \WP_REST_Server::CREATABLE,
                'permission_callback' => $permission,
                'callback' => [$this, 'place'],
                'args' => [
                    'widgetId' => $widget,
                    'position' => ['required' => true, 'type' => 'string', 'enum' => ['start', 'end']],
                    'targets' => [
                        'required' => true,
                        'type' => 'array',
                        'minItems' => 1,
                        'maxItems' => 10,
                        'items' => [
                            'type' => 'object',
                            'required' => ['id', 'version'],
                            'properties' => [
                                'id' => ['type' => 'integer', 'minimum' => 1],
                                'version' => ['type' => 'string'],
                            ],
                        ],
                    ],
                ],
            ],
        ]);
    }

    private static function canEdit(\WP_Post $post): bool {
        if (
            !in_array($post->post_type, ['page', 'post'], true)
            || !in_array($post->post_status, self::STATUSES, true)
            || !current_user_can('edit_post', $post->ID)
        ) {
            return false;
        }
        // The posts index renders the query loop instead of the page content.
        if ($post->ID === (int) get_option('page_for_posts') && get_option('show_on_front') === 'page') {
            return false;
        }
        return in_array($post->post_status, ['draft', 'pending'], true)
            || current_user_can(get_post_type_object($post->post_type)->cap->publish_posts);
    }

    private static function version(\WP_Post $post): string {
        // A draft may have gone live or changed in another editor since selection.
        return wp_hash(wp_json_encode([
            $post->ID, $post->post_type, $post->post_status, $post->post_modified_gmt,
            $post->post_title, $post->post_content,
        ]));
    }

    private function containsWidget(string $content, string $widgetId): bool {
        if (strpos($content, $widgetId) === false) {
            return false;
        }
        if (has_block($this->blockName, $content)) {
            $blocks = parse_blocks($content);
            while ($blocks) {
                $block = array_pop($blocks);
                if ($block['blockName'] === $this->blockName && ($block['attrs']['widgetId'] ?? '') === $widgetId) {
                    return true;
                }
                foreach ($block['innerBlocks'] as $child) {
                    $blocks[] = $child;
                }
            }
        }
        preg_match_all('/' . get_shortcode_regex([$this->shortcode]) . '/s', $content, $matches, PREG_SET_ORDER);
        foreach ($matches as $match) {
            if ($match[1] === '[' && $match[6] === ']') {
                continue;
            }
            $attrs = shortcode_parse_atts($match[3]);
            if (($attrs['id'] ?? '') === $widgetId) {
                return true;
            }
        }
        return false;
    }

    public function listing(\WP_REST_Request $request): \WP_REST_Response {
        $query = new \WP_Query([
            'post_type' => $request['type'] === 'all' ? ['page', 'post'] : $request['type'],
            'post_status' => self::STATUSES,
            'posts_per_page' => self::PER_PAGE,
            'paged' => (int) $request['page'],
            's' => $request['search'],
            'ignore_sticky_posts' => true,
            'orderby' => ['modified' => 'DESC', 'ID' => 'DESC'],
        ]);
        $items = [];
        foreach ($query->posts as $post) {
            if (!self::canEdit($post)) {
                continue;
            }
            $items[] = [
                'id' => $post->ID,
                'type' => $post->post_type,
                'title' => $post->post_title,
                'status' => $post->post_status,
                'version' => self::version($post),
                'added' => $this->containsWidget($post->post_content, $request['widgetId']),
                'editor' => use_block_editor_for_post($post),
                'url' => $post->post_status === 'publish' ? get_permalink($post) : '',
            ];
        }
        $creatable = [];
        foreach (['page', 'post'] as $type) {
            if (current_user_can(get_post_type_object($type)->cap->create_posts) && use_block_editor_for_post_type($type)) {
                $creatable[] = $type;
            }
        }
        return new \WP_REST_Response([
            'items' => $items,
            'pages' => (int) $query->max_num_pages,
            'creatable' => $creatable,
        ]);
    }

    public function place(\WP_REST_Request $request): \WP_REST_Response {
        require_once ABSPATH . 'wp-admin/includes/post.php';

        $results = [];
        foreach ($request['targets'] as $target) {
            $id = (int) $target['id'];
            if (!isset($results[$id])) {
                $results[$id] = $this->insert($id, $target['version'], $request['widgetId'], $request['position']);
            }
        }
        return new \WP_REST_Response($results);
    }

    private function insert(int $id, string $version, string $widgetId, string $position): string {
        $post = get_post($id);
        if (!$post || !self::canEdit($post)) {
            return 'unavailable';
        }
        $content = $post->post_content;
        if ($this->containsWidget($content, $widgetId)) {
            return 'exists';
        }
        if (!hash_equals(self::version($post), $version)) {
            return 'changed';
        }
        if (wp_check_post_lock($id)) {
            return 'locked';
        }

        // Keep classic content in its original format. Do not reserialize existing blocks.
        $embed = sprintf('[%s id="%s"]', $this->shortcode, $widgetId);
        if (has_blocks($content) || ($content === '' && use_block_editor_for_post($post))) {
            $embed = '<!-- wp:' . $this->blockName . ' ' . wp_json_encode(['widgetId' => $widgetId]) . ' /-->';
        }
        $updated = $content === '' ? $embed : ($position === 'start'
            ? $embed . "\n\n" . $content
            : $content . "\n\n" . $embed);
        $saved = wp_update_post(wp_slash(['ID' => $id, 'post_content' => $updated]), true);
        if (is_wp_error($saved) || !$saved) {
            return 'failed';
        }
        return $this->containsWidget((string) get_post_field('post_content', $id, 'raw'), $widgetId) ? 'added' : 'failed';
    }
};
