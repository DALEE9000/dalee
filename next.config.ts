import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "assets.hardcover.app",
      },
    ],
  },
  // A stray lockfile in the home directory makes Next guess the wrong
  // workspace root without this
  turbopack: {
    root: path.join(__dirname),
  },
  async headers() {
    return ["/scenes/:path*", "/shelf/:path*", "/pixelart/enterbutton/:path*", "/socialmedia/:path*"].map(source => ({
      source, headers: [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" }]
    }));
  },
  async redirects() {
    return [
      {
        source: "/hireme",
        destination: "/contact",
        permanent: true,
      },
      {
        source: "/mathematics",
        destination: "/nerd-corner",
        permanent: true,
      },
      {
        source: "/mathematics/:slug",
        destination: "/nerd-corner/:slug",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
