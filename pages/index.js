import Head from "next/head";
import { useState } from "react";
import { spaceGrotesk } from "../lib/fonts/spaceGrotesk";
import Logo from "../components/Logo";
import ProductIcon from "../components/ProductIcon";
import { products, productHref } from "../lib/products";
import s from "../styles/Home.module.css";

const font = spaceGrotesk;

import { CONTACT, SITE } from "../lib/products";

const pillars = [
  { icon: "🔒", title: "Complete Data Sovereignty", text: "We reject the surveillance data-pipeline. Our systems run with zero cloud retention, logging, or dataset harvesting." },
  { icon: "⚡", title: "Built to run close to the work", text: "HLC is local-first industrial edge intelligence. The work stays on your hardware, without a bloated cloud cluster in the middle." },
  { icon: "📦", title: "Zero-Friction Deployment", text: "Practical business utility delivered without invasive hardware retrofits or months of complex onboarding cycles." },
];

const systems = [
  { title: "HLC", text: "Local-first industrial edge intelligence. Estimate remaining useful life on the kind of engine data it was trained on, then try the live dashboard." },
  { title: "Cipher Dispatch", text: "After-hours call triage and dispatch for trades shops. Launching mid-January. The public demo is a text simulation, not a live phone line." },
  { title: "Cipher OS", text: "Next-generation systems work in development. Cipher OS is not released yet." },
  { title: "Robotics", text: "Next-generation robotics work in development. No robotics product is for sale today." },
];

const links = [["Products", "#products"], ["HLC", "/hlc"], ["Dispatch", "/cipher-dispatch"], ["Systems", "#systems"], ["Privacy", "#privacy"], ["About", "#about"]];

