import path from "node:path";
import { fileURLToPath } from "node:url";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Static export: the GitHub Pages workflow publishes ./out
  output: "export",
  images: { unoptimized: true },
  // Pin the project root (a stray lockfile can exist in a parent folder).
  outputFileTracingRoot: path.dirname(fileURLToPath(import.meta.url)),
};

export default nextConfig;
