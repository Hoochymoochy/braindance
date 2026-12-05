import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/events",
        destination: "/",
        permanent: true,
      },
      {
        source: "/shop",
        destination: "/",
        permanent: false,
      },
      {
        source: "/shop/:path*",
        destination: "/",
        permanent: false,
      },
    ];
  },
  images: {
    // Skip Vercel Image Optimization (transforms + image cache writes).
    unoptimized: true,
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placeholder.pics',
        pathname: '/svg/**',
      },
      {
        protocol: 'https',
        hostname: 'ksinvccpidotzehzxkrl.supabase.co',
        pathname: '**',
      },
      {
        protocol: "https",
        hostname: "i.ytimg.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
