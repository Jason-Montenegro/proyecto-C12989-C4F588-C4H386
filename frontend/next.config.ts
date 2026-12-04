import type { NextConfig } from "next";
import path from "path";

const isPages = process.env.DEPLOY_TARGET === "pages";
const basePath = isPages ? "/proyecto-C12989-C4F588-C4H386" : "";

const nextConfig: NextConfig = {
  output: "export",

  env: {
    API_URL: process.env.API_URL,
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_STATIC_ONLY: isPages ? "true" : "false",
  },
  allowedDevOrigins: process.env.DEV_HOST ? [process.env.DEV_HOST] : [],
  basePath,
  images: { unoptimized: true },
  trailingSlash: true,
  turbopack: {
    root: path.join(__dirname, ".."),
  },
};

export default nextConfig;
