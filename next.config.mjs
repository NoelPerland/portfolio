/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    if (!process.env.NORDLINK_ORIGIN) return [];
    const origin = new URL(process.env.NORDLINK_ORIGIN).origin;
    return {
      beforeFiles: [
        { source: "/nordlink-static/:path*", destination: origin + "/nordlink-static/:path*" },
        { source: "/nordlink", destination: origin + "/" },
        // Reports use a same-origin handler for cookie isolation and client IP signing.
        { source: "/nordlink/:path((?!api/reports/?$).+)", destination: origin + "/:path" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
