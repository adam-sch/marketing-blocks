/**
 * The editor form for each block. Field names match the block's attributes
 * in blocks/<name>/block.json, which match the normalized model in
 * @marketing-blocks/content.
 */
import { __ } from '@wordpress/i18n';

const text = (name, label, extra = {}) => ({ kind: 'text', name, label, ...extra });
const textarea = (name, label, extra = {}) => ({ kind: 'textarea', name, label, ...extra });
const link = (name, label) => ({ kind: 'link', name, label });
const options = (values) => values.map(([value, label]) => ({ value, label }));

/** Matches featureIconNames in @marketing-blocks/content. */
const featureIcons = options([
  ['', __('None', 'acme-blocks')],
  ['analytics', __('Analytics', 'acme-blocks')],
  ['bolt', __('Bolt', 'acme-blocks')],
  ['cloud', __('Cloud', 'acme-blocks')],
  ['code', __('Code', 'acme-blocks')],
  ['globe', __('Globe', 'acme-blocks')],
  ['lock', __('Lock', 'acme-blocks')],
  ['shield', __('Shield', 'acme-blocks')],
  ['support', __('Support', 'acme-blocks')],
  ['users', __('Users', 'acme-blocks')],
  ['workflow', __('Workflow', 'acme-blocks')],
]);

