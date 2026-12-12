import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@srbis/config', '@srbis/types', '@srbis/ui', '@srbis/validation'],
};

export default nextConfig;
