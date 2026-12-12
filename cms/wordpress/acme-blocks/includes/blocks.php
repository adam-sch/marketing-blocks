<?php
/**
 * Registers the blocks in blocks/*\/block.json and the editor script that
 * edits them. Blocks have no front-end markup: the Next.js site renders them
 * from the attributes it reads through WPGraphQL Content Blocks.
 */

defined( 'ABSPATH' ) || exit;

/** Core blocks the adapter maps to rich text. Anything else wouldn't render on the site. */
const ACME_BLOCKS_CORE_TEXT_BLOCKS = array(
	'core/paragraph',
	'core/heading',
	'core/list',
	'core/list-item',
	'core/image',
	'core/buttons',
	'core/button',
	'core/quote',
);

add_action(
	'init',
	function () {
		$asset_file = ACME_BLOCKS_DIR . '/build/index.asset.php';
		if ( ! file_exists( $asset_file ) ) {
			// Run `pnpm build` in cms/wordpress first.
			return;
		}
		$asset = require $asset_file;
		wp_register_script(
			'acme-blocks-editor',
			ACME_BLOCKS_URL . 'build/index.js',
			$asset['dependencies'],
			$asset['version'],
			array( 'in_footer' => true )
		);
		if ( file_exists( ACME_BLOCKS_DIR . '/build/index.css' ) ) {
			wp_register_style( 'acme-blocks-editor', ACME_BLOCKS_URL . 'build/index.css', array(), $asset['version'] );
		}
		foreach ( glob( ACME_BLOCKS_DIR . '/blocks/*/block.json' ) as $metadata ) {
			register_block_type(
				dirname( $metadata ),
				array(
					'editor_script_handles' => array( 'acme-blocks-editor' ),
					'editor_style_handles'  => array( 'acme-blocks-editor' ),
				)
			);
		}
	}
);

// The SEO panel lives in the same bundle, so load it for every post in the editor.
add_action(
	'enqueue_block_editor_assets',
	function () {
		wp_enqueue_script( 'acme-blocks-editor' );
		wp_enqueue_style( 'acme-blocks-editor' );
	}
);

// Pages may only use blocks the site can render.
add_filter(
	'allowed_block_types_all',
	function ( $allowed, WP_Block_Editor_Context $context ) {
		if ( 'page' !== ( $context->post->post_type ?? null ) ) {
			return $allowed;
		}
		$acme = array_map(
			fn( $metadata ) => json_decode( file_get_contents( $metadata ), true )['name'],
			glob( ACME_BLOCKS_DIR . '/blocks/*/block.json' )
		);
		return array_merge( $acme, ACME_BLOCKS_CORE_TEXT_BLOCKS );
	},
	10,
	2
);

add_filter(
	'block_categories_all',
	fn( $categories ) => array_merge(
		array(
			array(
				'slug'  => 'acme',
				'title' => __( 'Acme Cloud', 'acme-blocks' ),
			),
		),
		$categories
	)
);
