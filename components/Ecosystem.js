import h from "../styles/Home.module.css";
import s from "../styles/Ecosystem.module.css";

const teasers = [
  {
    slug: "cipher-bot",
    name: "Cipher Bot",
    status: "IN DEVELOPMENT",
    tagline: "Intelligence Given Form.",
    summary: "Cipher Bot is a next-generation autonomous robotic platform being developed to bring artificial intelligence into the physical world.",
    src: "/cipher-bot-robot.webp",
    alt: "Cipher Bot concept: a standing humanoid robot, the sequence showing it folding down, and the folded disc",
    width: 1672,
    height: 941,
  },
  {
    slug: "cipher-os",
    name: "Cipher OS",
    status: "COMING SOON",
    tagline: "One Intelligence. Endless Possibilities.",
    summary: "Cipher OS is a next-generation intelligent operating environment designed to redefine how humans interact with artificial intelligence and technology.",
    src: "/cipher-os-concept.webp?v=dashboard-c3",
    alt: "Cipher OS concept dashboard with the armored Cipher logo, a floating modular cube, a navigation menu, Cipher Bot controls, system status, and the Intelligence Market",
    width: 1672,
    height: 941,
  },
];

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

      <div className={s.teasers}>
        {teasers.map((t) => (
          <a key={t.slug} id={t.slug} href={`/${t.slug}`} data-testid={`card-${t.slug}`} className={`${h.card} ${h.glass} ${h.cardLink} ${s.teaser}`}>
            <span className={`${h.tag} ${h.tagLive} ${s.teaserTag}`}>{t.status}</span>
            <h3>{t.name.toUpperCase()}</h3>
            <img className={s.teaserImage} src={t.src} alt={t.alt} width={t.width} height={t.height} loading="lazy" decoding="async" />
            <p className={s.teaserTagline}>{t.tagline}</p>
            <p className={s.teaserSummary}>{t.summary}</p>
            <span className={`${h.more} ${s.teaserMore}`}>Explore {t.name}&nbsp;→</span>
          </a>
        ))}
      </div>
    </div>
  );
}
