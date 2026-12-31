/** @type {import('next').NextConfig} */
const nextConfig = {
  // Evita que `next dev` cree un AGENTS.md; las guías del proyecto están en CLAUDE.md
  agentRules: false,
  images: {
    // Cloudinary redimensiona y optimiza; ver src/lib/imageLoader.ts
    loader: "custom",
    loaderFile: "./src/lib/imageLoader.ts",
  },
};

export default nextConfig;
