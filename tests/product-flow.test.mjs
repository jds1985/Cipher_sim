// © 2026 Cipher CTS. All Rights Reserved.
// Proprietary and confidential. Not covered by the free evaluation license.
// Launch registry: HLC is the only sellable product. Cipher Dispatch is a hosted coming-soon service.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { products, purchaseOf, purchaseProducts, purchaseByKey, getProduct } from "../lib/products.js";
import { isPurchaseEnabled } from "../lib/hlc/license/config.js";
import { createCheckoutHandler } from "../lib/hlc/license/checkout.js";
import { createWebhookHandler } from "../lib/hlc/license/webhook.js";
import { createDownloadHandler } from "../lib/hlc/license/download.js";
import { buildEmail } from "../lib/hlc/license/email.js";
import { signToken } from "../lib/hlc/license/token.js";
import { FakeRes, jsonReq, rawReq, memoryStore } from "./helpers.mjs";
import Stripe from "stripe";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const SECRET = "whsec_test_secret_for_unit_tests_only";
const DL = "unit-test-download-secret";
const ENV = {
  STRIPE_SECRET_KEY: "sk_test_dummy",
  STRIPE_WEBHOOK_SECRET: SECRET,
  DOWNLOAD_LINK_SECRET: DL,
  PRODUCTION_PACKAGE_URL: "https://private.example.test/hlc.zip?sig=hlc",
  RESEND_API_KEY: "re_test_dummy",
  FROM_EMAIL: "licensing@ciphercts.com",
  NEXT_PUBLIC_SITE_URL: "https://ciphercts.com",
  KV_REST_API_URL: "https://kv.example.test",
  KV_REST_API_TOKEN: "kv_dummy",
};
const RETIRED = ["cipher", "cipher-bot", "cipher-studio", "cipher-concierge"];
const RETIRED_NAMES = ["Cipher Bot", "Cipher Studio", "Cipher Concierge"];

test("registry: launch products are HLC then Cipher Dispatch; only HLC is sellable", () => {
  assert.deepEqual(products.map((p) => p.slug), ["hlc", "cipher-dispatch"]);
  assert.deepEqual(purchaseProducts().map((x) => x.id), ["hlc"]);
  assert.equal(purchaseOf("hlc").key, "hlc-commercial");
  assert.equal(purchaseOf("cipher-dispatch"), null);
  for (const slug of RETIRED) {
    assert.equal(getProduct(slug), undefined, slug);
    assert.equal(purchaseOf(slug), null, slug);
  }
  assert.equal(purchaseByKey("hlc-commercial").id, "hlc");
  assert.equal(purchaseByKey("cipher"), null);
  assert.equal(purchaseOf("nope"), null);
});

test("flags: HLC stays OFF by default; Dispatch and retired products never open checkout", () => {
  assert.equal(isPurchaseEnabled({}), false);
  assert.equal(isPurchaseEnabled({ HLC_PURCHASE_ENABLED: "true" }, "hlc"), true);
  assert.equal(isPurchaseEnabled({ NEXT_PUBLIC_HLC_PURCHASE_ENABLED: "true" }, "hlc"), false);
  assert.equal(isPurchaseEnabled({ HLC_PURCHASE_ENABLED: "true" }, "cipher-dispatch"), false);
  for (const slug of RETIRED) assert.equal(isPurchaseEnabled({ HLC_PURCHASE_ENABLED: "true" }, slug), false, slug);
});

function checkout(env) {
  const created = [];
  const handler = createCheckoutHandler({
    env,
    getStripe: () => ({
      checkout: { sessions: { create: async (p) => (created.push(p), { id: "cs_test_1", url: "https://checkout.stripe.com/c/pay/cs_test_1" }) } },
    }),
  });
  return { handler, created };
}
const ask = async (handler, body, headers = { origin: "https://ciphercts.com" }) => {
  const res = new FakeRes();
  await handler(jsonReq({ body, headers }), res);
  return res;
};

