/* global React */
const { useState, useEffect, useRef } = React;

/* ---------- Crescent moon (circles only) ---------- */
function Moon({ stroke = "#0B0B0D", fill = "#fff", sw = 6 }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <mask id="pw-moon-mask">
          <rect width="100" height="100" fill="black" />
          <circle cx="50" cy="50" r="42" fill="white" />
          <circle cx="68" cy="42" r="34" fill="black" />
        </mask>
      </defs>
      <g mask="url(#pw-moon-mask)">
        <circle cx="50" cy="50" r="42" fill={fill} />
      </g>
      <path
        d="M50 8 A42 42 0 1 0 50 92 A34 34 0 1 1 50 8 Z"
        fill="none" stroke={stroke} strokeWidth={sw} strokeLinejoin="round"
      />
    </svg>
  );
}

/* ---------- Logo lockup ---------- */
function Logo({ size = 26, moonStroke = "#0B0B0D", color }) {
  return (
    <span className="logo" style={{ fontSize: size, color }}>
      <span className="pw">PW</span>
      <span className="moon"><Moon stroke={moonStroke} /></span>
      <span className="studio">studio</span>
    </span>
  );
}

/* ---------- Reveal-on-scroll wrapper ----------
   Shared queue + scroll/resize listeners + a short warm-up rAF loop.
   Avoids IntersectionObserver, which does not fire in sandboxed
   preview iframes, and survives anchor jumps / late layout shifts. */
const _revealQ = new Set();
function _reveal(el) {
  el.classList.add("in");
  // self-healing: if the entrance transition gets frozen (throttled/offscreen
  // compositor), snap to the final visible state so content is never stuck hidden.
  setTimeout(() => {
    if (parseFloat(getComputedStyle(el).opacity) < 0.99) {
      el.style.transition = "none";
      el.style.opacity = "1";
      el.style.transform = "none";
    }
  }, 1500);
}
function _revealCheck() {
  const vh = window.innerHeight || document.documentElement.clientHeight;
  _revealQ.forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.top < vh * 0.9 && r.bottom > 0) {
      _reveal(el);
      _revealQ.delete(el);
    }
  });
}
if (typeof window !== "undefined" && !window._revealInit) {
  window._revealInit = true;
  window.addEventListener("scroll", _revealCheck, { passive: true });
  window.addEventListener("resize", _revealCheck);
  // warm-up: re-check for ~2s to catch fonts/layout shifts & initial in-view
  let n = 0;
  const warm = () => { _revealCheck(); if (++n < 120) requestAnimationFrame(warm); };
  requestAnimationFrame(warm);
}
function Reveal({ children, d, as = "div", className = "", ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    _revealQ.add(el);
    _revealCheck();
    return () => _revealQ.delete(el);
  }, []);
  const Tag = as;
  return (
    <Tag ref={ref} className={`reveal ${className}`} data-d={d} {...rest}>
      {children}
    </Tag>
  );
}

/* ---------- Marquee ---------- */
function Marquee({ items, bg = "var(--magenta)", fg = "var(--ink)", size = "clamp(26px,4.4vw,64px)", dur = 28 }) {
  const row = (
    <div className="marquee__track" style={{ animationDuration: `${dur}s` }}>
      {[...items, ...items, ...items, ...items].map((t, i) => (
        <span key={i} style={{ fontSize: size }}>
          {t}
          <Moon stroke={fg === "var(--ink)" ? "#0B0B0D" : "#0B0B0D"} />
        </span>
      ))}
    </div>
  );
  return (
    <div className="marquee" style={{ background: bg, color: fg, ["--moon-size"]: "0.7em" }}>
      <style>{`.marquee span svg{width:.66em;height:.66em}`}</style>
      {row}
    </div>
  );
}

/* =====================================================
   HEADER
   ===================================================== */
