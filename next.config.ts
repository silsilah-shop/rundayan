//File: next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  
  // ✅ React Strict Mode untuk debugging
  reactStrictMode: true,
  
  // ✅ Gunakan remotePatterns (menggantikan domains)
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.vercel.app',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
      },
      {
        protocol: 'https',
        hostname: '**', // Hati-hati dengan ini (allow all)
      },
    ],
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60,
  },
  
  // ✅ Cache control untuk file statis
  async headers() {
    return [
      {
        source: '/family/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/uploads/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },

  async rewrites() {
    return [
      {
        source: '/api/admin/upload-photo',
        destination: '/api/admin/photo?action=upload',
      },
      {
        source: '/api/admin/get-photo',
        destination: '/api/admin/photo?action=get',
      },
      {
        source: '/api/admin/delete-photo',
        destination: '/api/admin/photo?action=delete',
      },
      {
        source: '/api/admin/generate-upload-token',
        destination: '/api/admin/photo?action=generate-token',
      },
    ]
  },
}

module.exports = nextConfig