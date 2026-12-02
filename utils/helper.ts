// utils/helper.ts

/**
 * The folder the site is served from: "/Fintechconnect-website" on the GitHub Pages staging
 * site, "" everywhere else (AWS Amplify, local dev). Set in next.config.ts.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** Adds the base path to a public file or page path (e.g. "/images/logo.png"). */
export const getPath = (path: string) => {
  if (!BASE_PATH) return path;

  // If the path already includes the base path, don't duplicate it
  if (path.startsWith(BASE_PATH)) return path;

  return `${BASE_PATH}${path}`;
};
