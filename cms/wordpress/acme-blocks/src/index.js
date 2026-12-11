/**
 * Registers the Acme blocks in the editor, plus the page SEO panel.
 *
 * Blocks save no markup of their own: WordPress keeps their attributes in
 * the block comment, and the Next.js site renders them. Blocks with inner
 * blocks (FAQ, FAQ item, rich text) save those inner blocks.
 */
import { InnerBlocks, useBlockProps, useInnerBlocksProps } from '@wordpress/block-editor';
import { registerBlockType } from '@wordpress/blocks';
import { blockFields } from './blocks.js';
import { Fields } from './fields.js';
import './seo-panel.js';
import './editor.scss';

const metadata = import.meta.webpackContext('../blocks', {
  recursive: true,
  regExp: /block\.json$/,
});

function Edit({ name, attributes, setAttributes, title }) {
  const config = blockFields[name];
  const blockProps = useBlockProps({ className: 'acme-block' });
  const innerBlocksProps = useInnerBlocksProps(
    { className: 'acme-inner-blocks' },
    config.innerBlocks
      ? { allowedBlocks: config.innerBlocks.allowed, template: config.innerBlocks.template }
      : {},
  );
  const summary = config.summary ? attributes[config.summary] : undefined;
  return (
    <div {...blockProps}>
      <p className="acme-block-title">
        {title}
        {summary ? <span className="acme-block-summary"> · {summary}</span> : null}
      </p>
      <Fields fields={config.fields} values={attributes} onChange={setAttributes} />
      {config.innerBlocks ? (
        <div className="acme-inner">
          {config.innerBlocks.label ? (
            <p className="acme-inner-label">{config.innerBlocks.label}</p>
          ) : null}
          <div {...innerBlocksProps} />
        </div>
      ) : null}
    </div>
  );
}

for (const key of metadata.keys()) {
  const block = metadata(key);
  const config = blockFields[block.name];
  if (!config) throw new Error(`No editor fields for ${block.name}`);
  registerBlockType(block, {
    edit: (props) => <Edit {...props} title={block.title} />,
    save: () => (config.innerBlocks ? <InnerBlocks.Content /> : null),
  });
}
