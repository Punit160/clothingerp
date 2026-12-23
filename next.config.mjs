/** @type {import('next').NextConfig} */
const apiPort = process.env.CLOTHIN_API_PORT || "4000";
const nextConfig = {
  async rewrites() {
    return [{ source: "/api/:path*", destination: `http://127.0.0.1:${apiPort}/api/:path*` }];
  },
};

export default nextConfig;
