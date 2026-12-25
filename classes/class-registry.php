<?php
/**
 * Published banners available to site visitors.
 *
 * @package JotformBannerBuilder
 */

namespace JotformBannerBuilder;

defined( 'ABSPATH' ) || exit;

/** Published banners available to site visitors. */
final class Registry {

	private const OPTION = 'jotform_banner_builder_published';

	/**
	 * Check the account and service domain for a published record.
	 *
	 * @param array|string|null $record Stored site record.
	 * @param array             $connection Verified account details.
	 * @return bool
	 */
	private static function matches( $record, array $connection ): bool {
		if ( is_string( $record ) ) {
			return $connection['site'] === $record;
		}
		return ( $record['site'] ?? '' ) === $connection['site']
			&& ( $record['owner'] ?? '' ) === hash( 'sha256', $connection['username'] );
	}

	/**
	 * A service response may omit the gallery that supplied the original text.
	 *
	 * @param string $id Widget ID.
	 * @param array  $connection Verified account details.
	 * @return string
	 */
	public static function gallery( string $id, array $connection ): string {
		$record = get_option( self::OPTION, array() )[ $id ] ?? null;
		return self::matches( $record, $connection ) && Settings::valid_id( $record['gallery'] ?? null )
			? $record['gallery'] : '';
	}

	/**
	 * Remove only the matching published record.
	 *
	 * @param string $id Widget ID.
	 * @param array  $connection Verified account details.
	 */
	public static function forget( string $id, array $connection ): void {
		$items = get_option( self::OPTION, array() );
		if ( self::matches( $items[ $id ] ?? null, $connection ) ) {
			unset( $items[ $id ] );
			update_option( self::OPTION, $items, false );
		}
	}

	/**
	 * Refresh existing records and allow new entries only on publication.
	 *
	 * @param array $row Verified Banner record.
	 * @param array $connection Verified account details.
	 * @param bool  $publish Whether the operation publishes this banner.
	 */
	public static function remember( array $row, array $connection, bool $publish ): void {
		$id = $row['id'];
		if ( 'DELETED' === $row['status'] ) {
			self::forget( $id, $connection );
			return;
		}
		$items = get_option( self::OPTION, array() );
		if ( isset( $items[ $id ] ) ? ! self::matches( $items[ $id ], $connection ) : ! $publish ) {
			return;
		}
		$gallery      = $row['gallery'] ?? ( $items[ $id ]['gallery'] ?? '' );
		$items[ $id ] = array(
			'gallery' => Settings::valid_id( $gallery ) ? $gallery : '',
			'name'    => $row['name'],
			'status'  => $row['status'],
			'site'    => $connection['site'],
			'owner'   => hash( 'sha256', $connection['username'] ),
			'issuer'  => wp_hash( $connection['site'] . '/' . $id ),
		);
		update_option( self::OPTION, $items, false );
	}

	/**
	 * Return active records for public embeds and block choices.
	 *
	 * @return array
	 */
	public static function active(): array {
		$active = array();
		foreach ( (array) get_option( self::OPTION, array() ) as $id => $entry ) {
			if ( is_string( $entry ) ) {
				$entry = array(
					'name'   => 'Banner (' . $id . ')',
					'site'   => $entry,
					'status' => 'ACTIVE',
				);
			}
			if ( ! Settings::valid_id( $id ) || ( $entry['status'] ?? '' ) !== 'ACTIVE'
				|| ! is_string( $entry['name'] ?? null ) || ! is_string( $entry['site'] ?? null )
				|| ! preg_match( '#^https://(?:[a-z0-9-]+\.)+[a-z]{2,}$#D', $entry['site'] ) ) {
				continue;
			}
			// A custom Enterprise domain must originate from verified consent.
			if ( ! in_array( $entry['site'], array( 'https://www.jotform.com', 'https://eu.jotform.com', 'https://hipaa.jotform.com' ), true )
				&& ( $entry['issuer'] ?? '' ) !== wp_hash( $entry['site'] . '/' . $id ) ) {
				continue;
			}
			try {
				$active[ $id ] = array(
					'site' => $entry['site'],
					'name' => Settings::name( $entry['name'] ),
				);
			} catch ( \InvalidArgumentException $error ) {
				continue;
			}
		}
		return $active;
	}
}
