<?php
/**
 * Validated Banner settings and drafts.
 *
 * @package JotformBannerBuilder
 */

namespace JotformBannerBuilder;

defined( 'ABSPATH' ) || exit;

/** Validated Banner settings and drafts. */
final class Settings {

	public const TEMPLATE = '019ecf81203f7e66939d4b3a3441cd171ec4';
	private const MEDIA   = '["background_image_url","background_image_url"]';

	/**
	 * Stop processing invalid input before persistence or service access.
	 *
	 * @param bool $condition Validation result.
	 * @throws \InvalidArgumentException If validation fails.
	 */
	public static function require_valid( $condition ): void {
		if ( ! $condition ) {
			throw new \InvalidArgumentException( 'Check the Banner fields and try again.', 400 );
		}
	}

	/**
	 * Match the service identifier format.
	 *
	 * @param mixed $id Widget ID.
	 * @return bool
	 */
	public static function valid_id( $id ): bool {
		return is_string( $id ) && preg_match( '/^[a-f0-9]{36}$/D', $id );
	}

	/**
	 * Sanitize plain text and apply the browser character limit.
	 *
	 * @param mixed $value Value to check.
	 * @param int   $max Maximum UTF-16 length.
	 * @param bool  $multi Whether to keep line breaks.
	 * @return string
	 */
	public static function text( $value, int $max, bool $multi = false ): string {
		self::require_valid( is_string( $value ) );
		$text = $multi ? sanitize_textarea_field( $value ) : sanitize_text_field( $value );
		// HTML maxLength counts a non-BMP character as two UTF-16 units.
		preg_match_all( '/[\x{10000}-\x{10ffff}]/u', $text, $pairs );
		self::require_valid( preg_match_all( '/./us', $text ) + count( $pairs[0] ) <= $max );
		return $text;
	}

	/**
	 * Require a trimmed nonempty name.
	 *
	 * @param mixed $value Value to check.
	 * @return string
	 */
	public static function name( $value ): string {
		$name = preg_replace( '/^[\s\x{feff}]+|[\s\x{feff}]+$/u', '', self::text( $value, 120 ) );
		self::require_valid( '' !== $name );
		return $name;
	}

	/**
	 * Index nested schema fields without evaluating their presentation rules.
	 *
	 * @param array $groups Schema groups or nested fields.
	 * @param int   $depth Current nesting depth.
	 * @return array
	 */
	private static function flatten( array $groups, int $depth = 0 ): array {
		self::require_valid( $depth < 8 );
		$result = array();
		foreach ( $groups as $group ) {
			self::require_valid( is_array( $group ) );
			if ( isset( $group['name'] ) && is_string( $group['name'] ) ) {
				$result[ $group['name'] ] = $group;
			}
			if ( isset( $group['fields'] ) ) {
				self::require_valid( is_array( $group['fields'] ) );
				$result += self::flatten( $group['fields'], $depth + 1 );
			}
		}
		return $result;
	}

	/**
	 * Index the local schema that defines the editable settings.
	 *
	 * @return array
	 */
	private static function fields(): array {
		static $fields;
		if ( ! $fields ) {
			$schema = wp_json_file_decode( dirname( __DIR__ ) . '/src/fields.json', array( 'associative' => true ) );
			$fields = array_filter( self::flatten( $schema ), static fn( $f ) => array_key_exists( 'default', $f ) );
		}
		return $fields;
	}

	/**
	 * Check public link syntax and restrict background video providers.
	 *
	 * @param mixed $value Value to check.
	 * @param bool  $video Whether this is a background video.
	 * @return string
	 */
	private static function url( $value, bool $video = false ): string {
		self::require_valid( is_string( $value ) );
		if ( '' === $value ) {
			return '';
		}
		$url  = esc_url_raw( $value, array( 'https', 'http' ) );
		$host = strtolower( (string) wp_parse_url( $url, PHP_URL_HOST ) );
		self::require_valid(
			$value === $url && filter_var( $url, FILTER_VALIDATE_URL )
			&& ! wp_parse_url( $url, PHP_URL_USER ) && ! wp_parse_url( $url, PHP_URL_PASS )
			&& preg_match( '/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/D', $host ) && ! str_ends_with( $host, '.local' )
		);
		if ( $video ) {
			self::require_valid(
				in_array(
					$host,
					array(
						'youtu.be',
						'youtube.com',
						'www.youtube.com',
						'm.youtube.com',
						'vimeo.com',
						'www.vimeo.com',
						'player.vimeo.com',
					),
					true
				)
			);
		}
		return $url;
	}

	/**
	 * Rebuild the nested image selection using validated properties.
	 *
	 * @param mixed $raw Encoded media selection.
	 * @return string
	 */
	private static function media( $raw ): string {
		self::require_valid( is_string( $raw ) );
		$media = json_decode( $raw, true, 5, JSON_THROW_ON_ERROR );
		self::require_valid( is_array( $media ) && str_starts_with( trim( $raw ), '{' ) );
		if ( ! $media ) {
			return '{}';
		}
		$entry = $media[ self::MEDIA ] ?? null;
		self::require_valid(
			count( $media ) === 1 && is_array( $entry ) && count( $entry ) === 2
			&& in_array( $entry['source'] ?? '', array( 'upload', 'url' ), true )
		);
		return wp_json_encode(
			array(
				self::MEDIA => array(
					'source' => $entry['source'],
					'value'  => self::url( $entry['value'] ?? null ),
				),
			)
		);
	}

