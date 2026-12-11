<?php
/**
 * WPGraphQL schema additions for the headless front end.
 *
 * - `acmeSeo` on Page: SEO fields from post meta.
 * - `acmeSiteSettings`: site name, front-end URL, default SEO, legal line.
 * - `acmeRedirects`: every published redirect.
 * - `acmeResourceSearch`: filtered, searched, paginated resources with a total.
 * - `rawTitle` and `rawExcerpt`: the text as entered. The rendered fields run
 *   through wptexturize, which turns ' into ’ and similar.
 */

defined( 'ABSPATH' ) || exit;

use WPGraphQL\AppContext;
use WPGraphQL\Data\DataSource;
use WPGraphQL\Model\Post;

add_action( 'graphql_register_types', 'acme_blocks_register_graphql_types' );

function acme_blocks_register_graphql_types(): void {
	register_graphql_object_type(
		'AcmeSeo',
		array(
			'description' => __( 'SEO fields for a page, or the site defaults.', 'acme-blocks' ),
			'fields'      => array(
				'title'        => array( 'type' => 'String' ),
				'description'  => array( 'type' => 'String' ),
				'canonicalUrl' => array( 'type' => 'String' ),
				'noIndex'      => array( 'type' => 'Boolean' ),
				'ogImage'      => array(
					'type'    => 'MediaItem',
					'resolve' => fn( $seo, $args, AppContext $context ) => $seo['ogImage']
						? DataSource::resolve_post_object( $seo['ogImage'], $context )
						: null,
				),
			),
		)
	);

	register_graphql_field(
		'Page',
		'acmeSeo',
		array(
			'type'    => 'AcmeSeo',
			'resolve' => function ( Post $page ) {
				$meta = fn( string $key ) => get_post_meta( $page->databaseId, $key, true );
				return array(
					'title'        => acme_blocks_nullable_string( $meta( 'acme_seo_title' ) ),
					'description'  => acme_blocks_nullable_string( $meta( 'acme_seo_description' ) ),
					'canonicalUrl' => acme_blocks_nullable_string( $meta( 'acme_seo_canonical' ) ),
					'noIndex'      => (bool) $meta( 'acme_seo_noindex' ),
					'ogImage'      => absint( $meta( 'acme_seo_og_image' ) ),
				);
			},
		)
	);

	foreach ( array( 'Page', 'AcmeResource' ) as $type ) {
		register_graphql_field(
			$type,
			'rawTitle',
			array(
				'type'    => 'String',
				'resolve' => fn( Post $post ) => get_post( $post->databaseId )->post_title,
			)
		);
	}
	register_graphql_field(
		'AcmeResource',
		'rawExcerpt',
		array(
			'type'    => 'String',
			'resolve' => fn( Post $post ) => get_post( $post->databaseId )->post_excerpt,
		)
	);

	// The terms connections sort by name. These keep the order an editor
	// assigned the terms in, which the taxonomies record (`sort`).
	$ordered_terms = fn( string $taxonomy ) => function ( Post $post, $args, AppContext $context ) use ( $taxonomy ) {
		$terms = wp_get_object_terms( $post->databaseId, $taxonomy, array( 'orderby' => 'term_order' ) );
		if ( is_wp_error( $terms ) ) {
			return array();
		}
		return array_map( fn( WP_Term $term ) => DataSource::resolve_term_object( $term->term_id, $context ), $terms );
	};
	register_graphql_field(
		'AcmeResource',
		'orderedTypes',
		array(
			'type'        => array( 'list_of' => 'AcmeResourceType' ),
			'description' => __( 'Resource types in the order they were assigned.', 'acme-blocks' ),
			'resolve'     => $ordered_terms( 'acme_resource_type' ),
		)
	);
	register_graphql_field(
		'AcmeResource',
		'orderedTopics',
		array(
			'type'        => array( 'list_of' => 'AcmeTopic' ),
			'description' => __( 'Topics in the order they were assigned.', 'acme-blocks' ),
			'resolve'     => $ordered_terms( 'acme_topic' ),
		)
	);

	register_graphql_object_type(
		'AcmeSiteSettings',
		array(
			'fields' => array(
				'siteName'    => array( 'type' => 'String' ),
				'frontendUrl' => array( 'type' => 'String' ),
				'legal'       => array( 'type' => 'String' ),
				'defaultSeo'  => array( 'type' => 'AcmeSeo' ),
			),
		)
	);
	register_graphql_field(
		'RootQuery',
		'acmeSiteSettings',
		array(
			'type'    => 'AcmeSiteSettings',
			'resolve' => fn() => array(
				'siteName'    => get_option( 'blogname' ),
				'frontendUrl' => acme_blocks_frontend_url(),
				'legal'       => acme_blocks_nullable_string( get_option( 'acme_footer_legal', '' ) ),
				'defaultSeo'  => array(
					'title'        => acme_blocks_nullable_string( get_option( 'acme_default_seo_title', '' ) ),
					'description'  => acme_blocks_nullable_string( get_option( 'acme_default_seo_description', '' ) ),
					'canonicalUrl' => null,
					'noIndex'      => false,
					'ogImage'      => absint( get_option( 'acme_default_og_image', 0 ) ),
				),
			),
		)
	);

	register_graphql_object_type(
		'AcmeRedirect',
		array(
			'fields' => array(
				'source'      => array( 'type' => 'String' ),
				'destination' => array( 'type' => 'String' ),
				'permanent'   => array( 'type' => 'Boolean' ),
			),
		)
	);
	register_graphql_field(
		'RootQuery',
		'acmeRedirects',
		array(
			'type'    => array( 'list_of' => 'AcmeRedirect' ),
			'resolve' => function () {
				$posts = get_posts(
					array(
						'post_type'      => 'acme_redirect',
						'post_status'    => 'publish',
						'posts_per_page' => -1,
						'orderby'        => 'title',
						'order'          => 'ASC',
					)
				);
				return array_map(
					fn( WP_Post $post ) => array(
						'source'      => $post->post_title,
						'destination' => get_post_meta( $post->ID, 'acme_redirect_destination', true ),
						'permanent'   => (bool) get_post_meta( $post->ID, 'acme_redirect_permanent', true ),
					),
					$posts
				);
			},
		)
	);

	register_graphql_object_type(
		'AcmeResourceResults',
		array(
			'fields' => array(
				'total' => array( 'type' => array( 'non_null' => 'Int' ) ),
				'items' => array( 'type' => array( 'list_of' => 'AcmeResource' ) ),
			),
		)
	);
	register_graphql_field(
		'RootQuery',
		'acmeResourceSearch',
		array(
			'type'        => 'AcmeResourceResults',
			'description' => __( 'Resources, newest first, filtered by type and topic slugs and by a phrase in the title or summary.', 'acme-blocks' ),
			'args'        => array(
				'type'     => array( 'type' => 'String' ),
				'topic'    => array( 'type' => 'String' ),
				'search'   => array( 'type' => 'String' ),
				'page'     => array( 'type' => array( 'non_null' => 'Int' ) ),
				'pageSize' => array( 'type' => array( 'non_null' => 'Int' ) ),
			),
			'resolve'     => 'acme_blocks_resolve_resource_search',
		)
	);
}

