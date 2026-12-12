// Copies the sample assets from @marketing-blocks/content to public/fixtures,
// where the in-memory sample content expects them.
import { cpSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const contentDir = path.dirname(require.resolve('@marketing-blocks/content/package.json'));
const target = path.join(import.meta.dirname, '..', 'public', 'fixtures');

rmSync(target, { recursive: true, force: true });
cpSync(path.join(contentDir, 'assets'), target, { recursive: true });
