/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // Old-design pages were removed; keep their URLs working (permanent redirects to the home page).
  async redirects() {
    return [
      { source: "/mission", destination: "/", permanent: true },
      { source: "/solutions", destination: "/", permanent: true },
      // Removed old-site pages and files (permanent redirects to the home page).
      { source: "/shopstream", destination: "/", permanent: true },
      { source: "/shopstream/:path*", destination: "/", permanent: true },
      { source: "/success", destination: "/", permanent: true },
      { source: "/success.html", destination: "/", permanent: true },
      { source: "/launch.html", destination: "/", permanent: true },
      { source: "/terms.html", destination: "/", permanent: true },
      // Retired product pages: keep old links from breaking (permanent redirects to the home page).
      { source: "/cipher", destination: "/", permanent: true },
      { source: "/cipher/:path*", destination: "/", permanent: true },
      { source: "/cipher-bot", destination: "/", permanent: true },
      { source: "/cipher-bot/:path*", destination: "/", permanent: true },
      { source: "/cipher-studio", destination: "/", permanent: true },
      { source: "/cipher-studio/:path*", destination: "/", permanent: true },
      { source: "/cipher-concierge", destination: "/", permanent: true },
      { source: "/cipher-concierge/:path*", destination: "/", permanent: true },
      { source: "/forge", destination: "/", permanent: true },
      { source: "/forge/:path*", destination: "/", permanent: true },
      { source: "/cipher-forge", destination: "/", permanent: true },
      { source: "/cipher-forge/:path*", destination: "/", permanent: true },
      { source: "/cipherforge", destination: "/", permanent: true },
    ];
  },

  // Standard security headers without COOP/COEP isolation,
  // ensuring Stripe checkout, external scripts, and embeds load smoothly.
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
