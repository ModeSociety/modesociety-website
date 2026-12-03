import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Old Squarespace addresses keep their Google ranking by pointing at the new pages.
  async redirects() {
    return [
      { source: "/contact", destination: "/get-in-touch", permanent: true },
      { source: "/home", destination: "/", permanent: true },
      { source: "/contact-us", destination: "/get-in-touch", permanent: true },
      { source: "/about-us", destination: "/about", permanent: true },
      { source: "/for-brands", destination: "/work-with-us", permanent: true },
      { source: "/for-talent", destination: "/apply-to-be-a-creator", permanent: true },
      { source: "/apply", destination: "/apply-to-be-a-creator", permanent: true },
      // the old Tech pages (/tech/brands, /creators, /talent, /contact) are redirected in src/proxy.ts,
      // which also moves them to modesocietytech.com in one hop
      // partnerships were retired on 6 Nov 2026
      { source: "/partner-with-us", destination: "/get-in-touch", permanent: true },
    ];
  },
  // the redesign's photos and videos: browsers keep them a day, then refresh quietly in the background
  async headers() {
    return [
      { source: "/site/media/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // photos dropped into the Drive media folders are served from here
    remotePatterns: [{ protocol: "https", hostname: "lh3.googleusercontent.com" }],
    minimumCacheTTL: 2678400, // 31 days
  },
  // the share-image route reads its fonts from disk
  outputFileTracingIncludes: { "/og": ["./src/assets/fonts/**"] },
};

export default nextConfig;