	/**
	 * Normalize the value according to its declared field type.
	 *
	 * @param array $f Local field definition.
	 * @param mixed $value Value to check.
	 * @param bool  $provider Whether to normalize service data.
	 * @return mixed
	 */
	private static function field( array $f, $value, bool $provider ) {
		switch ( $f['type'] ) {
			case 'toggle':
				if ( $provider && in_array( $value, array( '0', '1', 0, 1, 'false', 'true' ), true ) ) {
					return in_array( $value, array( '1', 1, 'true' ), true );
				}
				self::require_valid( is_bool( $value ) );
				break;
			case 'range':
			case 'radiusSelector':
				if ( $provider && is_string( $value ) && ctype_digit( $value ) ) {
					$value = (int) $value;
				}
				self::require_valid( is_int( $value ) );
				if ( 'range' === $f['type'] ) {
					self::require_valid( $value >= $f['min'] && $value <= $f['max'] );
					break;
				}
				// Fall through to the radius options.
			case 'radio':
			case 'select':
			case 'fontFamilySelector':
				self::require_valid( in_array( $value, array_column( $f['options'], 'value' ), true ) );
				break;
			case 'color':
				self::require_valid(
					is_string( $value ) && ( preg_match( '/^#[a-f0-9]{6}$/iD', $value )
					|| ( preg_match( '/^rgba\((\d{1,3}), *(\d{1,3}), *(\d{1,3}), *(0(?:\.\d+)?|1)\)$/D', $value, $m )
						&& max( $m[1], $m[2], $m[3] ) <= 255 ) )
				);
				break;
			case 'url':
			case 'mediaSource':
				return self::url( $value, 'background_video_url' === $f['name'] );
			case 'date':
				self::require_valid(
					is_string( $value ) && preg_match( '/^(\d{4})-(\d{2})-(\d{2})$/D', $value, $date )
					&& checkdate( $date[2], $date[3], $date[1] )
				);
				break;
			case 'time':
				self::require_valid( is_string( $value ) && preg_match( '/^(?:[01]\d|2[0-3]):[0-5]\d$/D', $value ) );
				break;
			case 'text':
			case 'textarea':
				return self::text( $value, $f['maxLength'], 'textarea' === $f['type'] );
			default:
				self::require_valid( false );
		}
		return $value;
	}

	/**
	 * Read only supported field values from a service schema.
	 *
	 * @param array $schema Service field groups.
	 * @param bool  $owned Whether this is an existing account widget.
	 * @return array
	 * @throws \RuntimeException If the existing widget contains custom code.
	 */
	public static function from_schema( array $schema, bool $owned = false ): array {
		$remote = self::flatten( $schema );
		if ( $owned ) {
			foreach ( $remote as $key => $field ) {
				if ( ! preg_match( '/^(?:custom_)?(?:css|js|javascript|php|script)(?:_enabled)?$/iD', $key ) ) {
					continue;
				}
				$value = $field['value'] ?? $field['default'] ?? '';
				if ( ! in_array( $value, array( '', false, 0, '0', 'false' ), true ) ) {
					throw new \RuntimeException( 'Remove custom code from this banner in Jotform before using it here.', 409 );
				}
			}
		}
		$settings = array();
		foreach ( self::fields() as $name => $field ) {
			$entry             = $remote[ $name ] ?? array();
			$value             = $entry['value'] ?? $entry['default'] ?? $field['default'];
			$settings[ $name ] = null === $value && 'timer_end_date' === $name
				? null : self::field( $field, $value, true );
		}
		$settings['media_source_settings'] = self::media( $remote['media_source_settings']['value'] ?? '{}' );
		return $settings;
	}

	/**
	 * Validate every field, including hidden values, before saving or publishing.
	 *
	 * @param mixed $data Input data.
	 * @return array
	 */
	public static function draft( $data ): array {
		self::require_valid(
			is_array( $data ) && count( $data ) === 6
			&& ( self::valid_id( $data['gallery'] ?? null )
				|| ( '' === ( $data['gallery'] ?? null ) && self::valid_id( $data['id'] ?? null ) ) )
			&& ( ( $data['id'] ?? null ) === '' || self::valid_id( $data['id'] ?? null ) )
			&& in_array( $data['device'] ?? null, array( 'desktop', 'mobile' ), true )
			&& in_array( $data['step'] ?? null, array( 0, 1, 2, 3 ), true ) && is_array( $data['settings'] ?? null )
		);
		$data['name'] = self::name( $data['name'] ?? null );
		$fields       = self::fields();
		$input        = $data['settings'];
		self::require_valid( count( $input ) === count( $fields ) + 1 );
		foreach ( $fields as $key => $field ) {
			$data['settings'][ $key ] = self::field( $field, $input[ $key ] ?? null, false );
		}
		$data['settings']['media_source_settings'] = self::media( $input['media_source_settings'] ?? null );
		return $data;
	}
}