function acme_blocks_resolve_resource_search( $root, array $args, AppContext $context ): array {
	$page_size = max( 1, min( 100, (int) $args['pageSize'] ) );
	$page      = max( 1, (int) $args['page'] );
	$tax_query = array();
	foreach ( array( 'type' => 'acme_resource_type', 'topic' => 'acme_topic' ) as $arg => $taxonomy ) {
		if ( ! empty( $args[ $arg ] ) ) {
			$tax_query[] = array(
				'taxonomy' => $taxonomy,
				'field'    => 'slug',
				'terms'    => sanitize_title( $args[ $arg ] ),
			);
		}
	}
	$query_args = array(
		'post_type'        => 'acme_resource',
		'post_status'      => 'publish',
		'posts_per_page'   => $page_size,
		'offset'           => ( $page - 1 ) * $page_size,
		'orderby'          => array(
			'date'  => 'DESC',
			'title' => 'ASC',
		),
		'tax_query'        => $tax_query, // phpcs:ignore WordPress.DB.SlowDBQuery
		'acme_phrase'      => trim( (string) ( $args['search'] ?? '' ) ),
		'suppress_filters' => false,
		'no_found_rows'    => false,
	);
	$query      = new WP_Query( $query_args );
	$total      = (int) $query->found_posts;
	// WP_Query only counts matches when the page has posts. A page past the
	// end still reports the total, so pagination can link back.
	if ( 0 === $total && $page > 1 ) {
		$count = new WP_Query(
			array_merge(
				$query_args,
				array(
					'posts_per_page' => 1,
					'offset'         => 0,
					'fields'         => 'ids',
				)
			)
		);
		$total = (int) $count->found_posts;
	}
	return array(
		'total' => $total,
		'items' => array_map( fn( $post ) => DataSource::resolve_post_object( $post->ID, $context ), $query->posts ),
	);
}

// Search is one phrase, matched case-insensitively in the title or the
// excerpt, rather than WordPress's per-word search over the whole post.
add_filter(
	'posts_where',
	function ( string $where, WP_Query $query ) {
		$phrase = $query->get( 'acme_phrase' );
		if ( '' === $phrase || null === $phrase ) {
			return $where;
		}
		global $wpdb;
		$like = '%' . $wpdb->esc_like( $phrase ) . '%';
		return $where . $wpdb->prepare( " AND ({$wpdb->posts}.post_title LIKE %s OR {$wpdb->posts}.post_excerpt LIKE %s)", $like, $like );
	},
	10,
	2
);

function acme_blocks_nullable_string( $value ): ?string {
	$value = is_string( $value ) ? trim( $value ) : '';
	return '' === $value ? null : $value;
}
