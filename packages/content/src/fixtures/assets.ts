import type { Image } from '../schemas/primitives.js';

/**
 * Sample assets live in `packages/content/assets` and are served at
 * `/fixtures` (Storybook maps the folder there through `staticDirs`).
 */
export const FIXTURE_ASSET_BASE = '/fixtures';

export function fixtureAsset(path: string): string {
  return `${FIXTURE_ASSET_BASE}/${path}`;
}

export const heroImage: Image = {
  src: fixtureAsset('hero-dashboard.svg'),
  alt: 'Acme Cloud dashboard showing service health, deploy activity, and monthly spend',
  width: 1200,
  height: 900,
};

export const architectureImage: Image = {
  src: fixtureAsset('architecture.svg'),
  alt: 'Diagram: code flows from a Git repository through Acme Cloud build, deploy, and observe stages',
  width: 1600,
  height: 900,
};

export const videoPoster: Image = {
  src: fixtureAsset('video-poster.svg'),
  alt: '',
  width: 1280,
  height: 720,
};

export const lottiePoster: Image = {
  src: fixtureAsset('pulse-poster.svg'),
  alt: '',
  width: 512,
  height: 512,
};

export const avatarImage: Image = {
  src: fixtureAsset('avatar-jordan-rivera.svg'),
  alt: '',
  width: 96,
  height: 96,
};

const logoNames = [
  ['acme-freight', 'Acme Freight'],
  ['acme-health', 'Acme Health'],
  ['acme-bank', 'Acme Bank'],
  ['acme-energy', 'Acme Energy'],
  ['acme-retail', 'Acme Retail'],
  ['acme-media', 'Acme Media'],
] as const;

export const logoImages: Image[] = logoNames.map(([file, name]) => ({
  src: fixtureAsset(`logos/${file}.svg`),
  alt: name,
  width: 200,
  height: 64,
}));

export function resourceThumbnail(type: string): Image {
  return { src: fixtureAsset(`resources/${type}.svg`), alt: '', width: 640, height: 360 };
}
