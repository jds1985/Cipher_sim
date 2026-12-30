import { useEffect, useRef, useState } from "react";
import s from "../styles/Ecosystem.module.css";

function WaitlistForm({ product, productName, button }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const successRef = useRef(null);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  async function submit(e) {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product, email, name, website }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Sorry, we couldn't add you to the waitlist. Please try again.");
      }
      setStatus("success");
    } catch (err) {
      setStatus("idle");
      setError(err instanceof TypeError ? "Sorry, we couldn't connect. Please check your connection and try again." : err.message);
    }
  }

  return (
    <div className={s.waitlist}>
      {status === "success" ? (
        <div ref={successRef} tabIndex={-1} role="status" className={s.success} data-testid={`${product}-waitlist-success`}>
          <p className={s.successTitle}>Thank you!</p>
          <p>You're on the {productName} {product === "cipher-bot" ? "priority waitlist" : "waitlist"}. We'll email you when there's an update.</p>
        </div>
      ) : (
        <form className={s.form} onSubmit={submit} aria-label={`${productName} waitlist`}>
          <div className={s.field}>
            <label htmlFor={`${product}-email`}>Email address</label>
            <input id={`${product}-email`} name="email" type="email" autoComplete="email" inputMode="email" required maxLength={254} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} disabled={status === "sending"} />
          </div>
          <div className={s.field}>
            <label htmlFor={`${product}-name`}>Name (optional)</label>
            <input id={`${product}-name`} name="name" type="text" autoComplete="name" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} disabled={status === "sending"} />
          </div>
          <div className={s.honeypot} aria-hidden="true">
            <label htmlFor={`${product}-website`}>Website</label>
            <input id={`${product}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </div>
          {error && <p className={s.error} role="alert">{error}</p>}
          <button type="submit" className={s.button} disabled={status === "sending"}>
            {status === "sending" ? "Sending…" : button}
          </button>
          <p className={s.formNote}>We'll save your details and use them only to send you updates about {productName}.</p>
        </form>
      )}
    </div>
  );
}


export default WaitlistForm;