function Header({ onBook }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40);
    h();
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);
  const links = [
    ["Services", "#services"],
    ["Le studio", "#studio"],
    ["Galerie", "#galerie"],
    ["Contact", "#contact"],
  ];
  return (
    <header className={`hdr ${scrolled ? "is-scrolled" : ""}`}>
      <div className="hdr__bar wrap">
        <a href="#top" className="hdr__logo" aria-label="PW studio — accueil">
          <Logo size={scrolled ? 22 : 24} color="#fff" moonStroke="#0B0B0D" />
        </a>
        <nav className="hdr__nav">
          {links.map(([l, h]) => (
            <a key={h} href={h} className="hdr__link"><span>{l}</span></a>
          ))}
        </nav>
        <div className="hdr__right">
          <button className="btn on-mag hdr__cta" onClick={onBook}>
            Réserver <span className="arrow">↗</span>
          </button>
          <button
            className={`burger ${open ? "open" : ""}`}
            onClick={() => setOpen(o => !o)}
            aria-label="Menu"
          >
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
      <div className={`hdr__sheet ${open ? "open" : ""}`}>
        {links.map(([l, h], i) => (
          <a key={h} href={h} className="hdr__sheet-link" style={{ transitionDelay: `${0.05 + i * 0.05}s` }} onClick={() => setOpen(false)}>
            <span className="mono">0{i + 1}</span>{l}
          </a>
        ))}
        <button className="btn hdr__sheet-cta" onClick={() => { setOpen(false); onBook(); }}>
          Réserver une session <span className="arrow">↗</span>
        </button>
        <div className="hdr__sheet-foot mono">Saint-Genis 01630 · Genève</div>
      </div>
    </header>
  );
}

/* =====================================================
   HERO
   ===================================================== */
function Hero({ onBook }) {
  const [load, setLoad] = useState(false);
  const heroRef = useRef(null);
  useEffect(() => {
    const t = setTimeout(() => setLoad(true), 80);
    // self-heal: if the entrance transition freezes (throttled/offscreen
    // compositor, share-link previews, exports, slow devices), snap the
    // title lines + top/bottom to their final visible state.
    const heal = setTimeout(() => {
      const el = heroRef.current;
      if (!el) return;
      el.querySelectorAll(".hero__title .i, .hero__top, .hero__bottom").forEach(n => {
        const cs = getComputedStyle(n);
        const t = cs.transform;
        const hidden = (t && t !== "none" && !/matrix\(1,\s*0,\s*0,\s*1,\s*0,\s*0\)/.test(t)) || parseFloat(cs.opacity) < 0.99;
        if (hidden) { n.style.transition = "none"; n.style.transform = "none"; n.style.opacity = "1"; }
      });
    }, 1400);
    return () => { clearTimeout(t); clearTimeout(heal); };
  }, []);
  return (
    <section ref={heroRef} className={`hero ${load ? "loaded" : ""}`} id="top">
      <div className="hero__moon" aria-hidden="true"><Moon stroke="#0B0B0D" /></div>
      <div className="hero__inner wrap">
        <div className="hero__top">
          <span className="mono hero__tag"><span className="dot-sq"></span>Studio d'enregistrement</span>
          <span className="mono hero__loc">Saint-Genis 01630 · Genève</span>
        </div>

        <h1 className="hero__title display">
          <span className="line"><span className="i">Ton</span></span>
          <span className="line"><span className="i">son.</span></span>
          <span className="line line--mega"><span className="i">PW</span></span>
        </h1>

        <div className="hero__bottom">
          <p className="hero__lede">
            Enregistrement, mix, master &amp; composition.
            Un studio pensé pour les artistes qui veulent un son fini, pro, et fidèle à leur identité.
          </p>
          <div className="hero__actions">
            <button className="btn btn-lg on-mag" onClick={onBook}>
              Réserver une session <span className="arrow">↗</span>
            </button>
            <a className="btn btn-lg ghost" href="#services">Voir les tarifs</a>
          </div>
        </div>
      </div>
      <button className="hero__scroll mono" onClick={() => document.querySelector("#services")?.scrollIntoView()}>
        Défiler <span>↓</span>
      </button>
    </section>
  );
}

