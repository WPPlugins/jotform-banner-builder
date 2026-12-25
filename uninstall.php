<?php
/**
 * Remove local Banner data when uninstalling.
 *
 * @package JotformBannerBuilder
 */

defined( 'WP_UNINSTALL_PLUGIN' ) || exit;

foreach ( array( 'jotform_banner_builder_connection', 'jotform_banner_builder_draft', 'jotform_banner_builder_consent' ) as $jotform_banner_builder_key ) {
	delete_metadata( 'user', 0, $jotform_banner_builder_key, '', true );
}
delete_option( 'jotform_banner_builder_published' );
