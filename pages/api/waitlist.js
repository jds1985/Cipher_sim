import { createHash, randomUUID } from "node:crypto";

const PRODUCTS = {
  "cipher-bot": "Cipher Bot",
  "cipher-os": "Cipher OS",
};

function reply(res, status, body) {
  res.setHeader("Cache-Control", "no-store");
  return res.status(status).json(body);
}

function hash(value) {
  return createHash("sha256").update(value).digest("hex");
}

// Save without expiry. A repeated signup keeps the original record.
const SAVE_SCRIPT = `
local existing = redis.call('HGET', KEYS[1], ARGV[1])
if existing then
  local record = cjson.decode(existing)
  local incoming = cjson.decode(ARGV[2])
  if incoming.name ~= '' then record.name = incoming.name end
  local updated = cjson.encode(record)
  redis.call('HSET', KEYS[1], ARGV[1], updated)
  return updated
end
redis.call('HSET', KEYS[1], ARGV[1], ARGV[2])
return ARGV[2]
`;

const MARK_SCRIPT = `
local existing = redis.call('HGET', KEYS[1], ARGV[1])
if existing then
  local record = cjson.decode(existing)
  record.notified = true
  redis.call('HSET', KEYS[1], ARGV[1], cjson.encode(record))
end
return 1
`;

const RATE_SCRIPT = `
local count = redis.call('INCR', KEYS[1])
if count == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end
return count
`;

export function createWaitlistHandler({ env = process.env, fetchImpl = globalThis.fetch } = {}) {
  async function kv(args) {
    const res = await fetchImpl(env.KV_REST_API_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${env.KV_REST_API_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`KV responded ${res.status}`);
    const data = await res.json();
    if (data.error) throw new Error("KV command failed");
    return data.result;
  }

  return async function handler(req, res) {
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return reply(res, 405, { error: "Method not allowed." });
    }

    const origin = req.headers.origin;
    if (origin) {
      let originHost = "";
      try { originHost = new URL(origin).host; } catch {}
      if (!originHost || originHost !== req.headers.host) {
        return reply(res, 403, { error: "Please submit this form from the Cipher CTS website." });
      }
    }
    if (!String(req.headers["content-type"] || "").toLowerCase().startsWith("application/json")) {
      return reply(res, 415, { error: "Please try sending the form again." });
    }

    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return reply(res, 400, { error: "Please enter your email address." });
    }
    // Honeypot: real visitors never see or fill this field.
    if (body.website) return reply(res, 200, { ok: true });

    const product = body.product;
    if (typeof product !== "string" || !Object.prototype.hasOwnProperty.call(PRODUCTS, product)) {
      return reply(res, 400, { error: "Please try sending the form again." });
    }
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (
      email.length > 254 ||
      !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(email)
    ) {
      return reply(res, 400, { error: "Please enter a valid email address." });
    }
    if ((body.name != null && typeof body.name !== "string") || name.length > 100 || /[\r\n\u0000-\u001f]/.test(name)) {
      return reply(res, 400, { error: "Please enter a shorter name, or leave your name blank." });
    }

    const isPreview = env.VERCEL_ENV !== "production";
    const prefix = isPreview ? "waitlist-preview" : "waitlist";
    const key = `${prefix}:${product}`;
    const field = hash(email);
    const productName = PRODUCTS[product];

    let record = {
      id: randomUUID(),
      product,
      email,
      name,
      createdAt: new Date().toISOString(),
      notified: false,
    };

    let stored = false;
    let storageAvailable = Boolean(env.KV_REST_API_URL && env.KV_REST_API_TOKEN);
    if (storageAvailable) {
      try {
        const forwarded = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown");
        const ip = forwarded.split(",")[0].trim();
        const count = await kv(["EVAL", RATE_SCRIPT, "1", `${prefix}:rate:${hash(ip)}`, "600"]);
        if (Number(count) > 10) {
          res.setHeader("Retry-After", "600");
          return reply(res, 429, { error: "Too many attempts. Please try again in a few minutes." });
        }
        const saved = await kv(["EVAL", SAVE_SCRIPT, "1", key, field, JSON.stringify(record)]);
        record = JSON.parse(saved);
        stored = true;
      } catch (err) {
        console.error("Waitlist storage failed:", err.name || "Error");
      }
    }

    if (stored && record.notified) return reply(res, 200, { ok: true });

    let notified = false;
    try {
      if (!env.RESEND_API_KEY) throw new Error("Email is not configured");
      const when = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Chicago",
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date());
      const text = [
        `New signup for the ${productName} waitlist.`,
        "",
        `Name: ${record.name || "Not provided"}`,
        `Email: ${record.email}`,
        `Product: ${productName}`,
        `Time: ${when} (Central Time)`,
        "",
        stored ? "This signup was saved to the website's waitlist." : "This signup could not be saved to the website's storage. Please keep this email as the record.",
        ...(isPreview ? ["", "This signup came from a preview website, not the live site."] : []),
      ].join("\n");
      const mail = await fetchImpl("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
          "Idempotency-Key": `${prefix}-${record.id}`,
        },
        body: JSON.stringify({
          from: env.FROM_EMAIL || "Cipher CTS <unlock@ciphercts.com>",
          to: ["jimsaenz72@gmail.com"],
          reply_to: record.email,
          subject: `${isPreview ? "[Preview] " : ""}New ${productName} waitlist signup`,
          text,
        }),
        signal: AbortSignal.timeout(10000),
      });
      if (!mail.ok) throw new Error(`Resend responded ${mail.status}`);
      notified = true;
    } catch (err) {
      console.error("Waitlist notification failed:", err.message || "Error");
    }

    if (stored && notified) {
      try {
        await kv(["EVAL", MARK_SCRIPT, "1", key, field]);
      } catch (err) {
        console.error("Waitlist notification status could not be saved:", err.name || "Error");
      }
    }

    if (!stored && !notified) {
      return reply(res, 503, { error: "Sorry, we couldn't add you to the waitlist. Please try again in a moment." });
    }
    return reply(res, 200, { ok: true });
  };
}

export default createWaitlistHandler();

export const config = {
  api: { bodyParser: { sizeLimit: "4kb" } },
};
