import type { BillingPeriod, PricingBlock, PricingTier } from '@marketing-blocks/content';
import { Check } from 'lucide-react';
import { type BlockComponents, type BlockProps, resolveComponents } from '../../components.js';
import { cx } from '../../lib/cx.js';
import { formatPrice } from '../../lib/format.js';
import { ButtonLink } from '../../ui/ButtonLink.js';
import { Section } from '../../ui/Section.js';
import { headingId, SectionHeader } from '../../ui/SectionHeader.js';
import { BillingPeriodToggle } from './BillingPeriodToggle.js';

/** Shows an element only while its billing period is selected. */
const showFor: Record<BillingPeriod, string> = {
  monthly: 'hidden group-data-[period=monthly]/pricing:block',
  annual: 'hidden group-data-[period=annual]/pricing:block',
};

const billedLabel: Record<BillingPeriod, string> = {
  monthly: 'Billed monthly',
  annual: 'Billed annually',
};

function TierPrice({ tier, currency }: { tier: PricingTier; currency: string }) {
  const { price } = tier;
  if (price.kind === 'custom') {
    return (
      <div className="mt-6">
        <p className="font-display font-semibold text-4xl text-heading tracking-tight">
          {price.label}
        </p>
        <p className="mt-1 text-muted text-sm">Pricing for your setup</p>
      </div>
    );
  }
  return (
    <div className="mt-6">
      {(['monthly', 'annual'] as const).map((period) => (
        <div key={period} data-period={period} className={showFor[period]}>
          <p className="flex items-baseline gap-x-2">
            <span className="font-display font-semibold text-4xl text-heading tracking-tight">
              {formatPrice(price[period], currency)}
            </span>
            {tier.unit && <span className="text-muted text-sm">{tier.unit}</span>}
          </p>
          <p className="mt-1 text-muted text-sm">{billedLabel[period]}</p>
        </div>
      ))}
    </div>
  );
}

function TierCard({
  tier,
  currency,
  Link,
}: {
  tier: PricingTier;
  currency: string;
  Link: BlockComponents['Link'];
}) {
  return (
    <li
      className={cx(
        'relative flex flex-col rounded-2xl bg-white p-8',
        tier.highlighted ? 'border-2 border-highlight shadow-lg' : 'border border-rule',
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-heading font-semibold text-heading text-xl">{tier.name}</h3>
        {tier.badge && (
          <span className="rounded-full bg-highlight px-3 py-1 font-heading font-semibold text-ink text-xs">
            {tier.badge}
          </span>
        )}
      </div>
      {tier.description && <p className="mt-2 text-muted">{tier.description}</p>}
      <TierPrice tier={tier} currency={currency} />
      <ButtonLink
        cta={tier.cta}
        variant={tier.highlighted ? 'primary' : 'secondary'}
        Link={Link}
        className="mt-8 w-full"
      />
      {tier.features.length > 0 && (
        <ul className="mt-8 space-y-3">
          {tier.features.map((feature) => (
            <li key={feature} className="flex gap-3">
              <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

const columnClasses: Record<number, string> = {
  1: 'mx-auto max-w-md',
  2: 'mx-auto max-w-4xl md:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'md:grid-cols-2 xl:grid-cols-4',
};

/**
 * Pricing tiers with a monthly/annual toggle. Tiers render on the server
 * with both prices; only the toggle runs in the browser.
 */
export function Pricing({ block, components }: BlockProps<PricingBlock>) {
  const { Link } = resolveComponents(components);
  const id = headingId(block.key);
  const hasFixedPrice = block.tiers.some((tier) => tier.price.kind === 'fixed');

  const tiers = (
    <ul className={cx('grid gap-8', columnClasses[block.tiers.length])}>
      {block.tiers.map((tier) => (
        <TierCard key={tier.name} tier={tier} currency={block.currency} Link={Link} />
      ))}
    </ul>
  );

  return (
    <Section anchor={block.anchor} labelledBy={block.heading ? id : undefined}>
      <SectionHeader id={id} heading={block.heading} intro={block.intro} />
      {hasFixedPrice ? (
        <BillingPeriodToggle defaultPeriod={block.defaultPeriod} annualNote={block.annualNote}>
          {tiers}
        </BillingPeriodToggle>
      ) : (
        tiers
      )}
    </Section>
  );
}
