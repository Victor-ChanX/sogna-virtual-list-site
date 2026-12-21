/**
 * Fully static output, deployable to GitHub Pages or any static host.
 *
 * GitHub Pages serves a project site under `/<repository>/`, so the build
 * reads that prefix from NEXT_PUBLIC_BASE_PATH (set by the deploy workflow).
 * Locally it is empty and the site is served from `/`.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  basePath,
  // Emit /zh/index.html instead of /zh.html so plain static servers resolve it.
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
