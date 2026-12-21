import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Los casos de sitios web (servicio que ya no se ofrece) se quitaron: sus ligas viejas llevan al inicio.
  async redirects() {
    return [
      { source: "/casos/piso-fino-floors", destination: "/", permanent: false },
      { source: "/casos/cramor", destination: "/", permanent: false },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
