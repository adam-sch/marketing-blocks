import { pricingBlock } from '@marketing-blocks/content/fixtures';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Pricing } from './Pricing.js';

describe('Pricing (server render)', () => {
  it('renders both prices so the toggle needs no data from the server', () => {
    const html = renderToStaticMarkup(<Pricing block={pricingBlock} />);
    expect(html).toContain('$25');
    expect(html).toContain('$20');
  });

  it('selects the default period without JavaScript', () => {
    const html = renderToStaticMarkup(<Pricing block={pricingBlock} />);
    const radio = (value: string) =>
      html.match(/<input type="radio"[^>]*>/g)?.find((tag) => tag.includes(`value="${value}"`));
    expect(html).toContain('data-period="annual"');
    expect(radio('annual')).toContain('checked=""');
    expect(radio('monthly')).not.toContain('checked=""');
  });
});
