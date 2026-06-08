import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [480, 768, 1024],
    imageSizes: [320, 480],
  },
};

export default nextConfig;
