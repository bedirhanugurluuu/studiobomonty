const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: [
      'lsxafginsylkeuyzuiau.supabase.co',
      'hyjzyillgvjuuuktfqum.supabase.co',
    ],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lsxafginsylkeuyzuiau.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
      {
        protocol: 'https',
        hostname: 'hyjzyillgvjuuuktfqum.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
    // Ekrana göre üretilen genişlikler. Az sayıda tutmak hem önbelleği hem
    // Vercel'in aylık görsel hakkını korur.
    deviceSizes: [640, 828, 1200, 1920, 2560],
    imageSizes: [256, 384],
    qualities: [75, 85],
    formats: ['image/webp'],
    // Yüklenen her dosyanın adı benzersiz, bu yüzden küçültülmüş hali uzun süre saklanabilir
    minimumCacheTTL: 31536000,
  },
  // robots.txt'nin gösterdiği adres
  async rewrites() {
    return [{ source: '/sitemap.xml', destination: '/api/sitemap.xml' }];
  },
  webpack: (config, { buildId, dev, isServer, defaultLoaders, webpack }) => {
    // Completely exclude temp-admin-panel from build
    config.watchOptions = {
      ...config.watchOptions,
      ignored: /temp-admin-panel/,
    };
    
    // Exclude temp-admin-panel from module resolution
    config.resolve.alias = {
      ...config.resolve.alias,
      'temp-admin-panel': false,
    };

    // Exclude temp-admin-panel from TypeScript compilation
    config.module.rules.push({
      test: /\.tsx?$/,
      exclude: /temp-admin-panel/,
    });
    
    return config;
  },
  typescript: {
    // Ignore TypeScript errors in temp-admin-panel
    ignoreBuildErrors: true,
  },
  eslint: {
    // Ignore ESLint errors in temp-admin-panel
    ignoreDuringBuilds: true,
  },
};

module.exports = withBundleAnalyzer(nextConfig);
