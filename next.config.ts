import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Build jadi folder statis (out/) supaya bisa di-upload ke hosting biasa.
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
