/**
 * A small schema-driven form for block attributes. Each block lists its
 * fields (see blocks.js); this file draws the matching WordPress controls.
 *
 * Field kinds: text, textarea, number, select, toggle, image, link, media,
 * images, price, list (of objects), strings (a list of strings), and terms (taxonomy slugs).
 */
import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import {
  Button,
  CheckboxControl,
  __experimentalNumberControl as NumberControl,
  SelectControl,
  TextareaControl,
  TextControl,
  ToggleControl,
} from '@wordpress/components';
import { store as coreStore } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { __, sprintf } from '@wordpress/i18n';

/** An attachment from the media library, as the normalized image shape. */
export function imageFromAttachment(media) {
  return {
    id: media.id,
    src: media.url,
    alt: media.alt ?? '',
    width: media.width,
    height: media.height,
  };
}

function ImageField({ label, value, onChange, help }) {
  return (
    <fieldset className="acme-field acme-image-field">
      <legend>{label}</legend>
      {value?.src ? <img src={value.src} alt="" className="acme-image-preview" /> : null}
      <MediaUploadCheck>
        <MediaUpload
          allowedTypes={['image']}
          value={value?.id}
          onSelect={(media) => onChange(imageFromAttachment(media))}
          render={({ open }) => (
            <Button variant="secondary" onClick={open}>
              {value?.src ? __('Replace image', 'acme-blocks') : __('Choose image', 'acme-blocks')}
            </Button>
          )}
        />
      </MediaUploadCheck>
      {value?.src ? (
        <>
          <TextControl
            __next40pxDefaultSize
            label={__('Alt text (leave empty if decorative)', 'acme-blocks')}
            value={value.alt ?? ''}
            onChange={(alt) => onChange({ ...value, alt })}
          />
          <Button variant="link" isDestructive onClick={() => onChange(undefined)}>
            {__('Remove image', 'acme-blocks')}
          </Button>
        </>
      ) : null}
      {help ? <p className="acme-help">{help}</p> : null}
    </fieldset>
  );
}

function LinkField({ label, value, onChange }) {
  const update = (patch) => {
    const next = { label: '', href: '', ...value, ...patch };
    onChange(next.label || next.href ? next : undefined);
  };
  return (
    <fieldset className="acme-field acme-link-field">
      <legend>{label}</legend>
      <TextControl
        __next40pxDefaultSize
        label={__('Label', 'acme-blocks')}
        value={value?.label ?? ''}
        onChange={(text) => update({ label: text })}
      />
      <TextControl
        __next40pxDefaultSize
        label={__('Link', 'acme-blocks')}
        help={__('A site path such as /pricing, a full URL, mailto:, or tel:.', 'acme-blocks')}
        value={value?.href ?? ''}
        onChange={(href) => update({ href })}
      />
    </fieldset>
  );
}

const mediaKinds = [
  { label: __('Image', 'acme-blocks'), value: 'image' },
  { label: __('Video', 'acme-blocks'), value: 'video' },
  { label: __('Lottie animation', 'acme-blocks'), value: 'lottie' },
];

function MediaField({ label, value, onChange }) {
  const kind = value?.kind ?? 'image';
  const set = (patch) => onChange({ ...value, kind, ...patch });
  return (
    <fieldset className="acme-field acme-media-field">
      <legend>{label}</legend>
      <SelectControl
        __next40pxDefaultSize
        label={__('Kind', 'acme-blocks')}
        value={kind}
        options={mediaKinds}
        onChange={(next) => onChange(next === kind ? value : { kind: next })}
      />
      {kind === 'image' ? (
        <ImageField
          label={__('Image', 'acme-blocks')}
          value={value?.src ? value : undefined}
          onChange={(image) => onChange(image ? { kind, ...image } : undefined)}
        />
      ) : (
        <>
          <TextControl
            __next40pxDefaultSize
            label={
              kind === 'video'
                ? __('Video URL', 'acme-blocks')
                : __('Lottie JSON URL', 'acme-blocks')
            }
            value={value?.src ?? ''}
            onChange={(src) => set({ src })}
          />
          {kind === 'video' ? (
            <>
              <TextControl
                __next40pxDefaultSize
                label={__('Title (accessible name)', 'acme-blocks')}
                value={value?.title ?? ''}
                onChange={(title) => set({ title })}
              />
              <NumberControl
                label={__('Width', 'acme-blocks')}
                value={value?.width ?? ''}
                onChange={(width) => set({ width: Number(width) || undefined })}
              />
              <NumberControl
                label={__('Height', 'acme-blocks')}
                value={value?.height ?? ''}
                onChange={(height) => set({ height: Number(height) || undefined })}
              />
            </>
          ) : (
            <>
              <TextControl
                __next40pxDefaultSize
                label={__('Description (leave empty if decorative)', 'acme-blocks')}
                value={value?.label ?? ''}
                onChange={(text) => set({ label: text })}
              />
              <ToggleControl
                label={__('Loop', 'acme-blocks')}
                checked={Boolean(value?.loop)}
                onChange={(loop) => set({ loop })}
              />
              <ToggleControl
                label={__('Autoplay', 'acme-blocks')}
                checked={Boolean(value?.autoplay)}
                onChange={(autoplay) => set({ autoplay })}
              />
            </>
          )}
          <ImageField
            label={
              kind === 'video'
                ? __('Poster (optional)', 'acme-blocks')
                : __('Poster', 'acme-blocks')
            }
            help={
              kind === 'lottie'
                ? __('Shown before the animation loads and for reduced motion.', 'acme-blocks')
                : undefined
            }
            value={value?.poster}
            onChange={(poster) => set({ poster })}
          />
        </>
      )}
    </fieldset>
  );
}

