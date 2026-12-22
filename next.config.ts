import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  agentRules: false,
  experimental: {
    agentUpgrade: "security",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // "next build" usa Webpack: el servidor de Hostinger no puede cargar el binario nativo que exige Turbopack.
  // El loader de Tailwind procesa globals.css antes que las reglas de Next. La regla nombra ese archivo a propósito:
  // si acepta cualquier .css, Next desactiva su propio manejo de CSS y la compilación falla.
  webpack: (config) => {
    config.module.rules.push({ test: /[\\/]app[\\/]globals\.css$/, enforce: "pre", use: ["@tailwindcss/turbopack"] });
    return config;
  },
};

export default nextConfig;
