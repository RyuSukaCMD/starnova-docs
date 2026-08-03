/** @type {import('next').NextConfig} */
const nextConfig = {
  // Emit a fully static site: Vercel serves it as-is, no server runtime needed.
  output: 'export',
  // Static export routes become /page/index.html so links work on any static host.
  trailingSlash: true,
  reactStrictMode: true,
  images: { unoptimized: true }
};

export default nextConfig;