function StringsField({ label, value = [], onChange, itemLabel }) {
  return (
    <fieldset className="acme-field acme-strings-field">
      <legend>{label}</legend>
      {value.map((item, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: attribute values have no ids; position is the identity.
        <div className="acme-row" key={index}>
          <TextControl
            __next40pxDefaultSize
            label={sprintf(itemLabel, index + 1)}
            value={item}
            onChange={(text) => onChange(value.map((old, i) => (i === index ? text : old)))}
          />
          <Button
            icon="trash"
            label={__('Remove', 'acme-blocks')}
            onClick={() => onChange(value.filter((_, i) => i !== index))}
          />
        </div>
      ))}
      <Button variant="secondary" onClick={() => onChange([...value, ''])}>
        {__('Add', 'acme-blocks')}
      </Button>
    </fieldset>
  );
}

function ImagesField({ label, value = [], onChange, itemLabel }) {
  return (
    <fieldset className="acme-field acme-images-field">
      <legend>{label}</legend>
      {value.map((image, index) => (
        <ImageField
          key={image.id ?? index}
          label={sprintf(itemLabel, index + 1)}
          value={image}
          onChange={(next) =>
            onChange(
              next
                ? value.map((old, i) => (i === index ? next : old))
                : value.filter((_, i) => i !== index),
            )
          }
        />
      ))}
      <MediaUploadCheck>
        <MediaUpload
          allowedTypes={['image']}
          multiple
          onSelect={(media) => onChange([...value, ...media.map(imageFromAttachment)])}
          render={({ open }) => (
            <Button variant="secondary" onClick={open}>
              {__('Add images', 'acme-blocks')}
            </Button>
          )}
        />
      </MediaUploadCheck>
    </fieldset>
  );
}

function TermsField({ label, taxonomy, value = [], onChange }) {
  const terms = useSelect(
    (select) => select(coreStore).getEntityRecords('taxonomy', taxonomy, { per_page: 100 }),
    [taxonomy],
  );
  return (
    <fieldset className="acme-field acme-terms-field">
      <legend>{label}</legend>
      <p className="acme-help">
        {__('Options shown in the filter, in this order. None hides the filter.', 'acme-blocks')}
      </p>
      {(terms ?? []).map((term) => (
        <CheckboxControl
          key={term.id}
          label={term.name}
          checked={value.includes(term.slug)}
          onChange={(checked) =>
            onChange(checked ? [...value, term.slug] : value.filter((slug) => slug !== term.slug))
          }
        />
      ))}
    </fieldset>
  );
}

