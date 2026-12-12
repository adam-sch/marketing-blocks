<?php
/**
 * Site settings for the headless front end: Settings → Acme Cloud.
 *
 * Site name comes from the General settings; menus come from the menu
 * locations registered in content-types.php. Everything else lives here.
 */

defined( 'ABSPATH' ) || exit;

/** Option names and their sanitizers. */
function acme_blocks_settings(): array {
	return array(
		'acme_frontend_url'           => array(
			'label'    => __( 'Front-end URL', 'acme-blocks' ),
			'help'     => __( 'Where the Next.js site runs, such as https://acme-cloud.example. Used for canonical URLs, preview, and revalidation.', 'acme-blocks' ),
			'type'     => 'url',
			'sanitize' => 'esc_url_raw',
		),
		'acme_default_seo_title'      => array(
			'label'    => __( 'Default SEO title', 'acme-blocks' ),
			'type'     => 'text',
			'sanitize' => 'sanitize_text_field',
		),
		'acme_default_seo_description' => array(
			'label'    => __( 'Default SEO description', 'acme-blocks' ),
			'type'     => 'textarea',
			'sanitize' => 'sanitize_textarea_field',
		),
		'acme_default_og_image'       => array(
			'label'    => __( 'Default social image (attachment ID)', 'acme-blocks' ),
			'type'     => 'number',
			'sanitize' => 'absint',
		),
		'acme_footer_legal'           => array(
			'label'    => __( 'Footer legal line', 'acme-blocks' ),
			'type'     => 'text',
			'sanitize' => 'sanitize_text_field',
		),
		'acme_revalidate_secret'      => array(
			'label'    => __( 'Revalidation secret', 'acme-blocks' ),
			'help'     => __( 'Shared with the front end as WORDPRESS_REVALIDATE_SECRET. Leave empty to turn revalidation off.', 'acme-blocks' ),
			'type'     => 'password',
			'sanitize' => 'sanitize_text_field',
		),
		'acme_preview_secret'         => array(
			'label'    => __( 'Preview secret', 'acme-blocks' ),
			'help'     => __( 'Shared with the front end as WORDPRESS_PREVIEW_SECRET. Leave empty to keep the default WordPress preview.', 'acme-blocks' ),
			'type'     => 'password',
			'sanitize' => 'sanitize_text_field',
		),
	);
}

/** The front end's URL without a trailing slash, or an empty string when unset. */
function acme_blocks_frontend_url(): string {
	return untrailingslashit( (string) get_option( 'acme_frontend_url', '' ) );
}

add_action(
	'admin_init',
	function () {
		foreach ( acme_blocks_settings() as $name => $setting ) {
			register_setting(
				'acme_blocks',
				$name,
				array( 'sanitize_callback' => $setting['sanitize'] )
			);
		}
	}
);

add_action(
	'admin_menu',
	function () {
		add_options_page(
			__( 'Acme Cloud', 'acme-blocks' ),
			__( 'Acme Cloud', 'acme-blocks' ),
			'manage_options',
			'acme-blocks',
			'acme_blocks_render_settings_page'
		);
	}
);

function acme_blocks_render_settings_page(): void {
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'Acme Cloud site settings', 'acme-blocks' ); ?></h1>
		<form method="post" action="options.php">
			<?php settings_fields( 'acme_blocks' ); ?>
			<table class="form-table" role="presentation">
				<?php foreach ( acme_blocks_settings() as $name => $setting ) : ?>
					<tr>
						<th scope="row"><label for="<?php echo esc_attr( $name ); ?>"><?php echo esc_html( $setting['label'] ); ?></label></th>
						<td>
							<?php $value = get_option( $name, '' ); ?>
							<?php if ( 'textarea' === $setting['type'] ) : ?>
								<textarea class="large-text" rows="3" id="<?php echo esc_attr( $name ); ?>" name="<?php echo esc_attr( $name ); ?>"><?php echo esc_textarea( $value ); ?></textarea>
							<?php else : ?>
								<input class="regular-text" type="<?php echo esc_attr( $setting['type'] ); ?>" id="<?php echo esc_attr( $name ); ?>" name="<?php echo esc_attr( $name ); ?>" value="<?php echo esc_attr( $value ); ?>" autocomplete="off" />
							<?php endif; ?>
							<?php if ( ! empty( $setting['help'] ) ) : ?>
								<p class="description"><?php echo esc_html( $setting['help'] ); ?></p>
							<?php endif; ?>
						</td>
					</tr>
				<?php endforeach; ?>
			</table>
			<?php submit_button(); ?>
		</form>
	</div>
	<?php
}