/* =====================================================
   SERVICES + PRICING
   ===================================================== */
const SERVICES = [
  {
    n: "01", key: "rec", title: "Enregistrement",
    blurb: "Cabine traitée, chaîne de prise haut de gamme, accompagnement direct à la prise. Tu poses, on capture le meilleur.",
    price: "40€", unit: "/ heure",
    rows: [["Demi-journée · 4h", "140€"], ["Journée · 8h", "260€"], ["Heure sup.", "35€"]],
  },
  {
    n: "02", key: "mix", title: "Mix & Master",
    blurb: "Un mix qui respire et un master prêt pour le streaming et les plateformes. Révisions incluses jusqu'à validation.",
    price: "120€", unit: "/ titre (mix)",
    rows: [["Master seul", "60€"], ["Mix + Master", "160€"], ["Pack 5 titres", "700€"]],
  },
  {
    n: "03", key: "compo", title: "Composition",
    blurb: "Beatmaking et compo sur-mesure, du topline à l'instru complète. On construit le morceau autour de ton univers.",
    price: "50€", unit: "/ heure",
    rows: [["Beat exclusif", "dès 200€"], ["Pack 3 beats", "450€"], ["Topliner / session", "sur devis"]],
  },
];

function ServiceCard({ s, onBook }) {
  return (
    <Reveal as="article" className="svc" d={(+s.n)}>
      <div className="svc__head">
        <span className="mono svc__n">{s.n}</span>
        <span className="svc__moon" aria-hidden="true"><Moon stroke="#0B0B0D" /></span>
      </div>
      <h3 className="svc__title display">{s.title}</h3>
      <p className="svc__blurb">{s.blurb}</p>
      <div className="svc__price">
        <span className="svc__big display">{s.price}</span>
        <span className="mono">{s.unit}</span>
      </div>
      <ul className="svc__rows">
        {s.rows.map(([l, v]) => (
          <li key={l}><span>{l}</span><span className="svc__v">{v}</span></li>
        ))}
      </ul>
      <button className="btn on-mag svc__cta" onClick={() => onBook(s.key)}>
        Réserver {s.title} <span className="arrow">↗</span>
      </button>
    </Reveal>
  );
}

function Services({ onBook }) {
  return (
    <section className="services section" id="services">
      <div className="wrap">
        <Reveal className="sec-head">
          <span className="mono eyebrow"><span className="dot"></span>Services &amp; tarifs</span>
          <h2 className="sec-title display">Ce qu'on<br/>fait ici.</h2>
        </Reveal>
        <div className="svc__grid">
          {SERVICES.map(s => <ServiceCard key={s.key} s={s} onBook={onBook} />)}
        </div>
        <Reveal className="services__note mono" d="2">
          Tarifs TTC · paiement sur place ou par virement · première session ? –15% sur l'enregistrement
        </Reveal>
      </div>
    </section>
  );
}

/* =====================================================
   ABOUT / LE STUDIO
   ===================================================== */
