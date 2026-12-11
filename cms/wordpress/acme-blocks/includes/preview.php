<?php
/**
 * Preview on the front end: the editor's Preview button opens the Next.js
 * site's draft-mode route, which checks the shared secret, turns on draft
 * mode, and shows the page with its latest unpublished changes.
 */

defined( 'ABSPATH' ) || exit;

add_filter(
	'preview_post_link',
	function ( string $link, WP_Post $post ) {
		$frontend = acme_blocks_frontend_url();
		$secret   = (string) get_option( 'acme_preview_secret', '' );
		if ( 'page' !== $post->post_type || '' === $frontend || '' === $secret ) {
			return $link;
		}
		return add_query_arg(
			array(
				'secret' => rawurlencode( $secret ),
				'id'     => $post->ID,
			),
			$frontend . '/api/draft-mode/wordpress'
		);
	},
	10,
	2
);
