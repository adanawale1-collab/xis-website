import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Somali is the default language at "/"; keep old Somali links working.
  async redirects() { return [{ source: "/so", destination: "/", permanent: true }]; },
  images: { remotePatterns: [{ protocol: "https", hostname: "ysisqvhtnwjcaklmjxrp.supabase.co", pathname: "/storage/v1/object/public/**" }] },
};
export default nextConfig;
