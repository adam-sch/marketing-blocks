import { describe, expect, it } from 'vitest';
import { cropRect, mapImage, mapMedia, type SanityImageResult } from './image.js';

const image = (extra: Partial<SanityImageResult> = {}): SanityImageResult => ({
  url: 'https://cdn.sanity.io/images/p/d/a-800x600.jpg',
  dimensions: { width: 800, height: 600 },
  lqip: null,
  crop: null,
  alt: 'A chart',
  decorative: null,
  ...extra,
});

describe('cropRect', () => {
  it('is undefined for no crop or an all-zero crop', () => {
    expect(cropRect(null, 800, 600)).toBeUndefined();
    expect(cropRect({ top: 0, bottom: 0, left: 0, right: 0 }, 800, 600)).toBeUndefined();
  });

  it('converts edge fractions to a pixel rectangle', () => {
    expect(cropRect({ top: 0.1, bottom: 0.2, left: 0.25, right: 0 }, 800, 600)).toEqual({
      left: 200,
      top: 60,
      width: 600,
      height: 420,
    });
  });
});

describe('mapImage', () => {
  it('returns undefined without an uploaded file', () => {
    expect(mapImage(null)).toBeUndefined();
    expect(mapImage(image({ url: null }))).toBeUndefined();
  });

  it('maps URL, alt, size, and blur placeholder', () => {
    expect(mapImage(image({ lqip: 'data:image/jpeg;base64,AA' }))).toEqual({
      src: 'https://cdn.sanity.io/images/p/d/a-800x600.jpg',
      alt: 'A chart',
      width: 800,
      height: 600,
      blurDataUrl: 'data:image/jpeg;base64,AA',
    });
  });

  it('gives decorative images empty alt text', () => {
    expect(mapImage(image({ decorative: true }))?.alt).toBe('');
  });

  it('leaves missing alt text missing, so validation reports it', () => {
    expect(mapImage(image({ alt: null }))).not.toHaveProperty('alt');
  });

  it('applies a crop to the URL and the size', () => {
    expect(mapImage(image({ crop: { top: 0.5, bottom: 0, left: 0, right: 0.5 } }))).toMatchObject({
      src: 'https://cdn.sanity.io/images/p/d/a-800x600.jpg?rect=0,300,400,300',
      width: 400,
      height: 300,
    });
  });
});

describe('mapMedia', () => {
  it('maps a Lottie animation with defaults for unset options', () => {
    expect(
      mapMedia({
        kind: 'lottie',
        image: null,
        video: null,
        lottie: {
          src: 'https://cdn.sanity.io/files/p/d/pulse.json',
          label: null,
          loop: true,
          autoplay: null,
          poster: image({ decorative: true }),
        },
      }),
    ).toEqual({
      kind: 'lottie',
      src: 'https://cdn.sanity.io/files/p/d/pulse.json',
      label: '',
      loop: true,
      autoplay: false,
      poster: {
        src: 'https://cdn.sanity.io/images/p/d/a-800x600.jpg',
        alt: '',
        width: 800,
        height: 600,
      },
    });
  });

  it('returns undefined when the chosen kind has no file', () => {
    expect(mapMedia({ kind: 'video', image: image(), video: null, lottie: null })).toBeUndefined();
    expect(mapMedia({ kind: null, image: image(), video: null, lottie: null })).toBeUndefined();
  });
});
