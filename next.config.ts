import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  serverExternalPackages: ['better-sqlite3', 'node-cron'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'gtykovpgruhgxgotmmfl.supabase.co',
        pathname: '/storage/v1/object/**',
      },
    ],
  },
};

export default nextConfig;
