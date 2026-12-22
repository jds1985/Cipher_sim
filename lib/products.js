// © 2026 Cipher CTS. All Rights Reserved.
// Single source of truth for the products on the homepage and for each product page (pages/<slug>.js).
// RULE: only facts that are true. Where something is unknown, status stays "Coming soon" and the copy says only what the card says.
// To add a product "the same way as HLC": add an entry here, add pages/<slug>.js, and pass `purchase` / `download` slots to <ProductPage>.

export const CONTACT = "team@ciphercts.com";
export const SITE = "https://ciphercts.com";

export const STATUS = {
  available: "Available",
  development: "In development",
  soon: "Coming soon",
  launch: "Launching mid-January",
};

export const products = [
  {
    // HLC has its own page and purchase/download flow at /hlc. It is only linked from here.
    slug: "hlc",
    name: "HLC",
    status: "available",
    cardTag: "Try it now",
    live: true,
    wide: true,
    href: "/hlc",
    sellable: true, // has the paid flow (see purchaseOf below); HLC keeps its original env var names
    cardCta: "Open the HLC dashboard and download →",
    cardDesc: "Hierarchical Latent Controller: local-first industrial edge intelligence. Estimates remaining useful life, in operating cycles, on the kind of engine data it was trained on. Try the live dashboard and download the engine.",
    ownPage: true,
  },
  {
    slug: "cipher-dispatch",
    // Hosted after-hours triage and dispatch for trades. Not a download. Not sellable yet.
    name: "Cipher Dispatch",
    status: "launch",
    cardTag: "Launching mid-January",
    cardDesc: "After-hours call triage and dispatch for HVAC, plumbing, and electrical shops. Try the interactive text demo. This is not a live phone line.",
    summary: "After-hours call triage and dispatch for trades companies. Launching mid-January. The public demo is a text simulation, not a live phone line.",
    what: [
      "Cipher Dispatch is being built for HVAC, plumbing, and electrical shops that miss after-hours calls.",
      "It is designed to triage those calls, flag emergencies, and help the shop dispatch the right next step. The product launches mid-January and is not released yet.",
    ],
    points: [
      { title: "Built for after-hours trades calls", text: "The intended job is after-hours triage for HVAC, plumbing, and electrical shops." },
      { title: "Emergency vs next-day work", text: "The design separates urgent problems from jobs that can wait until the next business day." },
      { title: "Life-safety comes first", text: "For danger such as a gas smell, fire, sparks, or someone hurt, the caller is told to call 911 first." },
      { title: "A clean job summary", text: "The shop is meant to receive a clear summary of the call and the booked next step." },
    ],
    demo: {
      href: "https://cipher-dispatch-demo.vercel.app",
      label: "Open the interactive demo",
      note: "The public demo is a text simulation. Type as the caller. It is not a live phone line, and nothing is sent to a real technician.",
    },
    statusNote: "Cipher Dispatch is launching mid-January. It is not released yet. There is nothing to buy today. Ask for early access and we will write to you.",
    primary: { label: "Open the interactive demo", href: "https://cipher-dispatch-demo.vercel.app", external: true },
  },
];

export const pageProducts = products.filter((p) => !p.ownPage);
export const getProduct = (slug) => products.find((p) => p.slug === slug);
export const productHref = (p) => p.href || `/${p.slug}`;

// ---------------------------------------------------------------------------------------------------------------------
// Paid flow (Stripe Checkout, webhook, emailed one-time download link). One pattern for every `sellable` product.
// Everything is OFF by default. Only env var NAMES live here, never values, prices or secrets.
// Cipher Dispatch is a hosted service, not a download, so it is not `sellable`.
// ---------------------------------------------------------------------------------------------------------------------
export const envSuffix = (slug) => String(slug).toUpperCase().replace(/-/g, "_");

/** Purchase settings for one product (by slug), or null when the product is not sellable. */
export function purchaseOf(slug) {
  const p = getProduct(slug);
  if (!p || !p.sellable) return null;
  const S = envSuffix(slug);
  const legacy = slug === "hlc"; // HLC shipped first and keeps its original names, price and behaviour exactly
  return {
    id: slug,
    name: p.name,
    key: legacy ? "hlc-commercial" : slug, // Stripe session metadata.product
    kv: slug, // store key prefix: `${kv}:email:<session>` and `${kv}:dl:<jti>`
    flag: `${S}_PURCHASE_ENABLED`, // server switch (exactly "true" opens /api/checkout for this product)
    publicFlag: `NEXT_PUBLIC_${S}_PURCHASE_ENABLED`, // page switch (shows the Purchase button); set both
    packageUrlVar: legacy ? "PRODUCTION_PACKAGE_URL" : `PRODUCTION_PACKAGE_URL_${S}`,
    priceIdVar: legacy ? null : `STRIPE_PRICE_ID_${S}`, // HLC's price is fixed in code; the others come only from Stripe
    priceLabelVar: legacy ? null : `NEXT_PUBLIC_PRICE_LABEL_${S}`, // optional text such as "$X / year", shown only when set
    returnPath: `/${slug}`,
    termsPath: legacy ? "/hlc/commercial-terms" : null, // other products have no commercial terms page yet
  };
}
export const purchaseProducts = () => products.filter((p) => p.sellable).map((p) => purchaseOf(p.slug));
export const purchaseByKey = (key) => purchaseProducts().find((x) => x.key === key) || null;