test("checkout: HLC is unchanged and still closed by default", async () => {
  const closed = checkout({ ...ENV });
  const closedRes = await ask(closed.handler, {});
  assert.equal(closedRes.statusCode, 503);
  assert.equal(closedRes.body.error, "Commercial licenses are not open for purchase yet. Nothing was charged. Questions: team@ciphercts.com.");
  assert.equal(closed.created.length, 0);

  const open = checkout({ ...ENV, HLC_PURCHASE_ENABLED: "true" });
  const res = await ask(open.handler, { product: "hlc" });
  assert.equal(res.statusCode, 200);
  const p = open.created[0];
  assert.equal(p.mode, "subscription");
  assert.equal(p.line_items[0].price_data.unit_amount, 6500);
  assert.deepEqual(p.metadata, { product: "hlc-commercial" });
  assert.ok(p.success_url.startsWith("https://ciphercts.com/hlc?license=success"));
});

test("checkout: Dispatch, retired products, and unknown products -> 400, Stripe never called", async () => {
  const { handler, created } = checkout({ ...ENV, HLC_PURCHASE_ENABLED: "true" });
  for (const product of ["cipher-dispatch", ...RETIRED, "nope", "HLC", "", 5, null, {}, ["cipher"]]) {
    const res = await ask(handler, { product });
    assert.equal(res.statusCode, 400, JSON.stringify(product));
  }
  assert.equal(created.length, 0);
});

function eventFor(type, object, id = "evt_1") {
  return JSON.stringify({ id, object: "event", api_version: "2025-02-24.acacia", type, data: { object } });
}
const signedReq = (payload) => rawReq({ payload, headers: { "stripe-signature": Stripe.webhooks.generateTestHeaderString({ payload, secret: SECRET }) } });
const paid = (product, over = {}) => ({ id: `cs_test_${product}`, object: "checkout.session", payment_status: "paid", metadata: { product }, customer_details: { email: "buyer@example.test" }, ...over });

test("webhook: HLC is unchanged; Dispatch and retired product markers are ignored", async () => {
  const store = memoryStore();
  const sent = [];
  const fetch = async (url, init) => (sent.push({ url, body: JSON.parse(init.body), headers: init.headers }), { ok: true, status: 200, json: async () => ({}) });
  const handler = createWebhookHandler({ env: ENV, store, fetch, now: () => 1_800_000_000 });

  const hlc = new FakeRes();
  await handler(signedReq(eventFor("checkout.session.completed", paid("hlc-commercial", { id: "cs_test_paid_1" }))), hlc);
  assert.equal(hlc.statusCode, 200);
  assert.match(sent[0].body.subject, /HLC Commercial Production License/);
  assert.equal(store.m.get("hlc:email:cs_test_paid_1"), "sent");

  for (const m of [{ product: "cipher-dispatch" }, { product: "cipher" }, { product: "cipher-bot" }, { product: "cipher-concierge" }, { product: "hlc" }, { product: "nope" }, {}]) {
    const res = new FakeRes();
    await handler(signedReq(eventFor("checkout.session.completed", paid("x", { id: `cs_${JSON.stringify(m)}`, metadata: m }))), res);
    assert.equal(res.statusCode, 200);
  }
  assert.equal(sent.length, 1);
});

test("download: HLC tokens still deliver HLC; retired product tokens are refused", async () => {
  const store = memoryStore();
  const handler = createDownloadHandler({ env: ENV, store, now: () => 1_800_000_000 - 3600 });
  const hlc = signToken({ sid: "cs_1", file: "production", exp: 1_800_000_000 + 72 * 3600, jti: "j-hlc" }, DL);
  const res = new FakeRes();
  await handler(jsonReq({ method: "POST", body: { token: hlc } }), res);
  assert.equal(res.statusCode, 302);
  assert.equal(res.redirectTo, ENV.PRODUCTION_PACKAGE_URL);

  for (const prod of [...RETIRED, "cipher-dispatch", "nope"]) {
    const tok = signToken({ sid: "cs_1", file: "production", exp: 1_800_000_000 + 72 * 3600, jti: `j-${prod}`, prod }, DL);
    const bad = new FakeRes();
    await handler(jsonReq({ method: "POST", body: { token: tok } }), bad);
    assert.equal(bad.statusCode, 400, prod);
  }
});

