import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  ...(process.env.KOOL_STANDALONE_BUILD === '1' ? { output: 'standalone' } : {}),
  outputFileTracingExcludes: {
    '/*': ['./data/quotes.json', './data/product-images/**/*', './data/home-images/**/*', './data/*.tmp'],
  },
  images: {
    unoptimized: true,
  },
  reactStrictMode: true,
};

export default nextConfig;
