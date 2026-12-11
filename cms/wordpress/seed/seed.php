<?php
/**
 * Applies seed/plan.json (written by write-plan.ts) to WordPress. Run it
 * through wp-env from cms/wordpress:
 *
 *   pnpm seed
 *
 * It is safe to run again: pages, resources, terms, redirects, and menus are
 * matched by slug or path and updated in place, and attachments are reused.
 */

defined( 'ABSPATH' ) || exit;

if ( ! defined( 'WP_CLI' ) ) {
	exit( "Run with WP-CLI.\n" );
}

$plan_file   = WP_CONTENT_DIR . '/acme-seed/plan.json';
$assets_dir  = WP_CONTENT_DIR . '/acme-fixtures';
$plan        = json_decode( (string) file_get_contents( $plan_file ), true );
if ( ! is_array( $plan ) ) {
	WP_CLI::error( "Can't read $plan_file. Run `pnpm seed`, which writes it first." );
}
$frontend = getenv( 'ACME_FRONTEND_URL' );

require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/media.php';
require_once ABSPATH . 'wp-admin/includes/image.php';

// The sample assets include SVG, Lottie JSON, and WebVTT. Allow them for this
// run only: SVG uploads stay off for editors.
add_filter(
	'upload_mimes',
	fn( $mimes ) => $mimes + array(
		'svg'  => 'image/svg+xml',
		'json' => 'application/json',
		'vtt'  => 'text/vtt',
	)
);
add_filter(
	'wp_check_filetype_and_ext',
	function ( $data, $file, $filename, $mimes ) {
		$type = wp_check_filetype( $filename, $mimes );
		return $type['type'] ? array_merge( $data, $type, array( 'proper_filename' => $filename ) ) : $data;
	},
	10,
	4
);

// Revalidation would fire once per change; the seed notifies once at the end.
remove_all_actions( 'transition_post_status' );
remove_all_actions( 'save_post' );
remove_all_actions( 'updated_option' );
remove_all_actions( 'wp_update_nav_menu' );

/** Attachments, keyed by their normalized URL. */
$attachments = array();
foreach ( $plan['attachments'] as $asset ) {
	$existing = get_posts(
		array(
			'post_type'   => 'attachment',
			'post_status' => 'inherit',
			'meta_key'    => '_acme_seed_src',
			'meta_value'  => $asset['src'],
			'numberposts' => 1,
		)
	);
	if ( $existing ) {
		$id = $existing[0]->ID;
	} else {
		$tmp = wp_tempnam( $asset['file'] );
		copy( $assets_dir . '/' . $asset['file'], $tmp );
		$id = media_handle_sideload(
			array(
				'name'     => basename( $asset['file'] ),
				'tmp_name' => $tmp,
			),
			0
		);
		if ( is_wp_error( $id ) ) {
			WP_CLI::error( "{$asset['file']}: " . $id->get_error_message() );
		}
		update_post_meta( $id, '_acme_seed_src', $asset['src'] );
	}
	update_post_meta( $id, '_wp_attachment_image_alt', $asset['alt'] );
	if ( ! empty( $asset['width'] ) ) {
		// SVGs get no metadata from WordPress; record the intrinsic size the content model needs.
		$meta           = wp_get_attachment_metadata( $id ) ?: array();
		$meta['width']  = $asset['width'];
		$meta['height'] = $asset['height'];
		$meta['file']   = $meta['file'] ?? get_post_meta( $id, '_wp_attached_file', true );
		wp_update_attachment_metadata( $id, $meta );
	}
	$attachments[ $asset['src'] ] = array(
		'id'  => $id,
		'url' => wp_get_attachment_url( $id ),
	);
}
WP_CLI::log( sprintf( 'Attachments: %d', count( $attachments ) ) );

/** Replaces `@@id:<src>@@` and `@@url:<src>@@` placeholders with real values. */
$resolve = function ( string $text ) use ( $attachments ): string {
	foreach ( $attachments as $src => $attachment ) {
		$text = str_replace( '"@@id:' . $src . '@@"', (string) $attachment['id'], $text );
		$text = str_replace( '@@id:' . $src . '@@', (string) $attachment['id'], $text );
		$text = str_replace( '@@url:' . $src . '@@', $attachment['url'], $text );
	}
	if ( str_contains( $text, '@@' ) ) {
		WP_CLI::error( 'Unresolved asset placeholder: ' . substr( $text, strpos( $text, '@@' ), 80 ) );
	}
	return $text;
};

// WordPress's starter content would show up as extra pages on the site.
foreach ( array( 'sample-page' => 'page', 'hello-world' => 'post' ) as $slug => $type ) {
	foreach ( get_posts( array( 'post_type' => $type, 'name' => $slug, 'post_status' => 'any', 'numberposts' => -1 ) ) as $starter ) {
		wp_delete_post( $starter->ID, true );
	}
}

foreach ( $plan['options'] as $name => $value ) {
	update_option( $name, is_string( $value ) ? $resolve( $value ) : $value );
}
if ( $frontend ) {
	update_option( 'acme_frontend_url', $frontend );
}

