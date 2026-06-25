import withPWAInit from '@ducanh2912/next-pwa';

/**
 * Offline-first by construction. The service worker precaches the built app
 * shell and Next assets, so after one install Atlas launches and runs with no
 * network — there is no server to wait on for normal operation. PWA is disabled
 * in development so the dev server stays free of stale-cache surprises; it is
 * fully active in production (`next build && next start`).
 */
const withPWA = withPWAInit({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development',
  register: true,
  reloadOnOnline: false,
  cacheOnFrontEndNav: true,
  aggressiveFrontEndNavCaching: true,
  workboxOptions: {
    disableDevLogs: true,
  },
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
};

export default withPWA(nextConfig);
