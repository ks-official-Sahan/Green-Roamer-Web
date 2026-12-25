// next.config.mjs

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Only features no embedded YouTube player asks for, so the player keeps the ones it is given.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // The portfolio (sahansachintha.com) shows this site in a click-to-load live preview.
  { key: "Content-Security-Policy", value: "frame-ancestors 'self' https://sahansachintha.com https://sahansachintha.vercel.app https://sahansac.vercel.app https://sahans.vercel.app" },
  ...(process.env.NODE_ENV === "production" ? [{ key: "Strict-Transport-Security", value: "max-age=63072000" }] : []),
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    // The old profile page was replaced by the Developer Profile at /developer.
    return [{ source: "/developer-info", destination: "/developer", permanent: true }];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  eslint: {
    ignoreDuringBuilds: true,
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
