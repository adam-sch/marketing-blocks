<?php
/**
 * Content types: resources and their taxonomies, redirects, page SEO
 * fields, and menu locations for the site header and footer.
 */

defined( 'ABSPATH' ) || exit;

add_action( 'init', 'acme_blocks_register_content_types' );

function acme_blocks_register_content_types(): void {
	register_post_type(
		'acme_resource',
		array(
			'labels'              => array(
				'name'          => __( 'Resources', 'acme-blocks' ),
				'singular_name' => __( 'Resource', 'acme-blocks' ),
				'add_new_item'  => __( 'Add resource', 'acme-blocks' ),
				'edit_item'     => __( 'Edit resource', 'acme-blocks' ),
			),
			'description'         => __( 'Guides, webinars, case studies, and other items in the resource center. The excerpt is the summary.', 'acme-blocks' ),
			// Publicly queryable so WPGraphQL serves resources without auth. There
			// are no WordPress front-end URLs: rewrite is off.
			'public'              => false,
			'publicly_queryable'  => true,
			'rewrite'             => false,
			'show_ui'             => true,
			'show_in_rest'        => true,
			'menu_icon'           => 'dashicons-book-alt',
			'supports'            => array( 'title', 'excerpt', 'thumbnail', 'custom-fields' ),
			'show_in_graphql'     => true,
			'graphql_single_name' => 'acmeResource',
			'graphql_plural_name' => 'acmeResources',
		)
	);

	$taxonomies = array(
		'acme_resource_type' => array(
			'name'     => __( 'Resource types', 'acme-blocks' ),
			'singular' => __( 'Resource type', 'acme-blocks' ),
			'graphql'  => array( 'acmeResourceType', 'acmeResourceTypes' ),
		),
		'acme_topic'         => array(
			'name'     => __( 'Topics', 'acme-blocks' ),
			'singular' => __( 'Topic', 'acme-blocks' ),
			'graphql'  => array( 'acmeTopic', 'acmeTopics' ),
		),
	);
	foreach ( $taxonomies as $taxonomy => $args ) {
		register_taxonomy(
			$taxonomy,
			'acme_resource',
			array(
				'labels'              => array(
					'name'          => $args['name'],
					'singular_name' => $args['singular'],
				),
				'public'              => false,
				'publicly_queryable'  => true,
				'rewrite'             => false,
				'show_ui'             => true,
				'show_in_rest'        => true,
				'show_admin_column'   => true,
				'hierarchical'        => true,
				// Keep the order terms were assigned in, like the content model's term lists.
				'sort'                => true,
				'show_in_graphql'     => true,
				'graphql_single_name' => $args['graphql'][0],
				'graphql_plural_name' => $args['graphql'][1],
			)
		);
	}

	register_post_type(
		'acme_redirect',
		array(
			'labels'       => array(
				'name'          => __( 'Redirects', 'acme-blocks' ),
				'singular_name' => __( 'Redirect', 'acme-blocks' ),
				'add_new_item'  => __( 'Add redirect', 'acme-blocks' ),
				'edit_item'     => __( 'Edit redirect', 'acme-blocks' ),
			),
			'description'  => __( 'Old front-end paths and where they now go. The title is the old path.', 'acme-blocks' ),
			'public'       => false,
			'show_ui'      => true,
			'show_in_rest' => false,
			'menu_icon'    => 'dashicons-randomize',
			'supports'     => array( 'title' ),
		)
	);

	foreach ( acme_blocks_seo_meta() as $key => $type ) {
		register_post_meta(
			'page',
			$key,
			array(
				'type'          => $type,
				'single'        => true,
				'show_in_rest'  => true,
				'default'       => 'boolean' === $type ? false : ( 'integer' === $type ? 0 : '' ),
				'auth_callback' => fn() => current_user_can( 'edit_pages' ),
			)
		);
	}

	register_nav_menus(
		array(
			'acme-primary' => __( 'Header: main navigation', 'acme-blocks' ),
			'acme-cta'     => __( 'Header: call-to-action button (first item)', 'acme-blocks' ),
			'acme-footer'  => __( 'Footer: columns (top-level items are column headings)', 'acme-blocks' ),
		)
	);
}

/** Page SEO fields, edited in the block editor's sidebar. */
function acme_blocks_seo_meta(): array {
	return array(
		'acme_seo_title'       => 'string',
		'acme_seo_description' => 'string',
		'acme_seo_canonical'   => 'string',
		'acme_seo_noindex'     => 'boolean',
		'acme_seo_og_image'    => 'integer',
	);
}

// Redirect fields: a small meta box, since redirects don't use the block editor.
add_action(
	'add_meta_boxes_acme_redirect',
	function () {
		add_meta_box( 'acme-redirect', __( 'Redirect', 'acme-blocks' ), 'acme_blocks_redirect_meta_box', 'acme_redirect', 'normal', 'high' );
	}
);

function acme_blocks_redirect_meta_box( WP_Post $post ): void {
	wp_nonce_field( 'acme_redirect', 'acme_redirect_nonce' );
	$destination = get_post_meta( $post->ID, 'acme_redirect_destination', true );
	$permanent   = (bool) get_post_meta( $post->ID, 'acme_redirect_permanent', true );
	?>
	<p><?php esc_html_e( 'The title is the old path, such as /plans.', 'acme-blocks' ); ?></p>
	<p>
		<label for="acme_redirect_destination"><?php esc_html_e( 'Destination', 'acme-blocks' ); ?></label><br />
		<input class="large-text" id="acme_redirect_destination" name="acme_redirect_destination" value="<?php echo esc_attr( $destination ); ?>" placeholder="/pricing" />
	</p>
	<p>
		<label><input type="checkbox" name="acme_redirect_permanent" value="1" <?php checked( $permanent ); ?> /> <?php esc_html_e( 'Permanent (308)', 'acme-blocks' ); ?></label>
	</p>
	<?php
}

add_action(
	'save_post_acme_redirect',
	function ( int $post_id ) {
		$nonce = isset( $_POST['acme_redirect_nonce'] ) ? sanitize_text_field( wp_unslash( $_POST['acme_redirect_nonce'] ) ) : '';
		if ( ! wp_verify_nonce( $nonce, 'acme_redirect' ) || ! current_user_can( 'edit_post', $post_id ) ) {
			return;
		}
		$destination = isset( $_POST['acme_redirect_destination'] ) ? sanitize_text_field( wp_unslash( $_POST['acme_redirect_destination'] ) ) : '';
		update_post_meta( $post_id, 'acme_redirect_destination', $destination );
		update_post_meta( $post_id, 'acme_redirect_permanent', isset( $_POST['acme_redirect_permanent'] ) ? 1 : 0 );
	}
);
