import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next dev serves /api/x-media. Cloudflare handles it alongside the production export.
  output: process.env.NODE_ENV === 'development' ? undefined : 'export',
  serverExternalPackages: ['pdfjs-dist', 'pdf-lib'],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
