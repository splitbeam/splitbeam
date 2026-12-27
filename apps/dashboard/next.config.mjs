/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // The browser only talks to the dashboard. Everything under /api is
  // forwarded to the Express API, so cookies stay on one domain.
  async rewrites() {
    if (!process.env.API_URL) {
      throw new Error('API_URL is not set');
    }
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.API_URL}/:path*`,
      },
    ];
  },
};

export default nextConfig;