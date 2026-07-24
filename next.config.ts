import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { remotePatterns: [{ protocol: "https", hostname: "ysisqvhtnwjcaklmjxrp.supabase.co", pathname: "/storage/v1/object/public/**" }] },
};
export default nextConfig;
