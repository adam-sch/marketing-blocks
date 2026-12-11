import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const srcDir = import.meta.dirname;

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return /\.tsx?$/.test(entry.name) && !/\.(test|stories)\.tsx?$/.test(entry.name) ? [full] : [];
  });
}

/**
 * Only components that need the browser may opt into client rendering.
 * Everything else stays a server component and ships no JavaScript.
 * Adding a file to this list should be a deliberate, reviewed change.
 */
const expectedClientModules = [
  'blocks/logo-wall/LogoMarquee.tsx',
  'blocks/pricing/BillingPeriodToggle.tsx',
  'lib/use-prefers-reduced-motion.ts',
  'media/LottiePlayer.tsx',
];

describe('client boundary', () => {
  it('only the expected modules are client components', () => {
    const clientModules = sourceFiles(srcDir)
      .filter((file) => /^['"]use client['"];?/.test(readFileSync(file, 'utf8').trimStart()))
      .map((file) => path.relative(srcDir, file).split(path.sep).join('/'))
      .toSorted();
    expect(clientModules).toEqual(expectedClientModules);
  });
});
