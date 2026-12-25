<?php
/**
 * Plugin Name: Jotform Banner Builder
 * Plugin URI: https://wordpress.org/plugins/jotform-banner-builder/
 * Description: Create promotional banners with images, videos, coupons, countdowns and email signup.
 * Version: 1.0.4
 * Author: Jotform
 * Author URI: https://www.jotform.com/
 * License: GPLv2 or later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Requires at least: 6.5
 * Requires PHP: 8.0
 * Text Domain: jotform-banner-builder
 *
 * @package JotformBannerBuilder
 */

namespace JotformBannerBuilder;

defined( 'ABSPATH' ) || exit;

const VERSION = '1.0.4';
require_once __DIR__ . '/classes/class-settings.php';
require_once __DIR__ . '/classes/class-registry.php';
require_once __DIR__ . '/classes/class-api.php';
require_once __DIR__ . '/classes/class-platform.php';

add_action( 'rest_api_init', array( Platform::class, 'register' ) );
add_action(
	'admin_menu',
	static function () {
		$title = __( 'Jotform Banner Builder', 'jotform-banner-builder' );
		add_menu_page(
			$title,
			$title,
			'manage_options',
			'jotform-banner-builder',
			static function () {
				if ( current_user_can( 'manage_options' ) ) {
					echo '<div class="wrap"><h1>' . esc_html( get_admin_page_title() ) . '</h1><div id="jotform-banner-builder-app"></div></div>';
				}
			},
			'dashicons-cover-image'
		);
	}
);

add_action(
	'admin_enqueue_scripts',
	static function ( $hook ) {
		if ( 'toplevel_page_jotform-banner-builder' !== $hook || ! current_user_can( 'manage_options' ) ) {
			return;
		}
		wp_enqueue_media();
		$base = plugin_dir_url( __FILE__ ) . 'lib/app/app.';
		wp_enqueue_script( 'jotform-banner-builder-app', $base . 'js', array( 'wp-element' ), VERSION, true );
		wp_enqueue_style( 'jotform-banner-builder-app', $base . 'css', array(), VERSION );
		wp_localize_script(
			'jotform-banner-builder-app',
			'jotformBannerBuilder',
			array(
				'endpoint' => rest_url( 'jotform-banner-builder/v1/platform' ),
				'nonce'    => wp_create_nonce( 'wp_rest' ),
			)
		);
	}
);

/**
 * Render a separate mount for each shortcode or block instance.
 *
 * @param array|string $attributes Shortcode or block attributes.
 * @return string
 */
function embed( $attributes = array() ): string {
	$args = is_array( $attributes ) ? $attributes : array();
	$id   = $args['id'] ?? $args['widgetId'] ?? '';
	if ( ! Settings::valid_id( $id ) ) {
		return '';
	}
	$item = Registry::active()[ $id ] ?? null;
	if ( ! $item ) {
		return '';
	}
	wp_enqueue_script( 'jotform-banner-builder-embed', plugins_url( 'src/embed.js', __FILE__ ), array(), VERSION, true );
	$mount  = wp_unique_id( 'jotform-banner-builder-' );
	$config = array(
		'id'     => $id,
		'mount'  => $mount,
		'source' => $item['site'] . '/website-widgets/embed/' . $id,
	);
	wp_add_inline_script(
		'jotform-banner-builder-embed',
		'window.jotformBannerBuilderMounts = window.jotformBannerBuilderMounts || []; window.jotformBannerBuilderMounts.push('
		. wp_json_encode( $config, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ) . ');',
		'before'
	);
	return '<div id="' . esc_attr( $mount ) . '"></div>';
}

add_action(
	'init',
	static function () {
		add_shortcode( 'jotform_banner_builder_widget', __NAMESPACE__ . '\\embed' );
		wp_register_script(
			'jotform-banner-builder-block',
			plugins_url( 'blocks/editor.js', __FILE__ ),
			array( 'wp-element', 'wp-components', 'wp-blocks', 'wp-block-editor', 'wp-i18n' ),
			VERSION,
			true
		);
		register_block_type(
			'jotform-banner-builder/banner',
			array(
				'api_version'     => 3,
				'title'           => __( 'Jotform Banner Builder', 'jotform-banner-builder' ),
				'category'        => 'widgets',
				'attributes'      => array(
					'widgetId' => array(
						'type'    => 'string',
						'default' => '',
					),
				),
				'editor_script'   => 'jotform-banner-builder-block',
				'render_callback' => __NAMESPACE__ . '\\embed',
			)
		);
	}
);

add_action(
	'enqueue_block_editor_assets',
	static function () {
		$choices = array();
		foreach ( Registry::active() as $id => $item ) {
			$choices[] = array(
				'label' => $item['name'],
				'value' => $id,
			);
		}
		wp_localize_script( 'jotform-banner-builder-block', 'jotformBannerBuilderOptions', $choices );
	}
);
