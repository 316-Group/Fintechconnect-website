// utils/helper.ts

/**
 * The folder the site is served from: "/Fintechconnect-website" on the GitHub Pages staging
 * site, "" everywhere else (AWS Amplify, local dev). Set in next.config.ts.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/**
 * How to set a server key, for an error message: client/.env while developing, the hosting's
 * environment variables on a deployed site (where restarting npm run dev means nothing).
 */
export const keySetupHint = (keyName: string, verb: 'Add' | 'Check' = 'Add') =>
  process.env.NODE_ENV === 'development'
    ? `${verb} ${keyName} in client/.env, then restart npm run dev.`
    : `${verb} ${keyName} in the hosting's environment variables (AWS Amplify: your app → Environment variables), then redeploy.`;

/** Adds the base path to a public file or page path (e.g. "/images/logo.png"). */
export const getPath = (path: string) => {
  if (!BASE_PATH) return path;

  // If the path already includes the base path, don't duplicate it
  if (path.startsWith(BASE_PATH)) return path;

  return `${BASE_PATH}${path}`;
};
