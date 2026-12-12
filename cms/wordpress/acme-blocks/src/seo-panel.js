/** The page SEO fields (post meta registered in includes/content-types.php), in the document sidebar. */
import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { Button, TextareaControl, TextControl, ToggleControl } from '@wordpress/components';
import { useEntityProp } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { store as editorStore, PluginDocumentSettingPanel } from '@wordpress/editor';
import { __ } from '@wordpress/i18n';
import { registerPlugin } from '@wordpress/plugins';

function SeoPanel() {
  const postType = useSelect((select) => select(editorStore).getCurrentPostType(), []);
  const [meta, setMeta] = useEntityProp('postType', postType, 'meta');
  if (postType !== 'page' || !meta) return null;
  const set = (key) => (value) => setMeta({ ...meta, [key]: value });
  return (
    <PluginDocumentSettingPanel name="acme-seo" title={__('SEO', 'acme-blocks')}>
      <TextControl
        __next40pxDefaultSize
        label={__('Title', 'acme-blocks')}
        help={__('Replaces "Page title | Site name" in search results.', 'acme-blocks')}
        value={meta.acme_seo_title}
        onChange={set('acme_seo_title')}
      />
      <TextareaControl
        label={__('Description', 'acme-blocks')}
        value={meta.acme_seo_description}
        onChange={set('acme_seo_description')}
      />
      <TextControl
        __next40pxDefaultSize
        label={__('Canonical URL', 'acme-blocks')}
        help={__('Only when this page duplicates another URL.', 'acme-blocks')}
        value={meta.acme_seo_canonical}
        onChange={set('acme_seo_canonical')}
      />
      <ToggleControl
        label={__('Hide from search engines', 'acme-blocks')}
        checked={Boolean(meta.acme_seo_noindex)}
        onChange={set('acme_seo_noindex')}
      />
      <MediaUploadCheck>
        <MediaUpload
          allowedTypes={['image']}
          value={meta.acme_seo_og_image || undefined}
          onSelect={(media) => set('acme_seo_og_image')(media.id)}
          render={({ open }) => (
            <Button variant="secondary" onClick={open}>
              {meta.acme_seo_og_image
                ? __('Replace social image', 'acme-blocks')
                : __('Choose social image', 'acme-blocks')}
            </Button>
          )}
        />
      </MediaUploadCheck>
      {meta.acme_seo_og_image ? (
        <Button variant="link" isDestructive onClick={() => set('acme_seo_og_image')(0)}>
          {__('Remove social image', 'acme-blocks')}
        </Button>
      ) : null}
    </PluginDocumentSettingPanel>
  );
}

registerPlugin('acme-seo', { render: SeoPanel });
