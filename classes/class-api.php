<?php
/**
 * Requests to the Banner service.
 *
 * @package JotformBannerBuilder
 */

namespace JotformBannerBuilder;

defined( 'ABSPATH' ) || exit;

/** Requests to the Banner service. */
final class Api {

	/**
	 * Verified service credentials, empty for gallery reads.
	 *
	 * @var array
	 */
	private array $connection;
	private const LIST_PATH = '/website-widgets/mywidgets/banner';

	/**
	 * Use a verified connection or anonymous catalog access.
	 *
	 * @param array $connection Verified account details.
	 */
	public function __construct( array $connection = array() ) {
		$this->connection = $connection;
	}

	/**
	 * Send a request to the service without following redirects.
	 *
	 * @param string     $method HTTP method.
	 * @param string     $path Relative service path.
	 * @param array|null $body Structured settings or action parameters.
	 * @return array
	 * @throws \RuntimeException If the service request fails.
	 */
	private function request( string $method, string $path, ?array $body = null ): array {
		$args = array(
			'method'      => $method,
			'timeout'     => 25,
			'redirection' => 0,
			'headers'     => array( 'Accept' => 'application/json' ),
		);
		$base = 'https://api.jotform.com';
		if ( $this->connection ) {
			$base                      = $this->connection['api'];
			$args['headers']['APIKEY'] = $this->connection['key'];
		}
		if ( null !== $body ) {
			$args['headers']['Content-Type'] = 'application/json';
			$args['body']                    = wp_json_encode( $body );
		}
		$response = wp_safe_remote_request( $base . $path, $args );
		$status   = wp_remote_retrieve_response_code( $response );
		$payload  = json_decode( wp_remote_retrieve_body( $response ), true );
		if ( $this->connection && ( 401 === $status || ( $payload['responseCode'] ?? null ) === 401 ) ) {
			throw new \RuntimeException( 'Please sign in again to publish. Your draft is available.', 401 );
		}
		if ( 200 !== $status || ( $payload['responseCode'] ?? null ) !== 200 || ! is_array( $payload['content'] ?? null ) ) {
			throw new \RuntimeException( 'Jotform could not complete the request. Please try again.', 502 );
		}
		return $payload['content'];
	}

	/**
	 * Load all styles in catalog order and project each schema onto the supported fields.
	 *
	 * @return array
	 */
	public function gallery(): array {
		$styles = array();
		$page   = 1;
		do {
			$data = $this->request(
				'GET',
				'/website-widgets/templates/' . Settings::TEMPLATE
				. '/gallery-templates?language=en&limit=24&page=' . $page
			);
			++$page;
			Settings::require_valid( is_array( $data['templates'] ?? null ) && is_numeric( $data['total'] ?? null ) );
			$before = count( $styles );
			foreach ( $data['templates'] as $template ) {
				$id = $template['id'] ?? '';
				Settings::require_valid(
					Settings::valid_id( $id ) && is_array( $template['schema'] ?? null )
					&& is_string( $template['slug'] ?? null ) && preg_match( '/^[a-z0-9-]+$/D', $template['slug'] )
				);
				$image = esc_url_raw( $template['screenshot'] ?? '', array( 'https' ) );
				Settings::require_valid( in_array( wp_parse_url( $image, PHP_URL_HOST ), array( 'www.jotform.com', 'cdn.jotfor.ms' ), true ) );
				$color         = $template['thumbnailBackgroundColor'] ?? '';
				$styles[ $id ] = array(
					'id'       => $id,
					'slug'     => $template['slug'],
					'title'    => Settings::name( $template['title'] ?? null ),
					'image'    => $image,
					'color'    => is_string( $color ) && preg_match( '/^#[0-9a-f]{6}$/iD', $color ) ? $color
						: ( ( $template['thumbnailTheme'] ?? '' ) === 'dark' ? '#323B5C' : '#F9F9FF' ),
					'settings' => Settings::from_schema( $template['schema'] ),
				);
			}
			$current = count( $styles );
			Settings::require_valid( $current > $before );
		} while ( $current < $data['total'] );
		Settings::require_valid( ( $styles[ Settings::TEMPLATE ]['slug'] ?? '' ) === 'banner' );
		return array_values( $styles );
	}

	/**
	 * Verify the template, account and requested ID before reading a widget.
	 *
	 * @param array  $widget Widget returned by the service.
	 * @param string $expected Requested widget ID when editing.
	 * @return array
	 */
	private function row( array $widget, string $expected = '' ): array {
		$id = $widget['id'] ?? '';
		Settings::require_valid(
			Settings::valid_id( $id ) && ( ! $expected || $expected === $id )
			&& ( $widget['template_id'] ?? '' ) === Settings::TEMPLATE
			&& ( $widget['username'] ?? '' ) === $this->connection['username']
			&& in_array( $widget['status'] ?? '', array( 'ACTIVE', 'INACTIVE', 'DELETED' ), true )
		);
		return array(
			'id'      => $id,
			'name'    => Settings::name( $widget['name'] ?? null ),
			'status'  => $widget['status'],
			'created' => sanitize_text_field( $widget['created_at'] ?? '' ),
		);
	}

