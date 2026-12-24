// Page de connexion — email+mot de passe ou code OTP sans mot de passe.
// Gère également le cas où l'email n'est pas encore vérifié (flux needsVerification)
// qui redirige directement vers le panneau OTP après la tentative de login.
import { useState } from 'react';
import useIsMobile from './useIsMobile';
import { motion } from 'framer-motion';
import api from './api';
import { Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft, X, CheckCircle, AlertCircle } from 'lucide-react';

// ─── Design tokens partagés dans toute la page ────────────────────────────────
const C = {
  primary: '#0B3FBF', secondary: '#2E8BFF', background: '#F5F8FF',
  surface: '#FFFFFF', accent: '#E3EDFF', text: '#0A1B44',
  muted: '#3F4F75', light: '#65739A', border: '#D5E1F8', error: '#DC2626',
};
const SERIF = '"Bricolage Grotesque Variable", "Bricolage Grotesque", sans-serif';
const SANS = '"Figtree Variable", "Figtree", sans-serif';

// Styles d'input avec bordure rouge si le champ est en erreur
const inputStyle = (err) => ({
  padding: '14px 18px 14px 46px', fontSize: '1.05rem', borderRadius: '14px',
  border: `2px solid ${err ? C.error : C.border}`, backgroundColor: C.surface,
  color: C.text, outline: 'none', fontFamily: SANS, width: '100%',
  boxSizing: 'border-box', transition: 'border-color 0.2s, box-shadow 0.2s',
});

