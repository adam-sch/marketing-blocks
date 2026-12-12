#!/usr/bin/env bash
# Runs the @visual Playwright tests in the official Playwright image that CI
# uses, so screenshots match the committed baselines. Build the app first
# (`pnpm build`). Extra arguments go to Playwright, for example
# `--update-snapshots` to refresh the baselines.
set -euo pipefail

web_dir="$(cd "$(dirname "$0")/.." && pwd)"
root="$(git -C "$web_dir" rev-parse --show-toplevel)"
version="$(node -p "require('$web_dir/node_modules/@playwright/test/package.json').version")"

docker run --rm --ipc=host \
  --user "$(id -u):$(id -g)" \
  -e HOME=/tmp \
  -e VISUAL=1 \
  -v "$root:/work" \
  -w /work/apps/web \
  "mcr.microsoft.com/playwright:v${version}-noble" \
  npx playwright test --grep @visual "$@"
