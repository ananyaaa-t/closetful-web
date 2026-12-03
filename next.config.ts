import type { NextConfig } from "next";
import { CURATED_IMAGE_URLS } from "./lib/curated-catalog";
import { CATALOG_IMAGE_PATTERNS } from "./lib/catalog-sources";

const nextConfig: NextConfig = {
  images: {
    maximumRedirects: 0,
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      // Reload this config after changing catalog image URLs during development.
      ...CURATED_IMAGE_URLS.map((src) => new URL(src)),
      ...CATALOG_IMAGE_PATTERNS,
      {
        protocol: "https", hostname: "www.sephora.com", port: "",
        pathname: "/productimages/sku/**", search: "",
      },
    ],
  },
};

export default nextConfig;
