import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Cover art comes from Genius; avatars come from the auth providers.
    remotePatterns: [
      { protocol: "https", hostname: "**.genius.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "images.rapgenius.com" },
      // { protocol: "https", hostname: "s3.amazonaws.com" },
    ],
  },
};

export default nextConfig;
