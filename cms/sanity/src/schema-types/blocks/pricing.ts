import { billingPeriods } from '@marketing-blocks/content';
import { BillIcon } from '@sanity/icons/Bill';
import { defineArrayMember, defineField } from 'sanity';
import { defineBlock, headingPreview } from './define-block.js';

type PriceParent = { kind?: string } | undefined;
const priceKind = (parent: unknown) => (parent as PriceParent)?.kind;

export const pricingBlock = defineBlock({
  type: 'pricing',
  title: 'Pricing',
  icon: BillIcon,
  fields: [
    defineField({ name: 'heading', type: 'string' }),
    defineField({ name: 'intro', type: 'text', rows: 2 }),
    defineField({
      name: 'currency',
      description: 'ISO 4217 code, such as USD or EUR.',
      type: 'string',
      initialValue: 'USD',
      validation: (rule) =>
        rule
          .required()
          .regex(/^[A-Z]{3}$/, { name: 'ISO 4217 code' })
          .error('Use a three-letter code like USD'),
    }),
    defineField({
      name: 'defaultPeriod',
      title: 'Period shown first',
      type: 'string',
      options: { list: [...billingPeriods], layout: 'radio', direction: 'horizontal' },
      initialValue: 'annual',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'annualNote',
      description: 'Shown next to the annual option, such as Save 20%.',
      type: 'string',
    }),
    defineField({
      name: 'tiers',
      type: 'array',
      validation: (rule) => rule.required().min(1).max(4),
      of: [
        defineArrayMember({
          name: 'pricingTier',
          type: 'object',
          fields: [
            defineField({ name: 'name', type: 'string', validation: (rule) => rule.required() }),
            defineField({ name: 'description', type: 'string' }),
            defineField({
              name: 'price',
              type: 'object',
              validation: (rule) => rule.required(),
              fields: [
                defineField({
                  name: 'kind',
                  type: 'string',
                  options: {
                    list: [
                      { title: 'Fixed price', value: 'fixed' },
                      { title: 'Custom label', value: 'custom' },
                    ],
                    layout: 'radio',
                    direction: 'horizontal',
                  },
                  initialValue: 'fixed',
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: 'monthly',
                  title: 'Monthly price',
                  description: 'Per month, billed monthly.',
                  type: 'number',
                  hidden: ({ parent }) => priceKind(parent) !== 'fixed',
                  validation: (rule) =>
                    rule
                      .min(0)
                      .custom((value, context) =>
                        priceKind(context.parent) !== 'fixed' || value !== undefined
                          ? true
                          : 'Required',
                      ),
                }),
                defineField({
                  name: 'annual',
                  title: 'Annual price',
                  description: 'Per month, billed yearly.',
                  type: 'number',
                  hidden: ({ parent }) => priceKind(parent) !== 'fixed',
                  validation: (rule) =>
                    rule
                      .min(0)
                      .custom((value, context) =>
                        priceKind(context.parent) !== 'fixed' || value !== undefined
                          ? true
                          : 'Required',
                      ),
                }),
                defineField({
                  name: 'label',
                  description: 'Shown instead of a price, such as Custom or Talk to sales.',
                  type: 'string',
                  hidden: ({ parent }) => priceKind(parent) !== 'custom',
                  validation: (rule) =>
                    rule.custom((value, context) =>
                      priceKind(context.parent) !== 'custom' || value ? true : 'Required',
                    ),
                }),
              ],
            }),
            defineField({
              name: 'unit',
              description: 'Shown after a fixed price, such as per user / month.',
              type: 'string',
            }),
            defineField({
              name: 'features',
              type: 'array',
              of: [defineArrayMember({ type: 'string' })],
            }),
            defineField({
              name: 'cta',
              title: 'Button',
              type: 'link',
              validation: (rule) => rule.required(),
            }),
            defineField({ name: 'highlighted', type: 'boolean', initialValue: false }),
            defineField({
              name: 'badge',
              description: 'Short label on a highlighted tier, such as Most popular.',
              type: 'string',
            }),
          ],
          preview: { select: { title: 'name', subtitle: 'description' } },
        }),
      ],
    }),
  ],
  preview: headingPreview('Pricing'),
});
