// © 2026 Cipher CTS. All Rights Reserved.
import Head from "next/head";
import { spaceGrotesk } from "../lib/fonts/spaceGrotesk";
import SiteNav from "./SiteNav";
import ProductIcon from "./ProductIcon";
import WaitlistForm from "./EcosystemWaitlist";
import { CONTACT, SITE, products, productHref } from "../lib/products";
import p from "../styles/Product.module.css";
import s from "../styles/Ecosystem.module.css";
import d from "../styles/FutureProduct.module.css";

export default function FutureProductPage({ slug, name, title, status, tagline, image, description, featureTitle, features, vision, closing, button, disclaimer }) {
  const url = `${SITE}/${slug}`;
  const pageTitle = `${name} | Cipher CTS`;
  const desc = description[0];
  const mailto = `mailto:${CONTACT}?subject=${encodeURIComponent(`${name}: question for Cipher CTS`)}`;
  const sister = slug === "cipher-bot"
    ? { href: "/cipher-os", name: "Cipher OS" }
    : { href: "/cipher-bot", name: "Cipher Bot" };

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={desc} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="canonical" href={url} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Cipher CTS" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={desc} />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={`${SITE}${image.src}`} />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>

      <div className={`${p.page} ${d.page} ${spaceGrotesk.className}`}>
        <a className={p.skip} href="#main">Skip to the content</a>
        <SiteNav current={`/${slug}`} logoSize={40} />

        <main id="main" className={`${p.main} ${s.root} ${d.main}`} tabIndex={-1}>
          <nav aria-label="Breadcrumb" className={`${p.crumbs} ${d.crumbs}`}>
            <a href="/#ecosystem">← All products</a>
            <a href="/">Home</a>
          </nav>

          <section className={`${p.hero} ${d.hero}`} aria-labelledby="product-title">
            <div className={d.heroHead}>
              <p className={s.badge} data-testid="status-badge">
                <span aria-hidden="true" className={s.dot} />
                <span className={p.srOnly}>Status: </span>{status}
              </p>
              <h1 id="product-title" data-testid="product-title">{title}</h1>
              <p className={d.tagline}>{tagline}</p>
            </div>
            <figure className={s.art}>
              <img src={image.src} alt={image.alt} width={image.width} height={image.height} decoding="async" />
            </figure>
            <div className={`${p.ctas} ${d.ctas}`}>
              <a className={`${p.btn} ${p.btnPrimary}`} href="#waitlist">{button}</a>
              <a className={`${p.btn} ${p.btnGhost}`} href={mailto}>Contact Cipher CTS</a>
            </div>
          </section>

          <section className={`${p.note} ${d.card}`} aria-label={`About ${name}`}>
            {description.map((text) => <p key={text} className={`${p.body} ${d.body}`}>{text}</p>)}
          </section>

          <section className={`${p.note} ${d.card}`} aria-labelledby="features-h">
            <h2 id="features-h">{featureTitle}</h2>
            <div className={s.features}>
              <ul>
                {features.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </section>

          <section className={`${p.note} ${d.card} ${d.closing}`}>
            <p className={`${p.body} ${d.body}`}>{vision}</p>
            <p className={d.closingBold}>{closing}</p>
          </section>

          <div id="waitlist" className={d.waitlist}>
            <WaitlistForm product={slug} productName={name} button={button} />
            <p className={s.disclaimer}>{disclaimer}</p>
          </div>

          <section className={p.block} aria-labelledby="more-h">
            <h2 id="more-h">Other Cipher CTS products</h2>
            <ul className={`${p.others} ${d.others}`}>
              <li>
                <a href={sister.href} className={`${p.otherLink} ${d.plainLink}`}>
                  <span>Explore {sister.name}&nbsp;→</span>
                </a>
              </li>
              {products.map((o) => (
                <li key={o.slug}>
                  <a href={productHref(o)} className={p.otherLink}>
                    <ProductIcon slug={o.slug} size={48} />
                    <span>{o.name}</span>
                  </a>
                </li>
              ))}
              <li><a href="/" className={`${p.otherLink} ${d.plainLink}`}><span>← Back to home</span></a></li>
            </ul>
          </section>
        </main>

        <footer className={p.footer}>
          <p data-testid="footer-copyright">© 2026 Cipher CTS LLC. All Rights Reserved.</p>
          <p>Local-first. Zero data extraction.</p>
          <p><a href={`mailto:${CONTACT}`}>{CONTACT}</a></p>
        </footer>
      </div>
    </>
  );
}