	/**
	 * List manageable banners for the connected user.
	 *
	 * @return array
	 */
	public function widgets(): array {
		$data = $this->request( 'GET', self::LIST_PATH );
		Settings::require_valid( is_array( $data['all_widgets'] ?? null ) );
		$rows = array();
		foreach ( $data['all_widgets'] as $widget ) {
			if ( ( $widget['template_id'] ?? '' ) !== Settings::TEMPLATE || ( $widget['username'] ?? '' ) !== $this->connection['username']
				|| ! in_array( $widget['status'] ?? '', array( 'ACTIVE', 'INACTIVE' ), true ) ) {
				continue;
			}
			$row = $this->row( $widget );
			Registry::remember( $row, $this->connection, false );
			$row['site']      = $this->connection['site'];
			$row['published'] = isset( Registry::active()[ $row['id'] ] );
			$rows[]           = $row;
		}
		return $rows;
	}

	/**
	 * Read service settings only after verifying ownership and rejecting unsupported code.
	 *
	 * @param array  $response Decoded service response.
	 * @param string $expected Requested widget ID when editing.
	 * @return array
	 * @throws \Throwable If the returned settings cannot be used safely.
	 */
	private function verified( array $response, string $expected ): array {
		Settings::require_valid(
			( $response['widgetSlug'] ?? '' ) === 'banner' && is_array( $response['widget'] ?? null )
			&& ( $response['template']['id'] ?? '' ) === Settings::TEMPLATE && is_array( $response['schema'] ?? null )
		);
		$row            = $this->row( $response['widget'], $expected );
		$gallery        = $response['widget']['gallery_template_id'] ?? '';
		$row['gallery'] = Settings::valid_id( $gallery ) ? $gallery : Registry::gallery( $row['id'], $this->connection );
		if ( 'DELETED' !== $row['status'] ) {
			try {
				$row['settings'] = Settings::from_schema( $response['schema'], true );
			} catch ( \Throwable $error ) {
				Registry::forget( $row['id'], $this->connection );
				throw $error;
			}
		}
		Registry::remember( $row, $this->connection, false );
		return $row;
	}

	/**
	 * Reopen one active or hidden banner for editing.
	 *
	 * @param string $id Widget ID.
	 * @return array
	 */
	public function open( string $id ): array {
		$row = $this->verified( $this->request( 'GET', self::LIST_PATH . '?widgetID=' . $id ), $id );
		Settings::require_valid( 'DELETED' !== $row['status'] );
		return $row;
	}

	/**
	 * Create an owned widget or change an existing one and validate the returned record.
	 *
	 * @param string $id Widget ID.
	 * @param array  $body Structured settings or action parameters.
	 * @param bool   $publish Whether the operation publishes this banner.
	 * @return array
	 */
	public function write( string $id, array $body, bool $publish ): array {
		if ( '' !== $id ) {
			$this->open( $id );
			$response = $this->request( 'PUT', '/website-widgets/' . $id, $body );
		} else {
			Settings::require_valid( $publish );
			$response = $this->request( 'POST', '/website-widgets?template_id=' . Settings::TEMPLATE, $body );
		}
		$row = $this->verified( $response, $id );
		if ( $publish ) {
			if ( isset( $body['gallery_template_id'] ) ) {
				$row['gallery'] = $body['gallery_template_id'];
			}
			Registry::remember( $row, $this->connection, true );
		}
		$row['site'] = $this->connection['site'];
		unset( $row['settings'] );
		return $row;
	}

	/**
	 * Check or provision the owned email form and validate its Tables link.
	 *
	 * @param string $id Widget ID.
	 * @param bool   $create Whether to create a form if needed.
	 * @return array
	 */
	public function form( string $id, bool $create ): array {
		$this->open( $id );
		$action = $create ? 'createEmailCollectionForm' : 'checkEmailCollectionForm';
		$data   = $this->request(
			'POST',
			'/website-widgets/templates/' . Settings::TEMPLATE
			. '/execute-action?action=' . $action . '&widgetID=' . $id
		);
		Settings::require_valid( ( $data['success'] ?? false ) === true );
		$fields = $data['fields'] ?? array();
		if ( ( $fields['form_deleted'] ?? true ) !== false || empty( $fields['form_id'] ) ) {
			return array( 'tables' => '' );
		}
		$form = $fields['form_id'];
		Settings::require_valid( is_string( $form ) && ctype_digit( $form ) );
		$url = $this->connection['site'] . '/tables/' . $form;
		Settings::require_valid( ( $fields['tables_url'] ?? '' ) === $url );
		return array( 'tables' => $url );
	}
}
