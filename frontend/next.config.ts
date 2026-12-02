import type { NextConfig } from 'next';

const backend = (process.env.BACKEND_URL ?? 'http://127.0.0.1:8000').replace(/\/$/, '');

const config: NextConfig = {
  // Browser hanya bicara ke domain frontend; /api/* diteruskan ke Laravel (tanpa CORS).
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${backend}/api/:path*` },
      { source: '/storage/:path*', destination: `${backend}/storage/:path*` },
    ];
  },
};

export default config;