// Modal "mot de passe oublié" — saisie de l'email et envoi d'un lien de réinitialisation.
// Affiche un message générique même si l'email n'existe pas (anti-énumération).
const ForgotModal = ({ onClose }) => {
  const [email, setEmail] = useState('');
  const [emailErr, setEmailErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [serverErr, setServerErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !/\S+@\S+\.\S+/.test(email)) { setEmailErr('Email invalide'); return; }
    setLoading(true);
    setServerErr('');
    try {
      const data = await api.post('/auth/forgot-password', { email });
      if (data.error) { setServerErr(data.error); }
      else { setSent(true); }
    } catch {
      setServerErr('Erreur de connexion. Réessayez.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(10,27,68,0.45)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <motion.div onClick={e => e.stopPropagation()} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        style={{ backgroundColor: C.surface, borderRadius: '24px', padding: '40px', width: '100%', maxWidth: '420px', boxShadow: '0 24px 64px rgba(10,27,68,0.18)', position: 'relative' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer', color: C.light }}><X size={20} /></button>

        {sent ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: 'center' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#DCFCE7', display: 'grid', placeItems: 'center', margin: '0 auto 16px' }}>
              <CheckCircle size={32} color="#10B981" />
            </div>
            <h2 style={{ fontFamily: SERIF, fontSize: '1.5rem', color: C.text, margin: '0 0 12px', fontWeight: 700 }}>Email envoyé !</h2>
            <p style={{ color: C.muted, fontSize: '0.95rem', lineHeight: 1.6, margin: '0 0 8px' }}>
              Si l'adresse <strong>{email}</strong> est enregistrée, vous recevrez un lien dans quelques secondes.
            </p>
            <p style={{ color: C.light, fontSize: '0.85rem', lineHeight: 1.5, margin: '0 0 28px' }}>
              Pensez à vérifier vos spams. Le lien expire dans 1 heure.
            </p>
            <button onClick={onClose}
              style={{ padding: '12px 32px', borderRadius: '100px', border: 'none', backgroundColor: C.primary, color: '#fff', fontSize: '0.95rem', fontWeight: 700, cursor: 'pointer', fontFamily: SANS }}>
              Fermer
            </button>
          </motion.div>
        ) : (
          <>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '16px', backgroundColor: C.accent, display: 'grid', placeItems: 'center', margin: '0 auto 16px' }}>
                <Lock size={26} color={C.primary} />
              </div>
              <h2 style={{ fontFamily: SERIF, fontSize: '1.5rem', color: C.text, margin: '0 0 8px', fontWeight: 700 }}>Mot de passe oublié</h2>
              <p style={{ color: C.muted, fontSize: '0.9rem', lineHeight: 1.5, margin: 0 }}>
                Entrez votre email, nous vous enverrons un lien de réinitialisation.
              </p>
            </div>

            {serverErr && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', borderRadius: '10px', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', marginBottom: '16px' }}>
                <AlertCircle size={16} color={C.error} />
                <span style={{ color: C.error, fontSize: '0.88rem', fontWeight: 600 }}>{serverErr}</span>
              </div>
            )}

            <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '0.9rem', fontWeight: 700, color: C.text, display: 'block', marginBottom: '6px' }}>
                  Adresse email
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: C.light, pointerEvents: 'none' }} />
                  <input type="email" value={email}
                    onChange={e => { setEmail(e.target.value); setEmailErr(''); }}
                    placeholder="votre@email.com" autoFocus
                    style={{ ...inputStyle(emailErr), fontSize: '0.95rem', padding: '12px 16px 12px 40px' }} />
                </div>
                {emailErr && <span style={{ fontSize: '0.8rem', color: C.error, fontWeight: 600, marginTop: '4px', display: 'block' }}>{emailErr}</span>}
              </div>

              <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} disabled={loading}
                style={{ padding: '14px', borderRadius: '12px', border: 'none', backgroundColor: loading ? C.border : C.primary, color: '#fff', fontSize: '1rem', fontWeight: 800, cursor: loading ? 'default' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', boxShadow: loading ? 'none' : '0 8px 20px rgba(11,63,191,0.3)', fontFamily: SANS }}>
                {loading ? (
                  <><div style={{ width: '18px', height: '18px', border: '3px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> Envoi…</>
                ) : (
                  'Envoyer le lien'
                )}
              </motion.button>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
};

// Page principale de connexion.
// Props : onGoHome (retour accueil), onInscription (aller inscription), onSuccess(token, user).
export default function ConnexionPage({ onGoHome, onInscription, onSuccess }) {
  const isMobile = useIsMobile();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);        // basculer visibilité du mot de passe
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [slowLoading, setSlowLoading] = useState(false); // message affiché si >5s (cold start Render)
  const [forgotOpen, setForgotOpen] = useState(false);

  // ─── État du panneau OTP (connexion sans mot de passe) ────────────────────────
  const [otpMode, setOtpMode] = useState(false);       // panneau OTP visible
  const [otpEmail, setOtpEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);        // code déjà envoyé
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [otpCountdown, setOtpCountdown] = useState(0);  // secondes restantes avant de pouvoir renvoyer
  const [verifyRequired, setVerifyRequired] = useState(false); // true si l'email n'est pas encore vérifié

  const focus = e => { e.target.style.borderColor = C.primary; e.target.style.boxShadow = '0 0 0 3px rgba(11,63,191,0.12)'; };
  const blur = (err) => e => { e.target.style.borderColor = err ? C.error : C.border; e.target.style.boxShadow = 'none'; };

  // ─── Gestion du compteur OTP ──────────────────────────────────────────────────
  // Démarre un décompte pour empêcher l'envoi de plusieurs codes consécutifs trop vite
  const startCountdown = (s = 60) => {
    setOtpCountdown(s);
    const iv = setInterval(() => setOtpCountdown(c => { if (c <= 1) { clearInterval(iv); return 0; } return c - 1; }), 1000);
  };

  const sendOtp = async () => {
    if (!otpEmail || !/\S+@\S+\.\S+/.test(otpEmail)) {
      setOtpError('Email invalide'); return;
    }
    setOtpLoading(true); setOtpError('');
    try {
      const data = await api.post('/auth/otp/send', { email: otpEmail });
      if (data.error) { setOtpError(data.error); return; }
      setOtpSent(true);
      startCountdown(60);
    } catch { setOtpError('Erreur de connexion. Réessayez.'); }
    finally { setOtpLoading(false); }
  };

  const verifyOtp = async () => {
    if (!otpCode || otpCode.length !== 6) { setOtpError('Code à 6 chiffres requis'); return; }
    setOtpLoading(true); setOtpError('');
    try {
      const data = await api.post('/auth/otp/verify', { email: otpEmail, code: otpCode });
      if (data.error) { setOtpError(data.error); return; }
      onSuccess?.(data.token, data.user);
    } catch { setOtpError('Erreur de connexion. Réessayez.'); }
    finally { setOtpLoading(false); }
  };

  // Soumission du formulaire email+mot de passe.
  // slowTimer affiche un message d'attente après 5s pour préparer l'utilisateur
  // au cold start du backend Render (peut prendre 10-20s après inactivité).
  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!email || !/\S+@\S+\.\S+/.test(email)) errs.email = 'Email invalide';
    if (!password) errs.password = 'Mot de passe requis';
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    const slowTimer = setTimeout(() => setSlowLoading(true), 5000);
    try {
      const data = await api.post('/auth/login', { email, password });
      // Si le backend répond needsVerification, l'email n'est pas confirmé :
      // basculer directement vers le panneau OTP avec le code déjà envoyé par le backend
      if (data.needsVerification) {
        setOtpEmail(data.email || email);
        setOtpMode(true);
        setOtpSent(true);
        setVerifyRequired(true);
        startCountdown(60);
      } else if (data.error) {
        setErrors({ email: data.error });
      } else {
        onSuccess?.(data.token, data.user);
      }
    } catch {
      setErrors({ email: 'Erreur de connexion. Réessayez.' });
    } finally {
      clearTimeout(slowTimer);
      setLoading(false);
      setSlowLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', fontFamily: SANS, backgroundColor: C.surface }}>
      <style>{` *, *::before, *::after { box-sizing: border-box; }`}</style>

      {/* Panneau photo (desktop) */}
      {!isMobile && (
        <aside style={{ position: 'relative', overflow: 'hidden', backgroundColor: '#061A4D', display: 'flex', alignItems: 'flex-end' }}>
          <img src="/img/classe-uniformes.webp" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(0deg, rgba(6,26,77,0.92) 0%, rgba(6,26,77,0.35) 55%, rgba(6,26,77,0.55) 100%)' }} />
          <img src="/logo-white.png" alt="e-Tutorat" onClick={onGoHome} style={{ position: 'absolute', top: 40, left: 48, height: 64, width: 'auto', cursor: 'pointer' }} />
          <div style={{ position: 'relative', padding: '0 48px 56px', maxWidth: 560 }}>
            <p style={{ fontFamily: SERIF, fontWeight: 700, fontSize: '2.4rem', lineHeight: 1.1, letterSpacing: '-0.02em', color: '#fff', margin: 0 }}>
              Retrouvez vos tuteurs et vos élèves là où vous les avez laissés.
            </p>
          </div>
        </aside>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: C.surface }}>
      <header style={{ padding: isMobile ? '18px 5%' : '28px 48px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button onClick={onGoHome} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none', cursor: 'pointer', color: C.muted, fontSize: '1rem', fontWeight: 600, fontFamily: SANS }}>
          <ArrowLeft size={20} /> Accueil
        </button>
        {isMobile && <img src="/logo.png" alt="e-Tutorat" style={{ height: '40px', width: 'auto' }} />}
        <div style={{ fontSize: isMobile ? '0.85rem' : '0.95rem', color: C.light }}>
          {!isMobile && 'Pas encore inscrit ? '}
          <span onClick={onInscription} style={{ color: C.primary, fontWeight: 700, cursor: 'pointer' }}>S'inscrire</span>
        </div>
      </header>

      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: isMobile ? '16px 5% 48px' : '16px 48px 64px' }}>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          style={{ width: '100%', maxWidth: '420px' }}>

          <div style={{ position: 'relative' }}>
            <div style={{ marginBottom: '32px' }}>
              <h1 style={{ fontFamily: SERIF, fontSize: isMobile ? '2rem' : '2.6rem', color: C.text, margin: '0 0 10px', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.05 }}>
                Connexion
              </h1>
              <p style={{ color: C.muted, fontSize: '1.05rem', margin: 0, lineHeight: 1.5 }}>
                Accédez à votre espace e-Tutorat.
              </p>
            </div>

            <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {/* Email */}
              <div>
                <label style={{ fontSize: '0.95rem', fontWeight: 700, color: C.text, display: 'block', marginBottom: '6px' }}>
                  Adresse email <span style={{ color: C.primary }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: C.light, pointerEvents: 'none' }} />
                  <input type="email" value={email} onChange={e => { setEmail(e.target.value); setErrors(p => ({ ...p, email: undefined })); }}
                    placeholder="votre@email.com" style={inputStyle(errors.email)} onFocus={focus}
                    onBlur={e => { e.target.style.borderColor = errors.email ? C.error : C.border; e.target.style.boxShadow = 'none'; }} />
                </div>
                {errors.email && <span style={{ fontSize: '0.82rem', color: C.error, fontWeight: 600, marginTop: '4px', display: 'block' }}>{errors.email}</span>}
              </div>

              {/* Password */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <label style={{ fontSize: '0.95rem', fontWeight: 700, color: C.text }}>
                    Mot de passe <span style={{ color: C.primary }}>*</span>
                  </label>
                  <span onClick={() => setForgotOpen(true)} style={{ fontSize: '0.85rem', color: C.primary, fontWeight: 600, cursor: 'pointer' }}>Mot de passe oublié ?</span>
                </div>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: C.light, pointerEvents: 'none' }} />
                  <input type={show ? 'text' : 'password'} value={password}
                    onChange={e => { setPassword(e.target.value); setErrors(p => ({ ...p, password: undefined })); }}
                    placeholder="••••••••" style={{ ...inputStyle(errors.password), paddingRight: '46px' }} onFocus={focus}
                    onBlur={e => { e.target.style.borderColor = errors.password ? C.error : C.border; e.target.style.boxShadow = 'none'; }} />
                  <button type="button" onClick={() => setShow(s => !s)}
                    style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: C.light, padding: '4px' }}>
                    {show ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && <span style={{ fontSize: '0.82rem', color: C.error, fontWeight: 600, marginTop: '4px', display: 'block' }}>{errors.password}</span>}
              </div>

              {/* Remember me */}
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                <input type="checkbox" style={{ width: '18px', height: '18px', accentColor: C.primary }} />
                <span style={{ fontSize: '0.95rem', color: C.muted }}>Se souvenir de moi</span>
              </label>

              {/* Submit */}
              <motion.button type="submit" whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }}
                disabled={loading}
                style={{ padding: '16px', borderRadius: '14px', border: 'none', backgroundColor: loading ? C.border : C.primary, color: '#fff', fontSize: '1.1rem', fontWeight: 800, cursor: loading ? 'default' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', boxShadow: loading ? 'none' : '0 10px 25px rgba(11,63,191,0.35)', fontFamily: SANS, transition: 'all 0.2s', marginTop: '4px' }}>
                {loading ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '22px', height: '22px', border: '3px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> Connexion…
                    </div>
                    {slowLoading && <span style={{ fontSize: '0.78rem', opacity: 0.85, fontWeight: 500 }}>Le serveur démarre, encore quelques secondes…</span>}
                  </div>
                ) : (
                  <>Se connecter <ArrowRight size={20} /></>
                )}
              </motion.button>
            </form>

            {/* ─── Séparateur OTP ─── */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', margin: '28px 0 0' }}>
              <div style={{ flex: 1, height: '1px', backgroundColor: C.border }} />
              <span style={{ fontSize: '0.82rem', color: C.light, fontWeight: 500, whiteSpace: 'nowrap' }}>ou sans mot de passe</span>
              <div style={{ flex: 1, height: '1px', backgroundColor: C.border }} />
            </div>

            {!otpMode ? (
              <button onClick={() => { setOtpMode(true); setOtpEmail(email); }}
                style={{ width: '100%', marginTop: '16px', padding: '13px', borderRadius: '14px', border: `2px solid ${C.border}`, background: 'transparent', color: C.muted, fontWeight: 700, fontSize: '0.97rem', cursor: 'pointer', fontFamily: SANS, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'border-color 0.2s, color 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = C.primary; e.currentTarget.style.color = C.primary; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.color = C.muted; }}>
                <Mail size={17} /> Recevoir un code par email
              </button>
            ) : (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                style={{ marginTop: '16px', padding: '20px', borderRadius: '16px', border: `2px solid ${C.primary}`, background: '#EEF4FF' }}>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <span style={{ fontWeight: 800, fontSize: '0.95rem', color: C.text }}>
                    {otpSent ? (verifyRequired ? 'Vérifiez votre email' : 'Entrez votre code') : 'Connexion par code email'}
                  </span>
                  <button onClick={() => { setOtpMode(false); setOtpSent(false); setOtpCode(''); setOtpError(''); setVerifyRequired(false); }}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.light }}>
                    <X size={16} />
                  </button>
                </div>

                {otpError && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', borderRadius: '10px', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', marginBottom: '12px' }}>
                    <AlertCircle size={15} color={C.error} />
                    <span style={{ color: C.error, fontSize: '0.83rem', fontWeight: 600 }}>{otpError}</span>
                  </div>
                )}

                {!otpSent ? (
                  <>
                    <input type="email" value={otpEmail} onChange={e => { setOtpEmail(e.target.value); setOtpError(''); }}
                      placeholder="votre@email.com"
                      style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: `2px solid ${C.border}`, backgroundColor: '#fff', fontFamily: SANS, fontSize: '0.97rem', color: C.text, outline: 'none', boxSizing: 'border-box', marginBottom: '10px' }}
                      onFocus={e => e.target.style.borderColor = C.primary}
                      onBlur={e => e.target.style.borderColor = C.border} />
                    <motion.button onClick={sendOtp} disabled={otpLoading} whileTap={{ scale: 0.98 }}
                      style={{ width: '100%', padding: '12px', borderRadius: '12px', border: 'none', backgroundColor: otpLoading ? C.border : C.primary, color: '#fff', fontWeight: 700, fontSize: '0.97rem', cursor: otpLoading ? 'default' : 'pointer', fontFamily: SANS, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                      {otpLoading ? <><div style={{ width: '18px', height: '18px', border: '3px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> Envoi…</> : <><Mail size={16} /> Envoyer le code</>}
                    </motion.button>
                  </>
                ) : (
                  <>
                    <p style={{ margin: '0 0 12px', fontSize: '0.85rem', color: C.muted, lineHeight: 1.5 }}>
                      {verifyRequired
                        ? <>Votre compte n'est pas encore vérifié. Code envoyé à <strong>{otpEmail}</strong>.</>
                        : <>Code envoyé à <strong>{otpEmail}</strong>. Valable <strong>5 min</strong>.</>
                      }
                    </p>
                    <input type="text" value={otpCode} onChange={e => { setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6)); setOtpError(''); }}
                      placeholder="_ _ _ _ _ _" maxLength={6}
                      style={{ width: '100%', padding: '14px', borderRadius: '12px', border: `2px solid ${C.border}`, backgroundColor: '#fff', fontFamily: 'monospace', fontSize: '1.6rem', fontWeight: 900, color: C.primary, outline: 'none', letterSpacing: '10px', textAlign: 'center', boxSizing: 'border-box', marginBottom: '10px' }}
                      onFocus={e => e.target.style.borderColor = C.primary}
                      onBlur={e => e.target.style.borderColor = C.border} />
                    <motion.button onClick={verifyOtp} disabled={otpLoading || otpCode.length !== 6} whileTap={{ scale: 0.98 }}
                      style={{ width: '100%', padding: '12px', borderRadius: '12px', border: 'none', backgroundColor: (otpLoading || otpCode.length !== 6) ? C.border : C.primary, color: '#fff', fontWeight: 700, fontSize: '0.97rem', cursor: (otpLoading || otpCode.length !== 6) ? 'default' : 'pointer', fontFamily: SANS, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
                      {otpLoading ? <><div style={{ width: '18px', height: '18px', border: '3px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> Vérification…</> : <>Valider le code <ArrowRight size={16} /></>}
                    </motion.button>
                    <button onClick={() => { setOtpSent(false); setOtpCode(''); setOtpError(''); }} disabled={otpCountdown > 0}
                      style={{ width: '100%', background: 'none', border: 'none', color: otpCountdown > 0 ? C.light : C.primary, fontWeight: 600, fontSize: '0.85rem', cursor: otpCountdown > 0 ? 'default' : 'pointer', fontFamily: SANS }}>
                      {otpCountdown > 0 ? `Renvoyer un code (${otpCountdown}s)` : 'Renvoyer un code'}
                    </button>
                  </>
                )}
              </motion.div>
            )}
          </div>

          <p style={{ textAlign: 'left', marginTop: '28px', color: C.muted, fontSize: '1rem' }}>
            Pas encore de compte ?{' '}
            <span onClick={onInscription} style={{ color: C.primary, fontWeight: 700, cursor: 'pointer' }}>
              Créer un compte gratuit
            </span>
          </p>
        </motion.div>
      </main>

      </div>

      {forgotOpen && <ForgotModal onClose={() => setForgotOpen(false)} />}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