function ListField({ field, value = [], onChange }) {
  const move = (from, to) => {
    const next = [...value];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  };
  return (
    <fieldset className="acme-field acme-list-field">
      <legend>{field.label}</legend>
      {value.map((item, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: attribute values have no ids; position is the identity.
        <div className="acme-list-item" key={index}>
          <div className="acme-list-item-header">
            <strong>{sprintf(field.itemLabel, index + 1)}</strong>
            <Button
              icon="arrow-up-alt2"
              label={__('Move up', 'acme-blocks')}
              disabled={index === 0}
              onClick={() => move(index, index - 1)}
            />
            <Button
              icon="arrow-down-alt2"
              label={__('Move down', 'acme-blocks')}
              disabled={index === value.length - 1}
              onClick={() => move(index, index + 1)}
            />
            <Button
              icon="trash"
              label={__('Remove', 'acme-blocks')}
              onClick={() => onChange(value.filter((_, i) => i !== index))}
            />
          </div>
          <Fields
            fields={field.fields}
            values={item}
            onChange={(patch) =>
              onChange(value.map((old, i) => (i === index ? { ...old, ...patch } : old)))
            }
          />
        </div>
      ))}
      {field.max && value.length >= field.max ? null : (
        <Button variant="secondary" onClick={() => onChange([...value, field.newItem?.() ?? {}])}>
          {sprintf(__('Add %s', 'acme-blocks'), field.itemName)}
        </Button>
      )}
    </fieldset>
  );
}

function PriceField({ label, value, onChange }) {
  const kind = value?.kind ?? 'fixed';
  const set = (patch) => onChange({ ...value, kind, ...patch });
  return (
    <fieldset className="acme-field acme-price-field">
      <legend>{label}</legend>
      <SelectControl
        __next40pxDefaultSize
        label={__('Price type', 'acme-blocks')}
        value={kind}
        options={[
          { label: __('Fixed', 'acme-blocks'), value: 'fixed' },
          { label: __('Custom (label only)', 'acme-blocks'), value: 'custom' },
        ]}
        onChange={(next) => onChange({ kind: next })}
      />
      {kind === 'fixed' ? (
        <>
          <NumberControl
            label={__('Monthly price, billed monthly', 'acme-blocks')}
            min={0}
            value={value?.monthly ?? ''}
            onChange={(next) => set({ monthly: Number(next) })}
          />
          <NumberControl
            label={__('Monthly price, billed annually', 'acme-blocks')}
            min={0}
            value={value?.annual ?? ''}
            onChange={(next) => set({ annual: Number(next) })}
          />
        </>
      ) : (
        <TextControl
          __next40pxDefaultSize
          label={__('Label, such as "Talk to sales"', 'acme-blocks')}
          value={value?.label ?? ''}
          onChange={(text) => set({ label: text })}
        />
      )}
    </fieldset>
  );
}

function Field({ field, value, onChange }) {
  const common = { label: field.label, help: field.help };
  switch (field.kind) {
    case 'text':
      return (
        <TextControl __next40pxDefaultSize {...common} value={value ?? ''} onChange={onChange} />
      );
    case 'textarea':
      return <TextareaControl {...common} value={value ?? ''} onChange={onChange} />;
    case 'number':
      return (
        <NumberControl
          {...common}
          min={field.min}
          max={field.max}
          value={value ?? ''}
          onChange={(next) => onChange(next === '' ? undefined : Number(next))}
        />
      );
    case 'select':
      return (
        <SelectControl
          __next40pxDefaultSize
          {...common}
          value={value}
          options={field.options}
          onChange={(next) => onChange(field.numeric ? Number(next) : next)}
        />
      );
    case 'toggle':
      return <ToggleControl {...common} checked={Boolean(value)} onChange={onChange} />;
    case 'image':
      return <ImageField {...common} value={value} onChange={onChange} />;
    case 'link':
      return <LinkField label={field.label} value={value} onChange={onChange} />;
    case 'media':
      return <MediaField label={field.label} value={value} onChange={onChange} />;
    case 'strings':
      return (
        <StringsField
          label={field.label}
          itemLabel={field.itemLabel}
          value={value}
          onChange={onChange}
        />
      );
    case 'images':
      return (
        <ImagesField
          label={field.label}
          itemLabel={field.itemLabel}
          value={value}
          onChange={onChange}
        />
      );
    case 'terms':
      return (
        <TermsField
          label={field.label}
          taxonomy={field.taxonomy}
          value={value}
          onChange={onChange}
        />
      );
    case 'price':
      return <PriceField label={field.label} value={value} onChange={onChange} />;
    case 'list':
      return <ListField field={field} value={value} onChange={onChange} />;
    default:
      return null;
  }
}

/** Draws every field in `fields`, reading from `values` and reporting changes as `{ [name]: value }`. */
export function Fields({ fields, values, onChange }) {
  return fields.map((field) => (
    <Field
      key={field.name}
      field={field}
      value={values?.[field.name]}
      onChange={(value) => onChange({ [field.name]: value })}
    />
  ));
}
