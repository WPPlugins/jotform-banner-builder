<?php
/**
 * WordPress REST actions for the Banner editor.
 *
 * @package JotformBannerBuilder
 */

namespace JotformBannerBuilder;

defined( 'ABSPATH' ) || exit;

/** WordPress REST actions for the Banner editor. */
final class Platform {

	private const INPUTS = array(
		'gallery'      => array(),
		'load'         => array(),
		'draft'        => array( 'draft' ),
		'auth'         => array(),
		'completeauth' => array( 'state', 'code', 'domain', 'company' ),
		'publish'      => array( 'draft' ),
		'list'         => array(),
		'open'         => array( 'id' ),
		'rename'       => array( 'id', 'name' ),
		'status'       => array( 'id', 'status' ),
		'checkForm'    => array( 'id' ),
		'createForm'   => array( 'id' ),
	);

	/**
	 * Register the administrator endpoint.
	 */
	public static function register(): void {
		register_rest_route(
			'jotform-banner-builder/v1',
			'/platform',
			array(
				'methods'             => 'POST',
				'permission_callback' => static fn( $request ) => current_user_can( 'manage_options' )
					&& wp_verify_nonce( $request->get_header( 'X-WP-Nonce' ), 'wp_rest' ),
				'callback'            => array( self::class, 'handle' ),
			)
		);
	}

	/**
	 * Validate the operation and its exact request shape.
	 *
	 * @param \WP_REST_Request $request Incoming editor request.
	 * @return array|\WP_Error
	 */
	public static function handle( \WP_REST_Request $request ) {
		try {
			$data = $request->get_json_params();
			$op   = $data['op'] ?? null;
			Settings::require_valid( is_string( $op ) && isset( self::INPUTS[ $op ] ) );
			$keys = array_merge( array( 'op' ), self::INPUTS[ $op ] );
			Settings::require_valid( ! array_diff( array_keys( $data ), $keys ) && count( $data ) === count( $keys ) );
			if ( isset( $data['id'] ) || in_array( 'id', $keys, true ) ) {
				Settings::require_valid( Settings::valid_id( $data['id'] ) );
			}
			if ( 'rename' === $op ) {
				$data['name'] = Settings::name( $data['name'] );
			}
			if ( 'status' === $op ) {
				Settings::require_valid( in_array( $data['status'], array( 'ACTIVE', 'INACTIVE', 'DELETED' ), true ) );
			}
			return self::dispatch( $op, $data );
		} catch ( \JsonException $error ) {
			return new \WP_Error( 'jotform_banner_builder_invalid', 'Invalid Banner data.', array( 'status' => 400 ) );
		} catch ( \InvalidArgumentException | \RuntimeException $error ) {
			return new \WP_Error( 'jotform_banner_builder_request', $error->getMessage(), array( 'status' => $error->getCode() ? $error->getCode() : 400 ) );
		} catch ( \Throwable $error ) {
			return new \WP_Error( 'jotform_banner_builder_service', 'Banner could not complete the request.', array( 'status' => 500 ) );
		}
	}

	/**
	 * Revalidate stored drafts before restoring them to the editor.
	 *
	 * @param int $user WordPress user ID.
	 * @return array|null
	 */
	private static function saved( int $user ): ?array {
		$draft = get_user_meta( $user, 'jotform_banner_builder_draft', true );
		if ( ! $draft ) {
			return null;
		}
		try {
			return Settings::draft( $draft );
		} catch ( \Throwable $error ) {
			return null;
		}
	}

	/**
	 * Apply an authorized operation in the current user context.
	 *
	 * @param string $op Requested action.
	 * @param array  $data Input data.
	 * @return array
	 * @throws \RuntimeException If the account is unavailable or mismatched.
	 */
	private static function dispatch( string $op, array $data ): array {
		$user       = get_current_user_id();
		$connection = get_user_meta( $user, 'jotform_banner_builder_connection', true );
		$connection = is_array( $connection ) ? $connection : array();
		$state_key  = 'jotform_banner_builder_consent';
		if ( 'gallery' === $op ) {
			return array( 'styles' => ( new Api() )->gallery() );
		}
		if ( 'load' === $op ) {
			return array(
				'connected' => ! empty( $connection['key'] ),
				'draft'     => self::saved( $user ),
				'base'      => Settings::from_schema( array() ),
				'template'  => Settings::TEMPLATE,
			);
		}
		if ( 'auth' === $op ) {
			$state = bin2hex( random_bytes( 32 ) );
			update_user_meta(
				$user,
				$state_key,
				array(
					'digest' => hash( 'sha256', $state ),
					'until'  => time() + 600,
				)
			);
			return array( 'state' => $state );
		}
		if ( 'completeauth' === $op ) {
			$pending = get_user_meta( $user, $state_key, true );
			Settings::require_valid(
				is_string( $data['state'] ) && $pending && $pending['until'] >= time()
				&& hash_equals( $pending['digest'], hash( 'sha256', $data['state'] ) ) && delete_user_meta( $user, $state_key, $pending )
			);
			$verify   = require dirname( __DIR__ ) . '/lib/verify-consent.php';
			$verified = $verify( $data['code'], $data['domain'], $data['company'] );
			if ( $connection && ( $connection['username'] !== $verified['username'] || $connection['site'] !== $verified['site'] ) ) {
				throw new \RuntimeException( 'Use the same Jotform account to continue.', 403 );
			}
			update_user_meta( $user, 'jotform_banner_builder_connection', wp_slash( $verified ) );
			return array( 'connected' => true );
		}
		if ( 'draft' === $op || 'publish' === $op ) {
			$draft = Settings::draft( $data['draft'] );
			Settings::require_valid( ! $draft['id'] || ! empty( $connection['username'] ) );
			update_user_meta( $user, 'jotform_banner_builder_draft', wp_slash( $draft ) );
			if ( 'draft' === $op ) {
				return array( 'saved' => true );
			}
		}
		if ( empty( $connection['key'] ) ) {
			throw new \RuntimeException( 'Sign in to publish this banner.', 401 );
		}
		$api = new Api( $connection );
		$id  = $data['id'] ?? '';
		switch ( $op ) {
			case 'list':
				return array( 'widgets' => $api->widgets() );
			case 'open':
				return $api->open( $id );
			case 'checkForm':
			case 'createForm':
				return $api->form( $id, 'createForm' === $op );
			case 'publish':
				$body                         = $draft['settings'];
				$body['button_corner_radius'] = $body['border_radius'];
				$body['widget_name']          = $draft['name'];
				// Leave existing translation sources intact when the original style is unknown.
				if ( '' !== $draft['gallery'] ) {
					$body['gallery_template_id'] = $draft['gallery'];
				}
				$row         = $api->write( $draft['id'], $body, true );
				$draft['id'] = $row['id'];
				update_user_meta( $user, 'jotform_banner_builder_draft', wp_slash( $draft ) );
				return $row;
			case 'rename':
				$body = array( 'widget_name' => $data['name'] );
				break;
			case 'status':
				$body = array( 'widget_status' => $data['status'] );
				break;
		}
		$row   = $api->write( $id, $body, false );
		$draft = self::saved( $user );
		if ( $draft && $draft['id'] === $id ) {
			if ( 'DELETED' === $row['status'] ) {
				delete_user_meta( $user, 'jotform_banner_builder_draft' );
			} else {
				$draft['name'] = $row['name'];
				update_user_meta( $user, 'jotform_banner_builder_draft', wp_slash( $draft ) );
			}
		}
		return $row;
	}
}
