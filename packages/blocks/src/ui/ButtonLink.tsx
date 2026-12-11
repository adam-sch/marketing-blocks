import type { Cta } from '@marketing-blocks/content';
import type { BlockComponents } from '../components.js';
import { cx } from '../lib/cx.js';

export type ButtonVariant = 'primary' | 'secondary';

const base =
  'inline-flex min-h-11 items-center justify-center rounded-full px-6 py-2.5 text-center font-heading font-semibold text-base transition-colors focus-visible:outline-2 focus-visible:outline-offset-2';

const styles = {
  light: {
    primary: 'bg-accent text-white hover:bg-accent-strong focus-visible:outline-heading',
    secondary: 'border border-accent text-accent hover:bg-band focus-visible:outline-heading',
  },
  dark: {
    primary: 'bg-white text-accent-strong hover:bg-band focus-visible:outline-white',
    secondary: 'border border-white text-white hover:bg-white/10 focus-visible:outline-white',
  },
} as const;

export interface ButtonLinkProps {
  cta: Cta;
  variant?: ButtonVariant;
  /** Use on the accent background. */
  onDark?: boolean;
  Link: BlockComponents['Link'];
  className?: string;
}

export function ButtonLink({
  cta,
  variant = 'primary',
  onDark = false,
  Link,
  className,
}: ButtonLinkProps) {
  return (
    <Link
      href={cta.href}
      className={cx(base, styles[onDark ? 'dark' : 'light'][variant], className)}
    >
      {cta.label}
    </Link>
  );
}

export interface ButtonGroupProps {
  ctas: Cta[];
  onDark?: boolean;
  align?: 'center' | 'start';
  Link: BlockComponents['Link'];
  className?: string;
}

/** A row of buttons. The first is primary, the rest secondary. */
export function ButtonGroup({ ctas, onDark, align = 'start', Link, className }: ButtonGroupProps) {
  if (ctas.length === 0) return null;
  return (
    <div className={cx('flex flex-wrap gap-4', align === 'center' && 'justify-center', className)}>
      {ctas.map((cta, index) => (
        <ButtonLink
          key={`${cta.href}-${cta.label}`}
          cta={cta}
          variant={index === 0 ? 'primary' : 'secondary'}
          onDark={onDark ?? false}
          Link={Link}
        />
      ))}
    </div>
  );
}
