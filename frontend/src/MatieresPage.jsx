// Page matières — catalogue statique des disciplines groupées par catégorie.
// Charge le nombre de tuteurs par matière depuis l'API pour afficher un compteur en temps réel.
// Le clic sur une matière navigue vers TuteursPage avec le filtre pré-sélectionné.
import { useState, useEffect } from 'react';
import useIsMobile from './useIsMobile';
import { motion } from 'framer-motion';
import api from './api.js';
import {
  BookOpen, ArrowLeft, Users, ChevronRight, Search, GraduationCap, ArrowRight,
} from 'lucide-react';

const C = {
  primary: '#0B3FBF', secondary: '#2E8BFF', background: '#F5F8FF',
  surface: '#FFFFFF', accent: '#E3EDFF', text: '#0A1B44',
  muted: '#3F4F75', light: '#65739A', border: '#D5E1F8',
};
const SERIF = '"Bricolage Grotesque Variable", "Bricolage Grotesque", sans-serif';
const SANS = '"Figtree Variable", "Figtree", sans-serif';

const FadeIn = ({ children, delay = 0, style = {} }) => (
  <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, delay, ease: 'easeOut' }} style={style}>
    {children}
  </motion.div>
);

const CATEGORIES = [
  {
    id: 'sciences',
    label: 'Sciences exactes',
    color: '#3B82F6',
    bg: '#EFF6FF',
    matieres: [
      { name: 'Mathématiques',                     image: '/img/m-maths.webp',    niveaux: ['Primaire', 'Collège', 'Lycée'], desc: 'Algèbre, géométrie, analyse, probabilités' },
      { name: 'Physique-Chimie',                   image: '/img/m-physique.webp', niveaux: ['Collège', 'Lycée'],             desc: 'Mécanique, thermodynamique, chimie organique' },
      { name: 'Sciences de la Vie et de la Terre', image: '/img/m-svt.webp', dbKey: 'SVT', niveaux: ['Collège', 'Lycée'],          desc: 'Biologie, géologie, écologie, génétique' },
    ],
  },
  {
    id: 'lettres',
    label: 'Lettres & Langues',
    color: '#8B5CF6',
    bg: '#F5F3FF',
    matieres: [
      { name: 'Français',  image: '/img/m-francais.webp',  niveaux: ['Primaire', 'Collège', 'Lycée'], desc: 'Grammaire, dissertation, littérature, dictée' },
      { name: 'Anglais',   image: '/img/m-anglais.webp',   niveaux: ['Primaire', 'Collège', 'Lycée'], desc: 'Conversation, grammaire, TOEFL, IELTS' },
      { name: 'Arabe',     image: '/img/m-arabe.webp',     niveaux: ['Primaire', 'Collège', 'Lycée'], desc: 'Arabe classique, Coran, langue courante' },
      { name: 'Espagnol',  image: '/img/m-espagnol.webp',  niveaux: ['Collège', 'Lycée'],             desc: 'Grammaire, conversation, DELE' },
    ],
  },
  {
    id: 'sociales',
    label: 'Sciences sociales',
    color: '#10B981',
    bg: '#ECFDF5',
    matieres: [
      { name: 'Histoire-Géographie', image: '/img/m-histoire-geo.webp', dbKey: 'Histoire-Géo', niveaux: ['Collège', 'Lycée'], desc: 'Histoire du Sénégal, géo mondiale, cartographie' },
      { name: 'Philosophie',         image: '/img/m-philosophie.webp',        niveaux: ['Lycée'],              desc: 'Dissertation, commentaire de texte, argumentation' },
      { name: 'Économie',            image: '/img/m-economie.webp',           niveaux: ['Lycée'],              desc: 'Micro, macro-économie, gestion, comptabilité' },
      { name: 'Éducation civique',   image: '/img/m-civique.webp',  niveaux: ['Primaire', 'Collège'], desc: 'Droits et devoirs, institutions sénégalaises' },
    ],
  },
  {
    id: 'tech',
    label: 'Informatique & Technologie',
    color: '#0B3FBF',
    bg: '#EEF4FF',
    matieres: [
      { name: 'Informatique', image: '/img/m-informatique.webp', niveaux: ['Collège', 'Lycée'], desc: 'Word, Excel, bureautique' },
    ],
  },
  {
    id: 'arts',
    label: 'Arts & Divers',
    color: '#EC4899',
    bg: '#FDF2F8',
    matieres: [
      { name: 'Musique',                  image: '/img/m-musique.webp',          niveaux: ['Primaire', 'Collège'],           desc: 'Solfège, guitare, piano, chant' },
      { name: 'Arts plastiques',          image: '/img/m-arts.webp',   niveaux: ['Primaire', 'Collège', 'Lycée'], desc: 'Dessin, peinture, arts graphiques' },
      { name: 'Soutien scolaire général', image: '/img/m-soutien.webp', niveaux: ['Primaire', 'Collège'],           desc: 'Aide aux devoirs, méthode de travail, organisation' },
    ],
  },
];


