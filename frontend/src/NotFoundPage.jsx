// Page 404 — affichée par main.jsx quand `page` ne correspond à aucune route connue.
import { motion } from 'framer-motion';
import { BookOpen, Home, Search } from 'lucide-react';

const C = {
  primary: '#0B3FBF', secondary: '#2E8BFF', background: '#F5F8FF',
  surface: '#FFFFFF', accent: '#E3EDFF', text: '#0A1B44',
  muted: '#3F4F75', light: '#65739A',
};
const SERIF = '"Bricolage Grotesque Variable", "Bricolage Grotesque", sans-serif';
const SANS  = '"Figtree Variable", "Figtree", sans-serif';

export default function NotFoundPage({ onGoHome, onTuteurs }) {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: C.background, fontFamily: SANS, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', position: 'relative', overflow: 'hidden' }}>
      <style>{` *, *::before, *::after { box-sizing: border-box; }`}</style>

      {/* Fond décoratif */}

      {/* Logo */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '48px' }}>
        <img src="/logo.png" alt="e-Tutorat" style={{ height: '48px', width: 'auto', objectFit: 'contain' }} />
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
        style={{ textAlign: 'center', maxWidth: '540px' }}>

        {/* Grand 404 */}
        <div style={{ fontFamily: SERIF, fontSize: 'clamp(6rem, 20vw, 10rem)', fontWeight: 900, lineHeight: 1, color: 'transparent', WebkitTextStroke: `3px ${C.primary}`, opacity: 0.15, marginBottom: '-20px', userSelect: 'none' }}>
          404
        </div>


        <h1 style={{ fontFamily: SERIF, fontSize: 'clamp(1.8rem, 4vw, 2.4rem)', color: C.text, margin: '0 0 16px', fontWeight: 700 }}>
          Page introuvable
        </h1>
        <p style={{ color: C.muted, fontSize: '1.05rem', lineHeight: 1.7, margin: '0 0 40px' }}>
          Oops ! Cette page n'existe pas ou a été déplacée.<br />
          Pas de panique — retournez à l'accueil ou trouvez un tuteur.
        </p>

        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <motion.button onClick={onGoHome} whileTap={{ scale: 0.97 }}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '15px 32px', borderRadius: '100px', border: 'none', backgroundColor: C.primary, color: '#fff', fontSize: '1rem', fontWeight: 800, cursor: 'pointer', fontFamily: SANS, boxShadow: '0 10px 25px rgba(11,63,191,0.35)' }}>
            <Home size={18} /> Retour à l'accueil
          </motion.button>
          <motion.button onClick={onTuteurs} whileTap={{ scale: 0.97 }}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '15px 32px', borderRadius: '100px', border: `2px solid ${C.accent}`, backgroundColor: 'transparent', color: C.muted, fontSize: '1rem', fontWeight: 700, cursor: 'pointer', fontFamily: SANS }}>
            <Search size={18} /> Trouver un tuteur
          </motion.button>
        </div>
      </motion.div>

      {/* Bande drapeau sénégalais */}
    </div>
  );
}
