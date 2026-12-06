import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: { bodySizeLimit: "60mb" },
  },
  // News was renamed to Blogs — keep old links working
  async redirects() {
    return [
      { source: "/news", destination: "/blogs", permanent: true },
      { source: "/news/:slug", destination: "/blogs/:slug", permanent: true },
      { source: "/admin/news", destination: "/admin/blogs", permanent: true },
      { source: "/admin/news/:id", destination: "/admin/blogs/:id", permanent: true },
    ];
  },
  images: {
    // Uploaded photos are resized/compressed on demand via /_next/image (see src/lib/img.ts)
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
};

export default nextConfig;