export const blockFields = {
  'acme/hero': {
    summary: 'heading',
    fields: [
      text('eyebrow', __('Eyebrow', 'acme-blocks')),
      text('heading', __('Heading', 'acme-blocks')),
      textarea('subheading', __('Subheading', 'acme-blocks')),
      link('primaryCta', __('Primary button', 'acme-blocks')),
      link('secondaryCta', __('Secondary button', 'acme-blocks')),
      { kind: 'media', name: 'media', label: __('Media', 'acme-blocks') },
      {
        kind: 'select',
        name: 'variant',
        label: __('Layout', 'acme-blocks'),
        options: options([
          ['split', __('Split: text beside media', 'acme-blocks')],
          ['centered', __('Centered', 'acme-blocks')],
        ]),
      },
    ],
  },
  'acme/logo-wall': {
    summary: 'heading',
    fields: [
      text('heading', __('Heading', 'acme-blocks')),
      {
        kind: 'images',
        name: 'logos',
        label: __('Logos', 'acme-blocks'),
        itemLabel: __('Logo %d', 'acme-blocks'),
      },
      {
        kind: 'toggle',
        name: 'marquee',
        label: __('Scroll the logos (with a pause button)', 'acme-blocks'),
      },
    ],
  },
  'acme/feature-grid': {
    summary: 'heading',
    fields: [
      text('heading', __('Heading', 'acme-blocks')),
      textarea('intro', __('Intro', 'acme-blocks')),
      {
        kind: 'select',
        name: 'columns',
        numeric: true,
        label: __('Columns', 'acme-blocks'),
        options: options([
          ['2', '2'],
          ['3', '3'],
          ['4', '4'],
        ]),
      },
      {
        kind: 'list',
        name: 'items',
        label: __('Features', 'acme-blocks'),
        itemName: __('feature', 'acme-blocks'),
        itemLabel: __('Feature %d', 'acme-blocks'),
        fields: [
          { kind: 'select', name: 'icon', label: __('Icon', 'acme-blocks'), options: featureIcons },
          text('title', __('Title', 'acme-blocks')),
          textarea('text', __('Text', 'acme-blocks')),
          link('link', __('Link (optional)', 'acme-blocks')),
        ],
      },
    ],
  },
  'acme/stats': {
    summary: 'heading',
    fields: [
      text('heading', __('Heading', 'acme-blocks')),
      {
        kind: 'list',
        name: 'items',
        max: 6,
        label: __('Stats', 'acme-blocks'),
        itemName: __('stat', 'acme-blocks'),
        itemLabel: __('Stat %d', 'acme-blocks'),
        fields: [
          text('value', __('Value, such as 99.95%', 'acme-blocks')),
          text('label', __('Label', 'acme-blocks')),
          text('footnote', __('Footnote', 'acme-blocks')),
        ],
      },
    ],
  },
  'acme/quote': {
    summary: 'name',
    fields: [
      textarea('quote', __('Quote', 'acme-blocks')),
      text('name', __('Name', 'acme-blocks')),
      text('role', __('Role', 'acme-blocks')),
      text('company', __('Company', 'acme-blocks')),
      { kind: 'image', name: 'avatar', label: __('Photo', 'acme-blocks') },
    ],
  },
  'acme/pricing': {
    summary: 'heading',
    fields: [
      text('heading', __('Heading', 'acme-blocks')),
      textarea('intro', __('Intro', 'acme-blocks')),
      text('currency', __('Currency (ISO code, such as USD)', 'acme-blocks')),
      {
        kind: 'select',
        name: 'defaultPeriod',
        label: __('Billing period shown first', 'acme-blocks'),
        options: options([
          ['annual', __('Annual', 'acme-blocks')],
          ['monthly', __('Monthly', 'acme-blocks')],
        ]),
      },
      text('annualNote', __('Annual note, such as "Save 20%"', 'acme-blocks')),
      {
        kind: 'list',
        name: 'tiers',
        max: 4,
        label: __('Tiers', 'acme-blocks'),
        itemName: __('tier', 'acme-blocks'),
        itemLabel: __('Tier %d', 'acme-blocks'),
        newItem: () => ({ price: { kind: 'fixed' }, features: [], highlighted: false }),
        fields: [
          text('name', __('Name', 'acme-blocks')),
          textarea('description', __('Description', 'acme-blocks')),
          { kind: 'price', name: 'price', label: __('Price', 'acme-blocks') },
          text('unit', __('Unit, such as "per user / month"', 'acme-blocks')),
          {
            kind: 'strings',
            name: 'features',
            label: __('Features', 'acme-blocks'),
            itemLabel: __('Feature %d', 'acme-blocks'),
          },
          link('cta', __('Button', 'acme-blocks')),
          { kind: 'toggle', name: 'highlighted', label: __('Highlight this tier', 'acme-blocks') },
          text('badge', __('Badge on a highlighted tier', 'acme-blocks')),
        ],
      },
    ],
  },
  'acme/resource-list': {
    summary: 'heading',
    fields: [
      text('heading', __('Heading', 'acme-blocks')),
      textarea('intro', __('Intro', 'acme-blocks')),
      {
        kind: 'terms',
        name: 'filterTypes',
        taxonomy: 'acme_resource_type',
        label: __('Type filter', 'acme-blocks'),
      },
      {
        kind: 'terms',
        name: 'filterTopics',
        taxonomy: 'acme_topic',
        label: __('Topic filter', 'acme-blocks'),
      },
      { kind: 'toggle', name: 'showSearch', label: __('Show search', 'acme-blocks') },
      {
        kind: 'number',
        name: 'pageSize',
        min: 1,
        max: 48,
        label: __('Results per page', 'acme-blocks'),
      },
    ],
  },
  'acme/cta': {
    summary: 'heading',
    fields: [
      text('heading', __('Heading', 'acme-blocks')),
      textarea('text', __('Text', 'acme-blocks')),
      {
        kind: 'list',
        name: 'buttons',
        max: 2,
        label: __('Buttons', 'acme-blocks'),
        itemName: __('button', 'acme-blocks'),
        itemLabel: __('Button %d', 'acme-blocks'),
        fields: [
          text('label', __('Label', 'acme-blocks')),
          text('href', __('Link', 'acme-blocks')),
        ],
      },
      {
        kind: 'select',
        name: 'background',
        label: __('Background', 'acme-blocks'),
        options: options([
          ['plain', __('Plain', 'acme-blocks')],
          ['band', __('Band', 'acme-blocks')],
          ['accent', __('Accent', 'acme-blocks')],
        ]),
      },
    ],
  },
  'acme/faq': {
    summary: 'heading',
    fields: [text('heading', __('Heading', 'acme-blocks'))],
    innerBlocks: { allowed: ['acme/faq-item'], template: [['acme/faq-item']] },
  },
  'acme/faq-item': {
    summary: 'question',
    fields: [text('question', __('Question', 'acme-blocks'))],
    innerBlocks: {
      allowed: [
        'core/paragraph',
        'core/list',
        'core/heading',
        'core/image',
        'core/buttons',
        'core/quote',
      ],
      template: [['core/paragraph', { placeholder: __('Answer…', 'acme-blocks') }]],
      label: __('Answer', 'acme-blocks'),
    },
  },
  'acme/rich-text': {
    fields: [],
    innerBlocks: {
      allowed: [
        'core/paragraph',
        'core/heading',
        'core/list',
        'core/image',
        'core/buttons',
        'core/quote',
      ],
      template: [['core/paragraph']],
    },
  },
  'acme/media': {
    summary: 'caption',
    fields: [
      { kind: 'media', name: 'media', label: __('Media', 'acme-blocks') },
      text('caption', __('Caption', 'acme-blocks')),
    ],
  },
  'acme/form-embed': {
    summary: 'heading',
    fields: [
      text('heading', __('Heading', 'acme-blocks')),
      textarea('intro', __('Intro', 'acme-blocks')),
      {
        kind: 'select',
        name: 'provider',
        label: __('Provider', 'acme-blocks'),
        options: options([
          ['hubspot', 'HubSpot'],
          ['marketo', 'Marketo'],
          ['custom', __('Custom', 'acme-blocks')],
        ]),
      },
      text('formId', __('Form ID', 'acme-blocks')),
    ],
  },
};