export default function MatieresPage({ onGoHome, onTuteurs }) {
  const isMobile = useIsMobile();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [tuteursByMatiere, setTuteursByMatiere] = useState({});
  const [totalTuteursAPI, setTotalTuteursAPI] = useState(null);

  useEffect(() => {
    api.get('/tuteurs').then(data => {
      const list = Array.isArray(data) ? data : [];
      setTotalTuteursAPI(list.length);
      const counts = {};
      list.forEach(t => {
        (t.matieres || []).forEach(m => { counts[m] = (counts[m] || 0) + 1; });
      });
      setTuteursByMatiere(counts);
    }).catch(() => {});
  }, []);

  // Certaines matières ont un dbKey différent du label affiché (ex: 'SVT', 'Histoire-Géo')
  // car la BDD stocke l'abréviation mais l'UI affiche le nom complet.
  const getTuteurCount = (m) => {
    const key = m.dbKey || m.name;
    return tuteursByMatiere[key] ?? null;
  };

  const filtered = CATEGORIES
    .filter(cat => activeCategory === 'all' || cat.id === activeCategory)
    .map(cat => ({
      ...cat,
      matieres: cat.matieres.filter(m =>
        search === '' || m.name.toLowerCase().includes(search.toLowerCase())
      ),
    }))
    .filter(cat => cat.matieres.length > 0);

  const totalMatieres = CATEGORIES.reduce((sum, c) => sum + c.matieres.length, 0);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: C.background, fontFamily: SANS }}>
      {/* Nav */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 50, backgroundColor: 'rgba(245,248,255,0.95)',
        backdropFilter: 'blur(16px)', borderBottom: `1px solid ${C.border}`,
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 5%', height: '72px', display: 'flex', alignItems: 'center', gap: '24px' }}>
          <button onClick={onGoHome} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none', color: C.muted, cursor: 'pointer', fontWeight: 600, fontSize: '0.95rem', fontFamily: SANS }}>
            <ArrowLeft size={20} /> Accueil
          </button>
          <div style={{ flex: 1, textAlign: 'center' }}>
            <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: isMobile ? '1rem' : '1.3rem', color: C.text, whiteSpace: 'nowrap' }}>Matières</span>
          </div>
          <button onClick={onTuteurs} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: C.primary, border: 'none', color: '#fff', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem', fontFamily: SANS, padding: '8px 18px', borderRadius: '999px' }}>
            Nos tuteurs <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* Hero */}
      <div style={{ backgroundImage: 'linear-gradient(90deg, rgba(6,26,77,0.93) 0%, rgba(6,26,77,0.7) 60%, rgba(6,26,77,0.45) 100%), url(/img/classe-uniformes.webp)', backgroundSize: 'cover', backgroundPosition: 'center', padding: '80px 5% 64px' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <FadeIn>
            <h1 style={{ fontFamily: SERIF, fontSize: 'clamp(2.2rem, 4vw, 3.4rem)', color: '#fff', fontWeight: 700, lineHeight: 1.1, margin: '0 0 16px 0' }}>
              Toutes les matières
            </h1>
            <p style={{ fontSize: '1.15rem', color: 'rgba(255,255,255,0.85)', maxWidth: '56ch', lineHeight: 1.6, margin: '0 0 32px 0' }}>
              Du CI à la Terminale, nos tuteurs couvrent toutes les matières du programme sénégalais.
            </p>
            <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
              {[
                { value: `${totalMatieres}+`, label: 'Matières' },
                { value: totalTuteursAPI !== null ? `${totalTuteursAPI}` : '—', label: 'Tuteurs inscrits' },
                { value: '5', label: 'Niveaux scolaires' },
              ].map(({ value, label }) => (
                <div key={label}>
                  <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: '2rem', color: '#fff', lineHeight: 1 }}>{value}</div>
                  <div style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.75)', marginTop: '4px' }}>{label}</div>
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </div>

      {/* Search & Filters */}
      <div style={{ backgroundColor: C.surface, borderBottom: `1px solid ${C.border}`, padding: '20px 5%', position: 'sticky', top: '72px', zIndex: 40 }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
            <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: C.light }} />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Rechercher une matière..."
              style={{ width: '100%', padding: '11px 16px 11px 42px', borderRadius: '999px', border: `1.5px solid ${C.border}`, backgroundColor: C.background, fontFamily: SANS, fontSize: '0.95rem', color: C.text, outline: 'none', boxSizing: 'border-box' }} />
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[{ id: 'all', label: 'Toutes' }, ...CATEGORIES.map(c => ({ id: c.id, label: c.label }))].map(cat => (
              <button key={cat.id} onClick={() => setActiveCategory(cat.id)}
                style={{ padding: '8px 16px', borderRadius: '999px', border: `1.5px solid ${activeCategory === cat.id ? C.primary : C.border}`, backgroundColor: activeCategory === cat.id ? C.primary : 'transparent', color: activeCategory === cat.id ? '#fff' : C.muted, fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', fontFamily: SANS, whiteSpace: 'nowrap' }}>
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '48px 5% 80px' }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: C.light }}>
            <BookOpen size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
            <p style={{ fontSize: '1.1rem' }}>Aucune matière trouvée pour "{search}"</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '56px' }}>
            {filtered.map((cat, ci) => (
              <FadeIn key={cat.id} delay={ci * 0.1}>
                <div>
                  {/* Category header */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                    <div style={{ width: '5px', height: '32px', borderRadius: '3px', backgroundColor: cat.color }} />
                    <h2 style={{ fontFamily: SERIF, fontSize: '1.8rem', color: C.text, fontWeight: 800, margin: 0 }}>{cat.label}</h2>
                    <span style={{ fontSize: '0.85rem', color: C.light, fontWeight: 600, backgroundColor: C.accent, padding: '4px 12px', borderRadius: '100px' }}>
                      {cat.matieres.length} matière{cat.matieres.length > 1 ? 's' : ''}
                    </span>
                  </div>

                  {/* Matieres grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(320px, 100%), 1fr))', gap: '20px' }}>
                    {cat.matieres.map((m) => {
                      const count = getTuteurCount(m);
                      return (
                        <motion.div key={m.name}
                          whileHover={{ y: -5, boxShadow: '0 24px 56px rgba(20,10,0,0.22)' }}
                          style={{ borderRadius: '20px', overflow: 'hidden', position: 'relative', minHeight: '230px', cursor: 'pointer', border: `1.5px solid ${C.border}` }}
                          onClick={onTuteurs}>

                          {/* Photo de fond */}
                          <img src={m.image} alt={m.name}
                            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />

                          {/* Overlay dégradé */}
                          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(15,8,0,0.30) 0%, rgba(15,8,0,0.78) 100%)' }} />

                          {/* Contenu */}
                          <div style={{ position: 'relative', zIndex: 1, padding: '24px', minHeight: '230px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>

                            {/* Haut : titre + desc */}
                            <div>
                              <h3 style={{ fontFamily: SERIF, fontSize: '1.3rem', color: '#fff', fontWeight: 800, margin: '0 0 8px 0', lineHeight: 1.2, textShadow: '0 2px 8px rgba(0,0,0,0.5)' }}>{m.name}</h3>
                              <p style={{ fontFamily: SANS, fontSize: '0.9rem', color: 'rgba(255,255,255,0.92)', margin: 0, lineHeight: 1.5, fontWeight: 500, textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>{m.desc}</p>
                            </div>

                            {/* Bas : niveaux + tuteurs */}
                            <div>
                              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                                {m.niveaux.map(n => (
                                  <span key={n} style={{ fontFamily: SANS, fontSize: '0.75rem', fontWeight: 700, padding: '4px 12px', borderRadius: '100px', backgroundColor: 'rgba(255,255,255,0.2)', color: '#fff', backdropFilter: 'blur(6px)', border: '1px solid rgba(255,255,255,0.35)', letterSpacing: '0.3px' }}>
                                    {n}
                                  </span>
                                ))}
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.25)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fff', fontSize: '0.85rem', fontWeight: 700, fontFamily: SANS, textShadow: '0 1px 4px rgba(0,0,0,0.4)' }}>
                                  <Users size={14} color="#2E8BFF" />
                                  {count !== null ? `${count} tuteur${count !== 1 ? 's' : ''}` : 'Tuteurs disponibles'}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#2E8BFF', fontWeight: 800, fontSize: '0.88rem', fontFamily: SANS, textShadow: '0 1px 4px rgba(0,0,0,0.4)' }}>
                                  Voir <ChevronRight size={15} />
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        )}

        {/* CTA bottom */}
        <FadeIn delay={0.3}>
          <div style={{ marginTop: '72px', backgroundColor: '#061A4D', borderRadius: '20px', padding: '48px', textAlign: 'center', color: '#fff' }}>
            <h2 style={{ fontFamily: SERIF, fontSize: '2.2rem', fontWeight: 900, margin: '0 0 12px 0' }}>
              Vous ne trouvez pas votre matière ?
            </h2>
            <p style={{ fontSize: '1.1rem', opacity: 0.9, margin: '0 0 28px 0' }}>
              Contactez-nous — nous recrutons constamment de nouveaux tuteurs.
            </p>
            <button onClick={onTuteurs} style={{ backgroundColor: '#fff', color: C.primary, border: 'none', padding: '14px 32px', borderRadius: '999px', fontWeight: 800, fontSize: '1.05rem', cursor: 'pointer', fontFamily: SANS, display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              Explorer les tuteurs <ArrowRight size={18} />
            </button>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