test("email: HLC email is unchanged", () => {
  const hlc = buildEmail({ link: "https://ciphercts.com/api/download?token=t", expiresAt: 1_800_000_000 });
  assert.equal(hlc.subject, "Your HLC Commercial Production License: secure download link");
  assert.equal(JSON.stringify(buildEmail({ link: "https://ciphercts.com/api/download?token=t", expiresAt: 1_800_000_000, product: "hlc" })), JSON.stringify(hlc));
});

test("pages: Dispatch is launching mid-January, links to the text demo, and shows no price", () => {
  const product = products.find((p) => p.slug === "cipher-dispatch");
  assert.ok(product);
  assert.equal(product.status, "launch");
  assert.equal(product.cardTag, "Launching mid-January");
  assert.equal(product.sellable, undefined);
  assert.equal(product.primary.href, "https://cipher-dispatch-demo.vercel.app");
  assert.match(product.demo.note, /not a live phone line/);
  assert.doesNotMatch(JSON.stringify(product), /\$\s?\d/);
  const page = read("pages/cipher-dispatch.js");
  assert.match(page, /getProduct\("cipher-dispatch"\)/);
  assert.match(page, /Pricing coming soon/);
  assert.doesNotMatch(page, /ProductPurchase|\/api\/checkout|\$\s?\d/);
  assert.ok(existsSync(new URL("../public/logos/cipher-dispatch-full.webp", import.meta.url)));
});

test("retired product pages and logos are gone; old URLs redirect home", () => {
  for (const slug of RETIRED.filter((slug) => slug !== "cipher-bot")) {
    assert.equal(existsSync(new URL(`../pages/${slug}.js`, import.meta.url)), false, slug);
  }
  const logos = readdirSync(new URL("../public/logos/", import.meta.url));
  for (const name of logos) {
    assert.ok(!/^(cipher|cipher-bot|cipher-studio|cipher-concierge)-(full|icon)/.test(name), name);
  }
  const redirects = read("next.config.js");
  assert.doesNotMatch(redirects, /source: "\/cipher-bot", destination/);
  assert.ok(redirects.includes('source: "/cipher-bot/:path+", destination: "/"'));
  for (const path of ["/cipher", "/cipher-studio", "/cipher-concierge"]) {
    assert.match(redirects, new RegExp(`source: "${path}"[\\s\\S]*destination: "/"`));
  }
});

test("public site copy has no leftover retired-product or AI-model-only launch claims", () => {
  const files = [
    "pages/index.js",
    "pages/hlc.js",
    "pages/cipher-dispatch.js",
    "pages/hlc/license.js",
    "pages/hlc/commercial-terms.js",
    "components/ProductPage.js",
    "components/ProductIcon.js",
    "lib/products.js",
  ];
  const copy = files.map(read).join("\n");
  for (const name of RETIRED_NAMES) assert.ok(!copy.includes(name), name);
  for (const stale of ["73 MB Cipher model", "Ternary weights", "Private, local-first AI", "Be first to try Cipher", "Summarize my notes from today"]) {
    assert.ok(!copy.includes(stale), stale);
  }
  assert.ok(copy.includes("Cipher Dispatch"));
  assert.ok(copy.includes("Cipher OS"));
  assert.ok(read("pages/index.js").includes("/hero-hex-core.webp"));
  assert.doesNotMatch(read("pages/hlc.js"), /ProductPurchase/);
});
