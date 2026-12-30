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

export default function Ecosystem() {
  return (
    <div className={s.root}>
      <section id="ecosystem" className={s.intro} aria-labelledby="ecosystem-title">
        <div className={s.introInner}>
          <h2 id="ecosystem-title" className={s.introTitle}>THE NEXT EVOLUTION OF INTELLIGENCE</h2>
          <p className={s.introText}>From digital intelligence to physical embodiment, Cipher CTS is developing a new ecosystem of intelligent technology designed to transform how we live, work and interact with the world.</p>
          <p className={s.introEnd}>One ecosystem. Infinite potential.</p>
        </div>
      </section>

      <section id="cipher-bot" className={s.product} aria-labelledby="cipher-bot-title">
        <header className={s.productHead}>
          <span className={s.badge}><span className={s.dot} aria-hidden="true" />IN DEVELOPMENT</span>
          <h2 id="cipher-bot-title">CIPHER BOT</h2>
          <p className={s.tagline}>Intelligence Given Form.</p>
        </header>

        <figure className={s.art}>
          <img src="/cipher-bot-robot.webp" alt="Cipher Bot concept: a standing humanoid robot, the sequence showing it folding down, and the folded disc" width={1672} height={941} loading="lazy" decoding="async" />
        </figure>

        <div className={s.content}>
          <div className={s.copy}>
            <p>Cipher Bot is a next-generation autonomous robotic platform being developed to bring artificial intelligence into the physical world.</p>
            <p>Featuring an innovative mechanical origami design, Cipher Bot is envisioned to transform between a fully deployed robotic assistant and a compact, collapsible resting configuration.</p>
            <p>Powered by the developing Cipher OS ecosystem, Cipher Bot is designed around adaptability, modular intelligence and everyday assistance.</p>
          </div>
          <div className={s.features}>
            <h3>Envisioned capabilities:</h3>
            <ul>
              {[
                "Intelligent household assistance",
                "Downloadable skills and specialized intelligence",
                "Autonomous task execution",
                "Remote interaction and monitoring",
                "Compact, collapsible mechanical architecture",
                "Adaptable residential and commercial applications",
              ].map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </div>

        <div className={s.closing}>
          <p>Our vision is to create a robotic companion that adapts to your environment, your needs and your everyday life.</p>
          <p className={s.closingBold}>Beyond artificial intelligence. Into physical reality.</p>
        </div>

        <WaitlistForm product="cipher-bot" productName="Cipher Bot" button="Join the Priority Waitlist" />
        <p className={s.disclaimer}>Currently in research and development. Concept imagery represents the intended design. Final specifications, pricing and availability have not been announced.</p>
      </section>

      <section id="cipher-os" className={s.product} aria-labelledby="cipher-os-title">
        <header className={s.productHead}>
          <span className={s.badge}><span className={s.dot} aria-hidden="true" />COMING SOON</span>
          <h2 id="cipher-os-title">CIPHER OS</h2>
          <p className={s.tagline}>One Intelligence. Endless Possibilities.</p>
        </header>

        <figure className={s.art}>
          <img src="/cipher-os-concept.webp" alt="Cipher OS concept: a glowing cyan holographic sphere surrounded by floating interface panels and connected cubes" width={1280} height={720} loading="lazy" decoding="async" />
        </figure>

        <div className={`${s.content} ${s.reverse}`}>
          <div className={s.copy}>
            <p>Cipher OS is a next-generation intelligent operating environment designed to redefine how humans interact with artificial intelligence and technology.</p>
            <p>Built around a modular intelligence architecture, Cipher OS aims to bring intelligent assistants, autonomous systems, digital environments and robotics together within a single, unified ecosystem.</p>
          </div>
          <div className={s.features}>
            <h3>Designed for:</h3>
            <ul>
              {[
                "Local and privacy-focused artificial intelligence",
                "Downloadable, specialized intelligence",
                "Immersive 3D user interfaces",
                "Intelligent automation",
                "Remote robotic control and monitoring",
                "Seamless integration across digital and physical environments",
              ].map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </div>

        <div className={s.closing}>
          <p>More than an operating system, Cipher OS is being developed as the foundation for a new generation of intelligent technology.</p>
          <p className={s.closingBold}>The future of intelligence starts here.</p>
        </div>

        <WaitlistForm product="cipher-os" productName="Cipher OS" button="Join the Waitlist" />
        <p className={s.disclaimer}>Currently in development. Concept imagery represents the intended product vision. Features are subject to change.</p>
      </section>
    </div>
  );
}
