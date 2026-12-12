<?php
/**
 * Tells the front end when published content changes, so it can expire its
 * cache. Each change POSTs `{"type": ..., "id": ...}` to
 * /api/revalidate/wordpress, signed with the shared secret:
 *
 *   x-acme-timestamp: <unix ms>
 *   x-acme-signature: <hex HMAC-SHA256 of "<timestamp>.<body>">
 *
 * Requests don't block the editor: a failed call only leaves the cache to
 * expire on its own schedule.
 */

defined( 'ABSPATH' ) || exit;

function acme_blocks_notify_frontend( string $type, int $id = 0 ): void {
	$frontend = acme_blocks_frontend_url();
	$secret   = (string) get_option( 'acme_revalidate_secret', '' );
	if ( '' === $frontend || '' === $secret ) {
		return;
	}
	$body      = wp_json_encode(
		array(
			'type' => $type,
			'id'   => $id,
		)
	);
	$timestamp = (string) (int) floor( microtime( true ) * 1000 );
	wp_remote_post(
		$frontend . '/api/revalidate/wordpress',
		array(
			'blocking' => false,
			'timeout'  => 2,
			'headers'  => array(
				'content-type'     => 'application/json',
				'x-acme-timestamp' => $timestamp,
				'x-acme-signature' => hash_hmac( 'sha256', $timestamp . '.' . $body, $secret ),
			),
			'body'     => $body,
		)
	);
}

const ACME_BLOCKS_REVALIDATED_TYPES = array( 'page', 'acme_resource', 'acme_redirect' );

// A post is published, unpublished, or updated while published.
add_action(
	'transition_post_status',
	function ( string $new_status, string $old_status, WP_Post $post ) {
		if ( ! in_array( $post->post_type, ACME_BLOCKS_REVALIDATED_TYPES, true ) ) {
			return;
		}
		if ( 'publish' !== $new_status && 'publish' !== $old_status ) {
			return;
		}
		acme_blocks_notify_frontend( $post->post_type, $post->ID );
	},
	10,
	3
);

// Meta saved after the status change, such as a redirect's destination.
add_action(
	'save_post',
	function ( int $post_id, WP_Post $post, bool $update ) {
		if ( ! $update || wp_is_post_revision( $post_id ) || wp_is_post_autosave( $post_id ) ) {
			return;
		}
		if ( 'publish' !== $post->post_status || ! in_array( $post->post_type, ACME_BLOCKS_REVALIDATED_TYPES, true ) ) {
			return;
		}
		acme_blocks_notify_frontend( $post->post_type, $post_id );
	},
	20,
	3
);

add_action( 'wp_update_nav_menu', fn( $menu_id ) => acme_blocks_notify_frontend( 'menu', (int) $menu_id ) );

add_action(
	'updated_option',
	function ( string $option ) {
		$watched = array( 'blogname', 'page_on_front', 'show_on_front', 'acme_frontend_url', 'acme_default_seo_title', 'acme_default_seo_description', 'acme_default_og_image', 'acme_footer_legal' );
		if ( in_array( $option, $watched, true ) ) {
			acme_blocks_notify_frontend( 'settings' );
		}
	}
);

foreach ( array( 'created_term', 'edited_term', 'delete_term' ) as $hook ) {
	add_action(
		$hook,
		function ( $term_id, $tt_id = 0, $taxonomy = '' ) {
			if ( in_array( $taxonomy, array( 'acme_resource_type', 'acme_topic' ), true ) ) {
				acme_blocks_notify_frontend( 'term', (int) $term_id );
			}
		},
		10,
		3
	);
}
