import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Pages are static by default; resource lists stream in as dynamic holes.
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Sanity's image CDN resizes images itself, and the sample assets are SVGs,
    // so no image goes through the Next.js optimizer.
    loader: 'custom',
    loaderFile: './lib/image-loader.ts',
  },
  allowedDevOrigins: ['hamhub', 'hamhub.taileaf539.ts.net', 'plexbox', 'plexbox.taileaf539.ts.net'],
};

export default nextConfig;
