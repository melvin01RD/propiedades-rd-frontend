/** @type {import('next').NextConfig} */
const nextConfig = {
  // Evita que `next dev` cree un AGENTS.md; las guías del proyecto están en CLAUDE.md
  agentRules: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
};

export default nextConfig;
