/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Performance optimizations
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  // Image optimization
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'cdn.arstechnica.net',
      },
      {
        protocol: 'https',
        hostname: 'techcrunch.com',
      },
      {
        protocol: 'https',
        hostname: '*.techcrunch.com',
      },
      {
        protocol: 'https',
        hostname: 'platform.theverge.com',
      },
      {
        protocol: 'https',
        hostname: '*.theverge.com',
      },
      {
        protocol: 'https',
        hostname: '*.bbci.co.uk',
      },
      {
        protocol: 'https',
        hostname: '*.espn.com',
      },
      {
        protocol: 'https',
        hostname: '*.cnbc.com',
      },
      {
        protocol: 'https',
        hostname: '*.gq.com',
      },
      {
        protocol: 'https',
        hostname: '*.vogue.com',
      },
      {
        protocol: 'https',
        hostname: '*.wired.com',
      },
      {
        protocol: 'https',
        hostname: '*.cnet.com',
      },
      {
        protocol: 'https',
        hostname: '*.forbes.com',
      },
      {
        protocol: 'https',
        hostname: '*.bloomberg.com',
      },
      {
        protocol: 'https',
        hostname: '*.reuters.com',
      },
      {
        protocol: 'https',
        hostname: '*.npr.org',
      },
      {
        protocol: 'https',
        hostname: '*.aljazeera.com',
      },
      {
        protocol: 'https',
        hostname: '*.theguardian.com',
      },
      {
        protocol: 'https',
        hostname: '*.cnn.com',
      },
      {
        protocol: 'https',
        hostname: '*.abcnews.go.com',
      },
      {
        protocol: 'https',
        hostname: '*.variety.com',
      },
      {
        protocol: 'https',
        hostname: '*.hollywoodreporter.com',
      },
      {
        protocol: 'https',
        hostname: '*.rollingstone.com',
      },
      {
        protocol: 'https',
        hostname: '*.ign.com',
      },
      {
        protocol: 'https',
        hostname: '*.polygon.com',
      },
      {
        protocol: 'https',
        hostname: '*.kotaku.com',
      },
      // Allow all HTTPS images as fallback
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
}

module.exports = nextConfig
