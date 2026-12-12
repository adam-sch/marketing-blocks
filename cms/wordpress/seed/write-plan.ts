/**
 * Writes seed/plan.json from the Acme Cloud sample content. `pnpm seed`
 * runs this, then applies the plan with seed.php inside wp-env.
 */
import { writeFileSync } from 'node:fs';
import { acmeContent } from '@marketing-blocks/content/fixtures';
import { toSeedPlan } from './to-wordpress.ts';

const target = new URL('./plan.json', import.meta.url);
writeFileSync(target, `${JSON.stringify(toSeedPlan(acmeContent), null, 2)}\n`);
process.stdout.write(`Wrote ${target.pathname}\n`);
