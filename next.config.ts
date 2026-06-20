import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // Pin Turbopack to this project (avoids wrong root when a parent lockfile exists).
  turbopack: {
    root: process.cwd(),
  },
};

export default withNextIntl(nextConfig);
