import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // packages/shared ships TypeScript source (no build step).
  transpilePackages: ['@asset-management/shared'],
};

export default nextConfig;
