<?php
/**
 * Plugin Name:       Acme Blocks
 * Description:       Marketing page blocks, resources, redirects, and site settings for the marketing-blocks content model, exposed to WPGraphQL for a headless front end.
 * Version:           0.1.0
 * Requires at least: 6.8
 * Requires PHP:      8.1
 * Requires Plugins:  wp-graphql, wp-graphql-content-blocks
 * License:           MIT
 * Text Domain:       acme-blocks
 */

defined( 'ABSPATH' ) || exit;

define( 'ACME_BLOCKS_DIR', __DIR__ );
define( 'ACME_BLOCKS_URL', plugin_dir_url( __FILE__ ) );

require_once __DIR__ . '/includes/settings.php';
require_once __DIR__ . '/includes/content-types.php';
require_once __DIR__ . '/includes/acf.php';
require_once __DIR__ . '/includes/blocks.php';
require_once __DIR__ . '/includes/graphql.php';
require_once __DIR__ . '/includes/preview.php';
require_once __DIR__ . '/includes/revalidate.php';
