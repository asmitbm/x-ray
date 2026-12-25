import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { root: __dirname },
  images: { localPatterns: [{ pathname: "/stills/**" }], minimumCacheTTL: 31536000 },
};

export default nextConfig;