function About() {
  const stats = [["+150", "sessions / an"], ["4", "services à la carte"], ["24h", "délai de réponse"]];
  return (
    <section className="studio section" id="studio">
      <div className="wrap studio__grid">
        <Reveal className="studio__media">
          <image-slot id="studio-main" style={{ width: "100%", height: "100%", minHeight: "420px" }}
            shape="rounded" radius="4" placeholder="Photo du studio"></image-slot>
          <span className="studio__badge mono">Saint-Genis · 01630</span>
        </Reveal>
        <div className="studio__text">
          <Reveal><span className="mono eyebrow"><span className="dot"></span>Le studio</span></Reveal>
          <Reveal as="h2" className="studio__title display" d="1">
            Un lieu fait<br/>pour le <span className="hl">son</span>.
          </Reveal>
          <Reveal as="p" className="studio__p" d="2">
            PW studio, c'est un espace traité acoustiquement, une chaîne d'enregistrement
            sérieuse et une oreille qui connaît le rap, la pop et l'urbain. Ici, on ne
            facture pas du matos — on livre des morceaux finis.
          </Reveal>
          <Reveal className="studio__stats" d="3">
            {stats.map(([n, l]) => (
              <div key={l} className="stat">
                <span className="stat__n display">{n}</span>
                <span className="stat__l mono">{l}</span>
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* =====================================================
   GALLERY
   ===================================================== */
function Gallery() {
  const slots = [
    { id: "g1", label: "Cabine", span: "tall" },
    { id: "g2", label: "Régie" },
    { id: "g3", label: "Matériel" },
    { id: "g4", label: "Ambiance", span: "wide" },
    { id: "g5", label: "Détail" },
  ];
  return (
    <section className="gallery section" id="galerie">
      <div className="wrap">
        <Reveal className="sec-head sec-head--row">
          <div>
            <span className="mono eyebrow"><span className="dot"></span>Galerie</span>
            <h2 className="sec-title display">Le décor.</h2>
          </div>
          <p className="gallery__hint mono">Glisse tes photos dans les cadres ↓</p>
        </Reveal>
        <div className="gallery__grid">
          {slots.map((s, i) => (
            <Reveal key={s.id} className={`gcell ${s.span || ""}`} d={(i % 4) + 1}>
              <image-slot id={s.id} style={{ width: "100%", height: "100%" }}
                shape="rounded" radius="4" placeholder={s.label}></image-slot>
              <span className="gcell__tag mono">{s.label}</span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =====================================================
   CONTACT + FOOTER
   ===================================================== */
function Contact({ onBook }) {
  return (
    <section className="contact section" id="contact">
      <div className="wrap">
        <Reveal className="contact__head">
          <span className="mono eyebrow"><span className="dot"></span>Contact</span>
          <h2 className="contact__title display">On enregistre<br/>quand ?</h2>
        </Reveal>
        <div className="contact__grid">
          <Reveal as="a" className="ccard" d="1"
            href="https://wa.me/33664471940" target="_blank" rel="noopener">
            <span className="mono ccard__k">WhatsApp</span>
            <span className="ccard__v display">+33 6 64 47 19 40</span>
            <span className="ccard__go">Écrire <span className="arrow">↗</span></span>
          </Reveal>
          <Reveal as="a" className="ccard" d="2"
            href="https://www.instagram.com/prodtmtm" target="_blank" rel="noopener">
            <span className="mono ccard__k">Instagram</span>
            <span className="ccard__v display">@prodtmtm</span>
            <span className="ccard__go">Suivre <span className="arrow">↗</span></span>
          </Reveal>
          <Reveal className="ccard ccard--mag" d="3">
            <span className="mono ccard__k">Localisation</span>
            <span className="ccard__v display">Saint-Genis 01630</span>
            <span className="ccard__sub">Genève · accès facile</span>
          </Reveal>
          <Reveal className="ccard" d="4">
            <span className="mono ccard__k">Horaires</span>
            <span className="ccard__v display">10h – 22h</span>
            <span className="ccard__sub">7j/7 sur réservation</span>
          </Reveal>
        </div>
        <Reveal className="contact__cta" d="2">
          <button className="btn btn-lg on-mag" onClick={onBook}>
            Réserver une session <span className="arrow">↗</span>
          </button>
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap ftr__top">
        <Logo size={40} color="#fff" moonStroke="#0B0B0D" />
        <div className="ftr__links">
          <a href="#services">Services</a>
          <a href="#studio">Le studio</a>
          <a href="#galerie">Galerie</a>
          <a href="#contact">Contact</a>
        </div>
      </div>
      <div className="wrap ftr__bottom mono">
        <span>© {new Date().getFullYear()} PW studio™</span>
        <span>Enregistrement · Mix · Master · Compo</span>
        <span>Saint-Genis 01630 · Genève</span>
      </div>
    </footer>
  );
}

Object.assign(window, {
  Moon, Logo, Reveal, Marquee, Header, Hero, Services, About, Gallery, Contact, Footer, SERVICES,
});
