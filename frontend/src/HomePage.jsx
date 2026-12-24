// Page d'accueil — refonte « éditoriale » : photos plein cadre, grande typographie,
// très peu d'icônes (uniquement fonctionnelles). Aucun appel API : contenu statique.
import { useState, useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowRight, Menu, X } from 'lucide-react';
import useIsMobile from './useIsMobile';

// ─── Tokens ──────────────────────────────────────────────────────────────────
const C = {
  primary: '#0B3FBF',   // cobalt (logo)
  deep: '#061A4D',      // marine profond
  azure: '#2E8BFF',     // accent vif (logo)
  bg: '#F5F8FF',
  surface: '#FFFFFF',
  tint: '#E3EDFF',
  text: '#0A1B44',
  muted: '#3F4F75',
  light: '#65739A',
  line: '#D5E1F8',
};
const DISPLAY = '"Bricolage Grotesque Variable", "Bricolage Grotesque", sans-serif';
const SANS = '"Figtree Variable", "Figtree", sans-serif';
const WRAP = { maxWidth: '1280px', margin: '0 auto', padding: '0 5%' };

// ─── Briques ─────────────────────────────────────────────────────────────────
const Btn = ({ children, variant = 'solid', onClick, style }) => {
  const styles = {
    solid: { background: C.primary, color: '#fff', border: '1px solid transparent' },
    light: { background: '#fff', color: C.deep, border: '1px solid transparent' },
    ghost: { background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.55)' },
    outline: { background: 'transparent', color: C.primary, border: `1px solid ${C.primary}` },
  }[variant];
  return (
    <motion.button whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }} onClick={onClick}
      style={{
        padding: '0.95rem 1.7rem', fontSize: '1rem', fontWeight: 600, borderRadius: '999px',
        cursor: 'pointer', fontFamily: SANS, display: 'inline-flex', alignItems: 'center', gap: '10px',
        ...styles, ...style,
      }}>
      {children}
    </motion.button>
  );
};

const Reveal = ({ children, delay = 0, style }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 18 }} animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }} style={style}>
      {children}
    </motion.div>
  );
};

const H2 = ({ children, color = C.text, style }) => (
  <h2 style={{
    fontFamily: DISPLAY, fontWeight: 700, fontSize: 'clamp(2rem, 4.2vw, 3.4rem)',
    lineHeight: 1.08, letterSpacing: '-0.02em', color, margin: 0, ...style,
  }}>{children}</h2>
);

