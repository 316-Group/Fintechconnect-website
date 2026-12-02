import type { NextConfig } from "next";

/*
 * One codebase, two hosts:
 * - GitHub Pages (staging): the workflow sets DEPLOY_TARGET=github-pages. The site is a static
 *   export under /Fintechconnect-website, with no server (the API routes are left out).
 * - AWS Amplify (and `npm run dev` / `next build` anywhere else): a normal Next.js server app
 *   at the domain root, so the API routes, login and the Studio AI work.
 */
const githubPages = process.env.DEPLOY_TARGET === "github-pages";
const basePath = githubPages ? "/Fintechconnect-website" : "";

const nextConfig: NextConfig = {
  ...(githubPages && {
    output: "export",
    basePath,
    assetPrefix: `${basePath}/`,
  }),
  trailingSlash: true,

  // Read by getPath and the verification links, so they add the base path only on GitHub Pages.
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },

  // Static exports can't optimise images; kept on both hosts so pictures behave the same.
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
