import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Next.js static prerendering emits inline hydration scripts, so script-src keeps
// 'unsafe-inline' here instead of adding per-request nonce middleware.
// 'unsafe-eval' is only included in development for React/Next dev tooling.
const scriptSrc = isDev ? "'self' 'unsafe-inline' 'unsafe-eval'" : "'self' 'unsafe-inline'";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      `script-src ${scriptSrc}`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self' data:",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Emit blocking <head> metadata for crawlers and Lighthouse so dynamic routes
  // keep <meta name="description"> and canonical links inside <head>.
  htmlLimitedBots: /Googlebot|Bingbot|Slurp|DuckDuckBot|Lighthouse|Chrome-Lighthouse|Twitterbot|facebookexternalhit|LinkedInBot/i,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
