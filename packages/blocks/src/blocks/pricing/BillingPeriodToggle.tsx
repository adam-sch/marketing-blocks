'use client';

import type { BillingPeriod } from '@marketing-blocks/content';
import { billingPeriods } from '@marketing-blocks/content/constants';
import { type ReactNode, useId, useState } from 'react';
import { cx } from '../../lib/cx.js';

const labels: Record<BillingPeriod, string> = { monthly: 'Monthly', annual: 'Annual' };

export interface BillingPeriodToggleProps {
  defaultPeriod: BillingPeriod;
  /** Shown next to the annual option, such as "Save 20%". */
  annualNote?: string | undefined;
  /** The tiers, rendered on the server with both prices in the markup. */
  children: ReactNode;
}

/**
 * The pricing block's only client code. It keeps the selected period in
 * state and exposes it as `data-period` on a wrapper; CSS in the server-rendered
 * tiers shows the matching price. Without JavaScript, the default period shows.
 *
 * Native radio buttons give keyboard and screen reader support for free:
 * Tab into the group, arrow keys to switch.
 */
export function BillingPeriodToggle({
  defaultPeriod,
  annualNote,
  children,
}: BillingPeriodToggleProps) {
  const [period, setPeriod] = useState(defaultPeriod);
  const name = useId();

  return (
    <div className="group/pricing" data-period={period}>
      <fieldset className="mx-auto mb-12 flex w-fit gap-1 rounded-full bg-band p-1">
        <legend className="sr-only">Billing period</legend>
        {billingPeriods.map((option) => (
          <label
            key={option}
            className={cx(
              'flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-5 font-heading font-semibold text-sm',
              'text-muted hover:text-heading has-checked:bg-white has-checked:text-heading has-checked:shadow-sm',
              'has-focus-visible:outline-2 has-focus-visible:outline-heading has-focus-visible:outline-offset-2',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={period === option}
              onChange={() => setPeriod(option)}
              className="sr-only"
            />
            {labels[option]}
            {option === 'annual' && annualNote && (
              <span className="rounded-full bg-highlight px-2 py-0.5 text-ink text-xs">
                {annualNote}
              </span>
            )}
          </label>
        ))}
      </fieldset>
      {children}
    </div>
  );
}