export default function Home() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent("Cipher CTS launch updates");
    const body = encodeURIComponent(`Please add me to the Cipher CTS launch list for HLC and Cipher Dispatch.\n\nEmail: ${email}`);
    window.location.href = `mailto:${CONTACT}?subject=${subject}&body=${body}`;
  };

  const title = "Cipher CTS | Engineering and Intelligent Systems";
  const desc = "Cipher CTS builds local-first industrial edge intelligence and after-hours trades dispatch. HLC is ready to try. Cipher Dispatch launches mid-January. Zero data extraction.";

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={desc} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="canonical" href={SITE} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Cipher CTS" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={desc} />
        <meta property="og:url" content={SITE} />
        <meta property="og:image" content={`${SITE}/og-image.png`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={desc} />
        <meta name="twitter:image" content={`${SITE}/og-image.png`} />
      </Head>

      <div className={`${s.page} ${font.className}`}>
        <div className={s.bg} aria-hidden="true"><span className={s.orbA} /><span className={s.orbB} /><span className={s.orbC} /><span className={s.orbD} /></div>

        <header className={s.navWrap}>
          <nav className={`${s.nav} ${s.glass}`} aria-label="Main">
            <a href="#top" className={s.brand} aria-label="Cipher CTS home"><Logo size={34} /></a>
            <div className={`${s.links} ${open ? s.linksOpen : ""}`}>
              {links.map(([l, h]) => <a key={l} href={h} onClick={() => setOpen(false)}>{l}</a>)}
              <a href="#early-access" className={`${s.btn} ${s.btnPrimary} ${s.navCta}`} onClick={() => setOpen(false)}>Get Early Access</a>
            </div>
            <button className={s.burger} aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>
              <span /><span /><span />
            </button>
          </nav>
        </header>

        <main id="top">
          <section className={`${s.section} ${s.hero}`}>
            <div className={s.heroText}>
              <span className={`${s.pill} ${s.glass}`}><span className={s.dot} /> Engineering and intelligent systems</span>
              <h1>Industrial systems.<br /><span className="grad-text">Zero Data Extraction.</span></h1>
              <p className={s.lead}>Cipher CTS builds local-first edge intelligence and after-hours trades dispatch. HLC is ready to try. Cipher Dispatch launches mid-January. Cipher OS and robotics are next.</p>
              <div className={s.ctas}>
                <a href="#products" className={`${s.btn} ${s.btnPrimary}`}>See launch products</a>
                <a href="#privacy" className={`${s.btn} ${s.btnGlass}`}>Our Privacy Promise</a>
              </div>
            </div>
            <div className={s.heroArtWrap}>
              <figure className={`${s.heroArt} ${s.glass}`}>
                <picture>
                  <source srcSet="/hero-hex-core.webp" type="image/webp" />
                  <img
                    src="/hero-hex-core.jpg"
                    alt="Cipher CTS Hex Circuit core with glowing circuit traces connecting to industrial gears and robotics hardware"
                    width={1280}
                    height={720}
                  />
                </picture>
              </figure>
            </div>
          </section>

          <section id="products" className={s.section}>
            <div className={s.head}><span className={s.kicker}>Launch products</span><h2>HLC first. Cipher Dispatch next.</h2></div>
            <div className={s.gridLaunch}>
              {products.map((p) => {
                const inner = (
                  <>
                    <div className={s.cardTop}><span className={s.icon}><ProductIcon slug={p.slug} size={96} /></span><span className={`${s.tag} ${p.live ? s.tagLive : ""}`}>{p.cardTag}</span></div>
                    <h3>{p.name}</h3>
                    <p>{p.cardDesc}</p>
                    <span className={s.more}>{p.cardCta || `Learn more about ${p.name} →`}</span>
                  </>
                );
                return <a key={p.slug} href={productHref(p)} data-testid={`card-${p.slug}`} className={`${s.card} ${s.glass} ${s.cardLink} ${p.wide ? s.cardFeatured : ""}`}>{inner}</a>;
              })}
            </div>
          </section>

          <section id="systems" className={s.section}>
            <div className={s.head}><span className={s.kicker}>Systems</span><h2>Edge intelligence, dispatch, and what comes next</h2></div>
            <p className={s.sectionLead}>Cipher CTS is an engineering and intelligent-systems company. We launch HLC and Cipher Dispatch, and we are building Cipher OS and robotics.</p>
            <div className={s.grid2}>
              {systems.map((item) => (
                <div key={item.title} className={`${s.card} ${s.glass}`}><h3>{item.title}</h3><p>{item.text}</p></div>
              ))}
            </div>
          </section>

          <section id="privacy" className={s.section}>
            <div className={s.head}><span className={s.kicker}>Our Privacy Promise</span><h2>Why Cipher CTS</h2></div>
            <div className={s.grid3}>
              {pillars.map((p) => (
                <div key={p.title} className={`${s.card} ${s.glass}`}><span className={s.pillarIcon} aria-hidden="true">{p.icon}</span><h3>{p.title}</h3><p>{p.text}</p></div>
              ))}
            </div>
          </section>

          <section id="about" className={`${s.section} ${s.about}`}>
            <span className={s.kicker}>About</span>
            <h2>An engineering and intelligent-systems company</h2>
            <p>Cipher CTS LLC builds systems that keep your data yours. We are launching HLC for local-first industrial edge intelligence and Cipher Dispatch for after-hours trades call triage and dispatch. Next, we are building Cipher OS and robotics.</p>
          </section>

          <section id="early-access" className={s.section}>
            <div className={`${s.signup} ${s.glass}`}>
              <h2>Get launch updates</h2>
              <p>Ask to hear about HLC and Cipher Dispatch. HLC is ready to try today. Cipher Dispatch launches mid-January.</p>
              <form className={s.form} onSubmit={submit}>
                <label htmlFor="ea-email" className={s.sr}>Email address</label>
                <input id="ea-email" type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                <button type="submit" className={`${s.btn} ${s.btnPrimary}`}>Request updates</button>
              </form>
              <small>Opens your email app to send a request to {CONTACT}.</small>
            </div>
          </section>
        </main>

        <footer className={`${s.footer} ${s.glass}`}>
          <Logo size={28} />
          <nav className={s.footerLinks} aria-label="Footer">
            <a href="/hlc">HLC</a>
            <a href="/cipher-dispatch">Cipher Dispatch</a>
            <a href="#privacy">Privacy</a>
            <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
          </nav>
          <span>© 2026 Cipher CTS LLC · Local-first · Zero data extraction</span>
        </footer>
      </div>
    </>
  );
}
