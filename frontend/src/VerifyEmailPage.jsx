// Page de vérification d'email — affichée quand l'utilisateur clique le lien dans son email.
// Le token (?verify=...) est extrait par main.jsx et passé en prop.
// Trois états : loading → success | error. L'appel API est déclenché dès le montage.
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, CheckCircle, XCircle, Loader } from 'lucide-react';
import api from './api';
import useIsMobile from './useIsMobile';

// ─── Design tokens ────────────────────────────────────────────────────────────
const C = {
  primary: '#0B3FBF', secondary: '#2E8BFF', background: '#F5F8FF',
  surface: '#FFFFFF', accent: '#E3EDFF', text: '#0A1B44',
  muted: '#3F4F75', light: '#65739A',
};
const SERIF = '"Bricolage Grotesque Variable", "Bricolage Grotesque", sans-serif';
const SANS  = '"Figtree Variable", "Figtree", sans-serif';

export default function VerifyEmailPage({ token, onGoHome, onGoConnexion }) {
  const isMobile = useIsMobile();
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'

  // Vérification automatique au montage — le token est à usage unique côté serveur
  useEffect(() => {
    api.get(`/auth/verify-email?token=${token}`)
      .then(data => setStatus(data.error ? 'error' : 'success'))
      .catch(() => setStatus('error'));
  }, [token]);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: C.background, fontFamily: SANS, display: 'flex', flexDirection: 'column' }}>
      <style>{` *, *::before, *::after { box-sizing: border-box; }`}</style>


      <header style={{ padding: '24px 5%', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', zIndex: 10 }}>
        <img src="/logo.png" alt="e-Tutorat" style={{ height: '44px', width: 'auto', objectFit: 'contain' }} />
      </header>

      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px 80px', position: 'relative', zIndex: 5 }}>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          style={{ backgroundColor: C.surface, borderRadius: '20px', padding: isMobile ? '32px 20px' : '52px 48px', border: `1px solid ${C.accent}`, maxWidth: '480px', width: '100%', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>


          {status === 'loading' && (
            <div style={{ padding: '20px 0' }}>
              <div style={{ width: '72px', height: '72px', borderRadius: '50%', backgroundColor: C.accent, display: 'grid', placeItems: 'center', margin: '0 auto 20px' }}>
                <Loader size={36} color={C.primary} style={{ animation: 'spin 1s linear infinite' }} />
              </div>
              <h2 style={{ fontFamily: SERIF, fontSize: '1.8rem', color: C.text, margin: '0 0 12px', fontWeight: 700 }}>Vérification en cours…</h2>
              <p style={{ color: C.muted, fontSize: '1rem', lineHeight: 1.6, margin: 0 }}>Veuillez patienter quelques secondes.</p>
            </div>
          )}

          {status === 'success' && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ padding: '20px 0' }}>
              <div style={{ width: '72px', height: '72px', borderRadius: '50%', backgroundColor: '#DCFCE7', display: 'grid', placeItems: 'center', margin: '0 auto 20px' }}>
                <CheckCircle size={36} color="#10B981" />
              </div>
              <h2 style={{ fontFamily: SERIF, fontSize: '1.8rem', color: C.text, margin: '0 0 12px', fontWeight: 700 }}>Email vérifié !</h2>
              <p style={{ color: C.muted, fontSize: '1rem', lineHeight: 1.6, margin: '0 0 32px' }}>
                Votre adresse email a été confirmée avec succès. Bienvenue sur e-Tutorat Sénégal !
              </p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <motion.button onClick={onGoConnexion} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  style={{ padding: '14px 32px', borderRadius: '100px', border: 'none', backgroundColor: C.primary, color: '#fff', fontSize: '1rem', fontWeight: 800, cursor: 'pointer', fontFamily: SANS, boxShadow: '0 10px 25px rgba(11,63,191,0.35)' }}>
                  Se connecter →
                </motion.button>
                <button onClick={onGoHome}
                  style={{ padding: '14px 32px', borderRadius: '100px', border: `2px solid ${C.accent}`, backgroundColor: 'transparent', color: C.muted, fontSize: '1rem', fontWeight: 700, cursor: 'pointer', fontFamily: SANS }}>
                  Accueil
                </button>
              </div>
            </motion.div>
          )}

          {status === 'error' && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ padding: '20px 0' }}>
              <div style={{ width: '72px', height: '72px', borderRadius: '50%', backgroundColor: '#FEE2E2', display: 'grid', placeItems: 'center', margin: '0 auto 20px' }}>
                <XCircle size={36} color="#DC2626" />
              </div>
              <h2 style={{ fontFamily: SERIF, fontSize: '1.8rem', color: C.text, margin: '0 0 12px', fontWeight: 700 }}>Lien invalide</h2>
              <p style={{ color: C.muted, fontSize: '1rem', lineHeight: 1.6, margin: '0 0 32px' }}>
                Ce lien de vérification est invalide ou a déjà été utilisé. Reconnectez-vous et renvoyez un email depuis votre tableau de bord.
              </p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <motion.button onClick={onGoConnexion} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  style={{ padding: '14px 32px', borderRadius: '100px', border: 'none', backgroundColor: C.primary, color: '#fff', fontSize: '1rem', fontWeight: 800, cursor: 'pointer', fontFamily: SANS }}>
                  Se connecter
                </motion.button>
                <button onClick={onGoHome}
                  style={{ padding: '14px 32px', borderRadius: '100px', border: `2px solid ${C.accent}`, backgroundColor: 'transparent', color: C.muted, fontSize: '1rem', fontWeight: 700, cursor: 'pointer', fontFamily: SANS }}>
                  Accueil
                </button>
              </div>
            </motion.div>
          )}
        </motion.div>
      </main>


      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
