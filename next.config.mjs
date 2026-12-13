// next.config.mjs

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    // The old profile page was replaced by the Developer Profile at /developer.
    return [{ source: "/developer-info", destination: "/developer", permanent: true }];
  },
  experimental: {
    serverActions: true,
    // Enable as needed, do not use `output: 'export'`
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    // Custom loader keeps next/image off Vercel's metered resizer (see lib/image-loader.mjs).
    loader: "custom",
    loaderFile: "./lib/image-loader.mjs",
    deviceSizes: [384, 768, 1280, 1920],
    imageSizes: [256],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "i.ytimg.com" },
    ],
  },
};

export default nextConfig;