// ─── Navbar ──────────────────────────────────────────────────────────────────
const Navbar = ({ onConnexion, onInscription, onTuteurs, onMatieres, onBlog, currentUser, onDashboard }) => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    fn();
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  const solid = scrolled || open;
  const links = [
    { label: 'Tuteurs', action: onTuteurs },
    { label: 'Matières', action: onMatieres },
    { label: 'Blog', action: onBlog },
  ];
  const go = (a) => { setOpen(false); a(); };
  const ink = solid ? C.text : '#fff';

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, fontFamily: SANS,
      background: solid ? 'rgba(245,248,255,0.92)' : 'transparent',
      backdropFilter: solid ? 'blur(14px)' : 'none',
      borderBottom: solid ? `1px solid ${C.line}` : '1px solid transparent',
      transition: 'background .3s, border-color .3s',
    }}>
      <div style={{ ...WRAP, display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: isMobile ? '64px' : '76px' }}>
        <img src={solid ? '/logo.png' : '/logo-white.png'} alt="e-Tutorat" style={{ height: isMobile ? '44px' : '54px', width: 'auto' }} />

        {!isMobile && (
          <div style={{ display: 'flex', gap: '36px' }}>
            {links.map(({ label, action }) => (
              <button key={label} onClick={action}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: SANS, fontSize: '1rem', fontWeight: 500, color: ink, opacity: 0.92 }}>
                {label}
              </button>
            ))}
          </div>
        )}

        {isMobile ? (
          <button onClick={() => setOpen(o => !o)} aria-label="Menu"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: ink, display: 'flex', padding: 6 }}>
            {open ? <X size={26} /> : <Menu size={26} />}
          </button>
        ) : (
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            {currentUser ? (
              <Btn variant={solid ? 'solid' : 'light'} onClick={onDashboard} style={{ padding: '0.65rem 1.3rem', fontSize: '0.95rem' }}>Mon espace</Btn>
            ) : (
              <>
                <button onClick={onConnexion}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: SANS, fontSize: '0.95rem', fontWeight: 600, color: ink, padding: '0.65rem 1rem' }}>
                  Connexion
                </button>
                <Btn variant={solid ? 'solid' : 'light'} onClick={onInscription} style={{ padding: '0.65rem 1.3rem', fontSize: '0.95rem' }}>S'inscrire</Btn>
              </>
            )}
          </div>
        )}
      </div>

      {isMobile && open && (
        <div style={{ borderTop: `1px solid ${C.line}`, padding: '12px 5% 24px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {links.map(({ label, action }) => (
            <button key={label} onClick={() => go(action)}
              style={{ textAlign: 'left', background: 'none', border: 'none', padding: '14px 4px', fontSize: '1.15rem', fontWeight: 600, color: C.text, cursor: 'pointer', fontFamily: SANS }}>
              {label}
            </button>
          ))}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
            {currentUser ? (
              <Btn onClick={() => go(onDashboard)} style={{ justifyContent: 'center' }}>Mon espace</Btn>
            ) : (
              <>
                <Btn variant="outline" onClick={() => go(onConnexion)} style={{ justifyContent: 'center' }}>Connexion</Btn>
                <Btn onClick={() => go(onInscription)} style={{ justifyContent: 'center' }}>S'inscrire</Btn>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

// ─── Hero : photo plein cadre ────────────────────────────────────────────────
const Hero = ({ onInscription, onTuteurs }) => {
  const isMobile = useIsMobile();
  return (
    <section style={{ position: 'relative', minHeight: isMobile ? '92vh' : '100vh', display: 'flex', alignItems: 'flex-end', overflow: 'hidden', background: C.deep, fontFamily: SANS }}>
      <img src="/img/eleves-cour.webp" alt="Élèves en uniforme révisant ensemble dans la cour de leur école"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 30%' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(6,26,77,0.92) 0%, rgba(6,26,77,0.7) 42%, rgba(6,26,77,0.15) 100%)' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(0deg, rgba(6,26,77,0.7) 0%, transparent 40%)' }} />

      <div style={{ ...WRAP, position: 'relative', width: '100%', paddingTop: isMobile ? 120 : 150, paddingBottom: isMobile ? 56 : 96 }}>
        <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} style={{ maxWidth: 760 }}>
          <h1 style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 'clamp(2.7rem, 7.2vw, 5.6rem)', lineHeight: 1.02, letterSpacing: '-0.03em', color: '#fff', margin: 0 }}>
            Réussir à l'école, avec quelqu'un à ses côtés.
          </h1>
          <p style={{ marginTop: 26, fontSize: isMobile ? '1.08rem' : '1.3rem', lineHeight: 1.6, color: 'rgba(255,255,255,0.86)', maxWidth: 560 }}>
            e-Tutorat met en relation les familles sénégalaises avec des tuteurs vérifiés, du CI à la Terminale, en ligne ou près de chez vous.
          </p>
          <div style={{ marginTop: 36, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Btn variant="light" onClick={onTuteurs}>Trouver un tuteur</Btn>
            <Btn variant="ghost" onClick={onInscription}>Devenir tuteur</Btn>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

// ─── Chiffres ────────────────────────────────────────────────────────────────
const Facts = () => {
  const isMobile = useIsMobile();
  const facts = [
    ['100 %', 'des tuteurs vérifiés avant publication'],
    ['CI → Bac', 'tous les niveaux, du primaire au lycée'],
    ['20+', 'matières, des maths à la musique'],
  ];
  return (
    <section style={{ background: C.surface, borderBottom: `1px solid ${C.line}`, fontFamily: SANS }}>
      <div style={{ ...WRAP, display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)' }}>
        {facts.map(([big, small], i) => (
          <div key={big} style={{
            padding: isMobile ? '24px 0' : '40px 32px 40px ' + (i === 0 ? '0' : '32px'),
            borderLeft: !isMobile && i > 0 ? `1px solid ${C.line}` : 'none',
            borderTop: isMobile && i > 0 ? `1px solid ${C.line}` : 'none',
          }}>
            <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 'clamp(1.9rem, 3vw, 2.6rem)', letterSpacing: '-0.02em', color: C.primary }}>{big}</div>
            <div style={{ marginTop: 4, color: C.muted, fontSize: '1rem' }}>{small}</div>
          </div>
        ))}
      </div>
    </section>
  );
};

// ─── Comment ça marche : photo + étapes (séquence réelle) ────────────────────
const HowItWorks = ({ onInscription }) => {
  const isMobile = useIsMobile();
  const steps = [
    ['Créez votre profil', "Inscrivez-vous gratuitement en deux minutes : niveau de l'élève, matières, disponibilités."],
    ['Choisissez votre tuteur', 'Parcourez les profils vérifiés, lisez les avis et contactez celui qui convient.'],
    ['Commencez les séances', 'En ligne ou en présentiel, à votre rythme, avec un suivi des progrès.'],
  ];
  return (
    <section style={{ background: C.bg, padding: isMobile ? '72px 0' : '120px 0', fontFamily: SANS }}>
      <div style={{ ...WRAP, display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: isMobile ? 40 : 96, alignItems: 'center' }}>
        <Reveal>
          <div style={{ position: 'relative' }}>
            <img src="/img/tuteur-devoirs.webp" alt="Un tuteur aide deux enfants à faire leurs devoirs"
              style={{ width: '100%', aspectRatio: isMobile ? '4/3' : '5/6', objectFit: 'cover', borderRadius: 24 }} />
          </div>
        </Reveal>
        <div>
          <Reveal><H2>Trois étapes pour démarrer.</H2></Reveal>
          <div style={{ marginTop: 40 }}>
            {steps.map(([t, d], i) => (
              <Reveal key={t} delay={i * 0.08}>
                <div style={{ display: 'grid', gridTemplateColumns: '56px 1fr', padding: '26px 0', borderTop: `1px solid ${C.line}` }}>
                  <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: '1.5rem', color: C.azure }}>{i + 1}</div>
                  <div>
                    <h3 style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: '1.35rem', margin: 0, color: C.text }}>{t}</h3>
                    <p style={{ margin: '8px 0 0', color: C.muted, lineHeight: 1.6, fontSize: '1.05rem' }}>{d}</p>
                  </div>
                </div>
              </Reveal>
            ))}
            <div style={{ borderTop: `1px solid ${C.line}`, paddingTop: 28 }}>
              <Btn onClick={onInscription}>Créer mon compte <ArrowRight size={18} /></Btn>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// ─── Matières : cartes photo ─────────────────────────────────────────────────
const SUBJECTS = [
  ['Mathématiques', 'm-maths'], ['Physique-Chimie', 'm-physique'], ['Français', 'm-francais'],
  ['Anglais', 'm-anglais'], ['SVT', 'm-svt'], ['Histoire-Géo', 'm-histoire-geo'],
  ['Informatique', 'm-informatique'], ['Arabe', 'm-arabe'], ['Philosophie', 'm-philosophie'],
  ['Économie', 'm-economie'], ['Espagnol', 'm-espagnol'], ['Musique', 'm-musique'],
];

const Subjects = ({ onMatieres }) => {
  const isMobile = useIsMobile();
  return (
    <section style={{ background: C.surface, padding: isMobile ? '72px 0' : '120px 0', fontFamily: SANS }}>
      <div style={WRAP}>
        <Reveal style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24, flexWrap: 'wrap', marginBottom: isMobile ? 32 : 56 }}>
          <H2 style={{ maxWidth: 640 }}>Toutes les matières, tous les niveaux.</H2>
          <Btn variant="outline" onClick={onMatieres}>Voir toutes les matières <ArrowRight size={18} /></Btn>
        </Reveal>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)', gap: isMobile ? 12 : 20 }}>
          {SUBJECTS.map(([label, img], i) => (
            <Reveal key={label} delay={(i % 4) * 0.05}>
              <motion.button whileHover={{ y: -4 }} onClick={onMatieres}
                style={{ position: 'relative', display: 'block', width: '100%', padding: 0, border: 'none', cursor: 'pointer', borderRadius: 18, overflow: 'hidden', aspectRatio: '4/5', background: C.deep }}>
                <img src={`/img/${img}.webp`} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(0deg, rgba(6,26,77,0.88) 0%, rgba(6,26,77,0.05) 55%)' }} />
                <span style={{ position: 'absolute', left: 16, right: 16, bottom: 14, textAlign: 'left', color: '#fff', fontFamily: DISPLAY, fontWeight: 700, fontSize: isMobile ? '1.05rem' : '1.3rem', letterSpacing: '-0.01em' }}>{label}</span>
              </motion.button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

// ─── Deux publics : parents / tuteurs ────────────────────────────────────────
const Audiences = ({ onTuteurs, onInscription }) => {
  const isMobile = useIsMobile();
  const cards = [
    { img: 'etudiante-bleu', alt: 'Une étudiante souriante lit un carnet', title: 'Vous cherchez un tuteur', text: "Comparez les profils, les matières et les tarifs. Contactez directement le tuteur qui convient à votre enfant.", cta: 'Trouver un tuteur', action: onTuteurs },
    { img: 'tutrice-enfant', alt: 'Une tutrice accompagne une enfant dans ses exercices', title: 'Vous voulez enseigner', text: "Partagez vos connaissances, fixez vos horaires et vos tarifs, et trouvez des élèves près de chez vous ou en ligne.", cta: 'Devenir tuteur', action: onInscription },
  ];
  return (
    <section style={{ background: C.bg, padding: isMobile ? '72px 0' : '120px 0', fontFamily: SANS }}>
      <div style={{ ...WRAP, display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: isMobile ? 16 : 24 }}>
        {cards.map((c, i) => (
          <Reveal key={c.title} delay={i * 0.08}>
            <div style={{ position: 'relative', borderRadius: 28, overflow: 'hidden', minHeight: isMobile ? 440 : 560, display: 'flex', alignItems: 'flex-end', background: C.deep }}>
              <img src={`/img/${c.img}.webp`} alt={c.alt} loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(0deg, rgba(6,26,77,0.95) 0%, rgba(6,26,77,0.55) 45%, rgba(6,26,77,0) 75%)' }} />
              <div style={{ position: 'relative', padding: isMobile ? 26 : 40 }}>
                <h3 style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 'clamp(1.7rem, 3vw, 2.3rem)', color: '#fff', margin: 0, letterSpacing: '-0.02em' }}>{c.title}</h3>
                <p style={{ color: 'rgba(255,255,255,0.85)', lineHeight: 1.6, margin: '12px 0 24px', maxWidth: 440, fontSize: '1.05rem' }}>{c.text}</p>
                <Btn variant="light" onClick={c.action}>{c.cta} <ArrowRight size={18} /></Btn>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
};

// ─── Bandeau final ───────────────────────────────────────────────────────────
const CtaBanner = ({ onInscription, onTuteurs }) => {
  const isMobile = useIsMobile();
  return (
    <section style={{ position: 'relative', overflow: 'hidden', background: C.deep, padding: isMobile ? '88px 0' : '140px 0', fontFamily: SANS }}>
      <img src="/img/eleves-joie.webp" alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 30%' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(6,26,77,0.78)' }} />
      <Reveal style={{ ...WRAP, position: 'relative', textAlign: 'center' }}>
        <H2 color="#fff" style={{ maxWidth: 820, margin: '0 auto', fontSize: 'clamp(2.2rem, 5vw, 4rem)' }}>
          Donnez à votre enfant l'appui qu'il mérite.
        </H2>
        <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '1.2rem', lineHeight: 1.6, maxWidth: 560, margin: '22px auto 36px' }}>
          L'inscription est gratuite et sans engagement.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Btn variant="light" onClick={onInscription}>Créer un compte</Btn>
          <Btn variant="ghost" onClick={onTuteurs}>Parcourir les tuteurs</Btn>
        </div>
      </Reveal>
    </section>
  );
};

// ─── Footer ──────────────────────────────────────────────────────────────────
const Footer = ({ onLegal, onTuteurs, onInscription, onBlog, onMatieres }) => {
  const isMobile = useIsMobile();
  const [newsletter, setNewsletter] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleNewsletter = () => {
    if (newsletter.includes('@')) {
      setSubscribed(true);
      setNewsletter('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  const nav = [
    ['Trouver un tuteur', onTuteurs], ['Devenir tuteur', onInscription], ['Matières', onMatieres], ['Blog', onBlog],
    ['Nous contacter', () => { window.location.href = 'mailto:etutorat2026@gmail.com'; }],
  ];
  const dim = 'rgba(245,248,255,0.68)';
  const colTitle = { fontFamily: DISPLAY, fontWeight: 700, fontSize: '1.05rem', color: '#fff', marginBottom: 18 };
  const linkBtn = { display: 'block', background: 'none', border: 'none', padding: 0, marginBottom: 12, cursor: 'pointer', color: dim, fontFamily: SANS, fontSize: '1rem', textAlign: 'left' };

  return (
    <footer style={{ background: C.deep, color: dim, fontFamily: SANS }}>
      <div style={{ ...WRAP, padding: isMobile ? '56px 5% 32px' : '88px 5% 48px', display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1.6fr 1fr 1fr 1.3fr', gap: isMobile ? 36 : 56 }}>
        <div>
          <img src="/logo-white.png" alt="e-Tutorat" style={{ height: 64, width: 'auto', marginBottom: 20 }} />
          <p style={{ lineHeight: 1.7, maxWidth: 320, margin: 0 }}>
            La plateforme de tutorat qui rapproche élèves et tuteurs au Sénégal, du CI à la Terminale.
          </p>
        </div>

        <div>
          <div style={colTitle}>Explorer</div>
          {nav.map(([label, action]) => (
            <button key={label} onClick={action} style={linkBtn}
              onMouseEnter={e => (e.currentTarget.style.color = '#fff')} onMouseLeave={e => (e.currentTarget.style.color = dim)}>{label}</button>
          ))}
        </div>

        <div>
          <div style={colTitle}>Matières</div>
          {['Mathématiques', 'Physique-Chimie', 'Français', 'Anglais', 'SVT'].map(s => (
            <button key={s} onClick={onMatieres} style={linkBtn}
              onMouseEnter={e => (e.currentTarget.style.color = '#fff')} onMouseLeave={e => (e.currentTarget.style.color = dim)}>{s}</button>
          ))}
        </div>

        <div>
          <div style={colTitle}>Contact</div>
          <a href="mailto:etutorat2026@gmail.com" style={{ ...linkBtn, textDecoration: 'none' }}>etutorat2026@gmail.com</a>
          <a href="tel:+221783476174" style={{ ...linkBtn, textDecoration: 'none' }}>+221 78 347 61 74</a>
          <a href="https://wa.me/221783476174" target="_blank" rel="noopener noreferrer" style={{ ...linkBtn, textDecoration: 'none' }}>WhatsApp</a>
          <div style={{ marginBottom: 22 }}>Dakar, Sénégal</div>

          {subscribed ? (
            <div style={{ color: '#7BD8A4', fontWeight: 600 }}>Merci, vous êtes inscrit(e).</div>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <input value={newsletter} onChange={e => setNewsletter(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleNewsletter()} placeholder="Votre e-mail" aria-label="Votre e-mail"
                style={{ flex: 1, minWidth: 0, padding: '11px 16px', borderRadius: 999, border: '1px solid rgba(245,248,255,0.2)', background: 'rgba(245,248,255,0.06)', color: '#fff', fontSize: '0.95rem', outline: 'none', fontFamily: SANS }} />
              <button onClick={handleNewsletter}
                style={{ padding: '11px 18px', borderRadius: 999, border: 'none', background: '#fff', color: C.deep, cursor: 'pointer', fontWeight: 700, fontFamily: SANS }}>
                OK
              </button>
            </div>
          )}
        </div>
      </div>

      <div style={{ ...WRAP, borderTop: '1px solid rgba(245,248,255,0.1)', padding: '22px 5%', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, fontSize: '0.92rem' }}>
        <span>© 2026 e-Tutorat Sénégal. Tous droits réservés.</span>
        <div style={{ display: 'flex', gap: 24 }}>
          <button onClick={() => onLegal?.('privacy')} style={{ ...linkBtn, margin: 0, fontSize: '0.92rem' }}>Confidentialité</button>
          <button onClick={() => onLegal?.('cgu')} style={{ ...linkBtn, margin: 0, fontSize: '0.92rem' }}>CGU</button>
        </div>
      </div>
    </footer>
  );
};

// ─── Page ────────────────────────────────────────────────────────────────────
export default function HomePage({ onInscription, onConnexion, onTuteurs, onMatieres, onBlog, currentUser, onDashboard, onLegal }) {
  return (
    <>
      <Navbar onConnexion={onConnexion} onInscription={onInscription} onTuteurs={onTuteurs} onMatieres={onMatieres} onBlog={onBlog} currentUser={currentUser} onDashboard={onDashboard} />
      <Hero onInscription={onInscription} onTuteurs={onTuteurs} />
      <Facts />
      <HowItWorks onInscription={onInscription} />
      <Subjects onMatieres={onMatieres} />
      <Audiences onTuteurs={onTuteurs} onInscription={onInscription} />
      <CtaBanner onInscription={onInscription} onTuteurs={onTuteurs} />
      <Footer onLegal={onLegal} onTuteurs={onTuteurs} onInscription={onInscription} onBlog={onBlog} onMatieres={onMatieres} />
    </>
  );
}
