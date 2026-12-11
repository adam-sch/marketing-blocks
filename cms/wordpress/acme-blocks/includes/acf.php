<?php
/**
 * Resource details as an ACF (free) field group, exposed to WPGraphQL by
 * WPGraphQL for ACF as `resourceDetails` on AcmeResource. The type and
 * topics are taxonomies, so they get WordPress's own term UI.
 *
 * Blocks don't use ACF: ACF Blocks need ACF PRO. See docs/adr/004.
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'acf/include_fields',
	function () {
		if ( ! function_exists( 'acf_add_local_field_group' ) ) {
			return;
		}
		acf_add_local_field_group(
			array(
				'key'                => 'group_acme_resource_details',
				'title'              => __( 'Resource details', 'acme-blocks' ),
				'fields'             => array(
					array(
						'key'                 => 'field_acme_resource_url',
						'label'               => __( 'Link', 'acme-blocks' ),
						'name'                => 'url',
						'type'                => 'text',
						'instructions'        => __( 'Where the resource lives: a front-end path such as /resources/guide, or a full URL.', 'acme-blocks' ),
						'required'            => 1,
						'show_in_graphql'     => 1,
						'graphql_field_name'  => 'url',
					),
					array(
						'key'                 => 'field_acme_resource_gated',
						'label'               => __( 'Gated', 'acme-blocks' ),
						'name'                => 'gated',
						'type'                => 'true_false',
						'instructions'        => __( 'Sits behind a form.', 'acme-blocks' ),
						'ui'                  => 1,
						'show_in_graphql'     => 1,
						'graphql_field_name'  => 'gated',
					),
				),
				'location'           => array(
					array(
						array(
							'param'    => 'post_type',
							'operator' => '==',
							'value'    => 'acme_resource',
						),
					),
				),
				'position'           => 'acf_after_title',
				'show_in_rest'       => 1,
				'show_in_graphql'    => 1,
				'graphql_field_name' => 'resourceDetails',
			)
		);
	}
);