foreach ( $plan['terms'] as $taxonomy => $terms ) {
	foreach ( $terms as $term ) {
		$existing = get_term_by( 'slug', $term['slug'], $taxonomy );
		if ( $existing ) {
			wp_update_term( $existing->term_id, $taxonomy, array( 'name' => $term['name'] ) );
		} else {
			wp_insert_term( $term['name'], $taxonomy, array( 'slug' => $term['slug'] ) );
		}
	}
}

/** Creates or updates a post found by type and slug, and returns its ID. */
$upsert = function ( array $post ) {
	$existing = get_posts(
		array(
			'post_type'   => $post['post_type'],
			'name'        => $post['post_name'],
			'post_status' => 'any',
			'numberposts' => 1,
			'post_parent' => $post['post_parent'] ?? 0,
		)
	);
	$post['post_status'] = 'publish';
	if ( $existing ) {
		$post['ID'] = $existing[0]->ID;
	}
	$id = wp_insert_post( wp_slash( $post ), true );
	if ( is_wp_error( $id ) ) {
		WP_CLI::error( $id->get_error_message() );
	}
	return $id;
};

foreach ( $plan['resources'] as $resource ) {
	$id = $upsert(
		array(
			'post_type'    => 'acme_resource',
			'post_name'    => $resource['slug'],
			'post_title'   => $resource['title'],
			'post_excerpt' => $resource['excerpt'],
			'post_date'    => $resource['date'] . ' 09:00:00',
		)
	);
	wp_set_object_terms( $id, $resource['type'], 'acme_resource_type' );
	wp_set_object_terms( $id, $resource['topics'], 'acme_topic' );
	update_field( 'field_acme_resource_url', $resource['url'], $id );
	update_field( 'field_acme_resource_gated', $resource['gated'] ? 1 : 0, $id );
	if ( ! empty( $resource['image'] ) ) {
		set_post_thumbnail( $id, (int) $resolve( $resource['image'] ) );
	}
}
WP_CLI::log( sprintf( 'Resources: %d', count( $plan['resources'] ) ) );

foreach ( $plan['redirects'] as $redirect ) {
	$id = $upsert(
		array(
			'post_type'  => 'acme_redirect',
			'post_name'  => sanitize_title( $redirect['source'] ),
			'post_title' => $redirect['source'],
		)
	);
	update_post_meta( $id, 'acme_redirect_destination', $redirect['destination'] );
	update_post_meta( $id, 'acme_redirect_permanent', $redirect['permanent'] ? 1 : 0 );
}
WP_CLI::log( sprintf( 'Redirects: %d', count( $plan['redirects'] ) ) );

// Parents before children.
$pages = $plan['pages'];
usort( $pages, fn( $a, $b ) => substr_count( $a['slug'], '/' ) <=> substr_count( $b['slug'], '/' ) );
$page_ids = array();
foreach ( $pages as $page ) {
	$parent    = isset( $page['parent'] ) ? ( $page_ids[ $page['parent'] ] ?? 0 ) : 0;
	$name      = basename( $page['slug'] );
	$id        = $upsert(
		array(
			'post_type'    => 'page',
			'post_name'    => $name,
			'post_parent'  => $parent,
			'post_title'   => $page['title'],
			'post_content' => $resolve( $page['content'] ),
		)
	);
	$page_ids[ $page['slug'] ] = $id;
	foreach ( array_keys( acme_blocks_seo_meta() ) as $key ) {
		delete_post_meta( $id, $key );
	}
	foreach ( $page['seo'] as $key => $value ) {
		update_post_meta( $id, $key, is_string( $value ) ? $resolve( $value ) : $value );
	}
	if ( $page['isHome'] ) {
		update_option( 'show_on_front', 'page' );
		update_option( 'page_on_front', $id );
	}
}
WP_CLI::log( sprintf( 'Pages: %d', count( $pages ) ) );

// Menus are rebuilt from scratch each run.
$locations = get_theme_mod( 'nav_menu_locations', array() );
foreach ( $plan['menus'] as $location => $items ) {
	$menu_name = 'Acme: ' . $location;
	$existing  = wp_get_nav_menu_object( $menu_name );
	if ( $existing ) {
		wp_delete_nav_menu( $existing->term_id );
	}
	$menu_id = wp_create_nav_menu( $menu_name );
	$add     = function ( array $items, int $parent ) use ( &$add, $menu_id ) {
		foreach ( $items as $position => $item ) {
			$item_id = wp_update_nav_menu_item(
				$menu_id,
				0,
				array(
					'menu-item-title'       => $item['label'],
					'menu-item-url'         => $item['url'],
					'menu-item-description' => $item['description'] ?? '',
					'menu-item-type'        => 'custom',
					'menu-item-status'      => 'publish',
					'menu-item-parent-id'   => $parent,
					'menu-item-position'    => $position + 1,
				)
			);
			$add( $item['children'] ?? array(), $item_id );
		}
	};
	$add( $items, 0 );
	$locations[ $location ] = $menu_id;
}
set_theme_mod( 'nav_menu_locations', $locations );

flush_rewrite_rules();
acme_blocks_notify_frontend( 'seed' );
WP_CLI::success( 'Seeded the Acme Cloud sample content.' );
