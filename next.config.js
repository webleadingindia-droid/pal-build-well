/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // admin image upload goes through a server action (Vercel caps request bodies at ~4.5MB)
    serverActions: { bodySizeLimit: '4mb' },
  },
};

module.exports = nextConfig;
