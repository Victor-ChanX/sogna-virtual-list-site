import path from "node:path";
import { fileURLToPath } from "node:url";

const dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Fully static output: deployable to GitHub Pages, S3, or any static host.
  output: "export",
  // Emit /zh/index.html instead of /zh.html so plain static servers resolve it.
  trailingSlash: true,
  images: { unoptimized: true },
  webpack: (config, { isServer }) => {
    // While `sogna-virtual-list` is linked from a sibling checkout (file:),
    // npm symlinks it — force React to resolve from this app so hooks never
    // run against a second React copy.
    //
    // Client bundle only: on the server, React must keep resolving through
    // Next's own `react-server` export condition, and aliasing it there
    // hands server components the client build (null dispatcher → crash).
    if (!isServer) {
      config.resolve.alias = {
        ...config.resolve.alias,
        react: path.resolve(dirname, "node_modules/react"),
        "react-dom": path.resolve(dirname, "node_modules/react-dom"),
      };
    }

    return config;
  },
};

export default nextConfig;
