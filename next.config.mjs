/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    unoptimized: true,
  },
  turbopack: {
    resolveAlias: {
      // see lib/mesh/no-wasm.js
      '#wasm-single-thread': './lib/mesh/no-wasm.js',
      '#wasm-multi-thread': './lib/mesh/no-wasm.js',
    },
  },
}

export default nextConfig
