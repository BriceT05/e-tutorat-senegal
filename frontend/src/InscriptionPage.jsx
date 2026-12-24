// Page d'inscription en 4 étapes : choix du rôle → infos personnelles → profil → OTP.
// AnimatePresence assure les transitions entre étapes sans saut visuel.
// L'étape 3 diffère selon le rôle (Step3Eleve vs Step3Tuteur).
import { useState, useEffect } from 'react';
import useIsMobile from './useIsMobile';
import { motion, AnimatePresence } from 'framer-motion';
import api from './api';
import {
  BookOpen, ArrowRight, ArrowLeft, Check, Eye, EyeOff,
  GraduationCap, Users, User, Mail, Phone, Lock,
  MapPin, Star, FileText, ChevronDown, CheckCircle2,
} from 'lucide-react';

// ─── Design Tokens ────────────────────────────────────────────────────────────
const C = {
  primary: '#0B3FBF',
  secondary: '#2E8BFF',
  background: '#F5F8FF',
  surface: '#FFFFFF',
  accent: '#E3EDFF',
  text: '#0A1B44',
  muted: '#3F4F75',
  light: '#65739A',
  border: '#D5E1F8',
  error: '#DC2626',
};
const SERIF = '"Bricolage Grotesque Variable", "Bricolage Grotesque", sans-serif';
const SANS = '"Figtree Variable", "Figtree", sans-serif';

// ─── Data ─────────────────────────────────────────────────────────────────────
const REGIONS = ['Dakar', 'Thiès', 'Saint-Louis', 'Ziguinchor', 'Kaolack', 'Touba', 'Mbour', 'Diourbel', 'Tambacounda', 'Kolda', 'Matam', 'Fatick', 'Kaffrine', 'Kédougou', 'Sédhiou'];
const NIVEAUX = ['CI', 'CP', 'CE1', 'CE2', 'CM1', 'CM2', '6ème', '5ème', '4ème', '3ème', '2nde', '1ère', 'Terminale'];
const MATIERES = ['Mathématiques', 'Physique-Chimie', 'Français', 'Anglais', 'SVT', 'Histoire-Géo', 'Informatique', 'Arabe', 'Philosophie', 'Économie', 'Espagnol', 'LV2 Arabe'];
const DIPLOMES = ['BFEM', 'BAC', 'BTS', 'Licence', 'Master', 'Doctorat', 'Autre'];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const Field = ({ label, required, error, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
    <label style={{ fontSize: '0.95rem', fontWeight: 700, color: C.text, fontFamily: SANS }}>
      {label} {required && <span style={{ color: C.primary }}>*</span>}
    </label>
    {children}
    {error && <span style={{ fontSize: '0.82rem', color: C.error, fontWeight: 600 }}>{error}</span>}
  </div>
);

const inputStyle = (hasError) => ({
  padding: '14px 18px',
  fontSize: '1.05rem',
  borderRadius: '14px',
  border: `2px solid ${hasError ? C.error : C.border}`,
  backgroundColor: C.surface,
  color: C.text,
  outline: 'none',
  fontFamily: SANS,
  transition: 'border-color 0.2s, box-shadow 0.2s',
  width: '100%',
  boxSizing: 'border-box',
});

const InputField = ({ icon: Icon, label, required, type = 'text', value, onChange, placeholder, error, ...rest }) => (
  <Field label={label} required={required} error={error}>
    <div style={{ position: 'relative' }}>
      {Icon && (
        <div style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: C.light, pointerEvents: 'none' }}>
          <Icon size={18} />
        </div>
      )}
      <input
        type={type} value={value} onChange={onChange} placeholder={placeholder}
        style={{ ...inputStyle(!!error), paddingLeft: Icon ? '46px' : '18px' }}
        onFocus={e => { e.target.style.borderColor = C.primary; e.target.style.boxShadow = `0 0 0 3px rgba(11,63,191,0.12)`; }}
        onBlur={e => { e.target.style.borderColor = error ? C.error : C.border; e.target.style.boxShadow = 'none'; }}
        {...rest}
      />
    </div>
  </Field>
);

const SelectField = ({ icon: Icon, label, required, value, onChange, options, placeholder, error }) => (
  <Field label={label} required={required} error={error}>
    <div style={{ position: 'relative' }}>
      {Icon && <div style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: C.light, pointerEvents: 'none', zIndex: 1 }}><Icon size={18} /></div>}
      <ChevronDown size={16} style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', color: C.light, pointerEvents: 'none' }} />
      <select value={value} onChange={onChange}
        style={{ ...inputStyle(!!error), paddingLeft: Icon ? '46px' : '18px', paddingRight: '40px', appearance: 'none', cursor: 'pointer', backgroundColor: C.surface }}
        onFocus={e => { e.target.style.borderColor = C.primary; e.target.style.boxShadow = `0 0 0 3px rgba(11,63,191,0.12)`; }}
        onBlur={e => { e.target.style.borderColor = error ? C.error : C.border; e.target.style.boxShadow = 'none'; }}>
        <option value="">{placeholder}</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  </Field>
);

const MatieresGrid = ({ selected, toggle }) => {
  const isMobile = useIsMobile();
  return (
  <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)', gap: '10px' }}>
    {MATIERES.map(m => {
      const active = selected.includes(m);
      return (
        <motion.button key={m} onClick={() => toggle(m)} whileTap={{ scale: 0.96 }} type="button"
          style={{
            padding: '10px 14px', borderRadius: '12px', fontSize: '0.9rem', fontWeight: 600,
            cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s', fontFamily: SANS,
            backgroundColor: active ? C.accent : C.surface,
            border: `2px solid ${active ? C.primary : C.border}`,
            color: active ? C.primary : C.muted,
          }}>
          {active && <Check size={12} style={{ display: 'inline', marginRight: '5px' }} />}
          {m}
        </motion.button>
      );
    })}
  </div>
  );
};

const PasswordInput = ({ label, required, value, onChange, error, placeholder }) => {
  const [show, setShow] = useState(false);
  return (
    <Field label={label} required={required} error={error}>
      <div style={{ position: 'relative' }}>
        <Lock size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: C.light, pointerEvents: 'none' }} />
        <input type={show ? 'text' : 'password'} value={value} onChange={onChange} placeholder={placeholder || '••••••••'}
          style={{ ...inputStyle(!!error), paddingLeft: '46px', paddingRight: '46px' }}
          onFocus={e => { e.target.style.borderColor = C.primary; e.target.style.boxShadow = `0 0 0 3px rgba(11,63,191,0.12)`; }}
          onBlur={e => { e.target.style.borderColor = error ? C.error : C.border; e.target.style.boxShadow = 'none'; }} />
        <button type="button" onClick={() => setShow(s => !s)}
          style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: C.light, padding: '4px' }}>
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </Field>
  );
};

// ─── Stepper — indicateur de progression visuel ──────────────────────────────
// Affiche une coche verte pour les étapes terminées, le numéro pour les suivantes
const STEPS_LABELS = ['Profil', 'Infos personnelles', 'Détails', 'Vérification'];

const Stepper = ({ step }) => (
  <div style={{ marginBottom: '36px' }}>
    <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
      {STEPS_LABELS.map((label, i) => (
        <div key={label} style={{ flex: 1, height: '3px', borderRadius: '3px', backgroundColor: step > i ? C.primary : C.border, transition: 'background-color 0.3s' }} />
      ))}
    </div>
    <div style={{ fontSize: '0.88rem', color: C.light, fontFamily: SANS, fontWeight: 500 }}>
      Étape {step} sur 4 · <span style={{ color: C.text, fontWeight: 600 }}>{STEPS_LABELS[step - 1]}</span>
    </div>
  </div>
);

// ─── ÉTAPE 1 — Choix du profil ───────────────────────────────────────────────
const Step1 = ({ role, setRole }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }}>
    <div style={{ marginBottom: '28px' }}>
      <h2 style={{ fontFamily: SERIF, fontSize: 'clamp(1.8rem, 5vw, 2.4rem)', color: C.text, margin: '0 0 12px', fontWeight: 700 }}>
        Qui êtes-vous ?
      </h2>
      <p style={{ fontSize: '1.05rem', color: C.muted, fontFamily: SANS }}>Choisissez votre profil pour personnaliser votre expérience.</p>
    </div>

    <StepRoleGrid role={role} setRole={setRole} />
  </motion.div>
);

const StepRoleGrid = ({ role, setRole }) => {
  const isMobile = useIsMobile();
  return (
    <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '16px' }}>
      {[
        { id: 'eleve', img: '/img/eleve-bureau.webp', title: 'Élève ou parent', desc: "Je cherche un tuteur, du CI à la Terminale." },
        { id: 'tuteur', img: '/img/tuteur-devoirs.webp', title: 'Tuteur', desc: "Je veux donner des cours aux élèves sénégalais." },
      ].map(({ id, img, title, desc }) => {
        const active = role === id;
        return (
          <button key={id} type="button" onClick={() => setRole(id)} aria-pressed={active}
            style={{
              padding: 0, borderRadius: '16px', cursor: 'pointer', textAlign: 'left', overflow: 'hidden',
              border: `2px solid ${active ? C.primary : C.border}`, backgroundColor: C.surface,
              boxShadow: active ? '0 0 0 4px rgba(11,63,191,0.12)' : 'none',
              transition: 'border-color 0.2s, box-shadow 0.2s', fontFamily: SANS,
            }}>
            <div style={{ position: 'relative', aspectRatio: isMobile ? '16 / 7' : '4 / 3', backgroundImage: `url(${img})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
              {active && (
                <div style={{ position: 'absolute', top: '12px', right: '12px', width: '28px', height: '28px', borderRadius: '50%', backgroundColor: C.primary, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Check size={16} color="#fff" />
                </div>
              )}
            </div>
            <div style={{ padding: '16px 18px 18px' }}>
              <div style={{ fontFamily: SERIF, fontSize: '1.2rem', color: C.text, fontWeight: 700, marginBottom: '4px' }}>{title}</div>
              <div style={{ fontSize: '0.92rem', color: C.muted, lineHeight: 1.5 }}>{desc}</div>
            </div>
          </button>
        );
      })}
    </div>
  );
};

// ─── ÉTAPE 2 — Infos personnelles ────────────────────────────────────────────
const Step2 = ({ data, set, errors }) => {
  const isMobile = useIsMobile();
  return (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }}>
    <div style={{ marginBottom: '28px' }}>
      <h2 style={{ fontFamily: SERIF, fontSize: isMobile ? '1.8rem' : '2.2rem', color: C.text, margin: '0 0 10px', fontWeight: 700 }}>
        Vos informations
      </h2>
      <p style={{ fontSize: '1.05rem', color: C.muted, fontFamily: SANS }}>Ces informations restent confidentielles.</p>
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '20px' }}>
      <InputField icon={User} label="Prénom" required value={data.prenom} onChange={e => set('prenom', e.target.value)} placeholder="Moussa" error={errors.prenom} />
      <InputField icon={User} label="Nom de famille" required value={data.nom} onChange={e => set('nom', e.target.value)} placeholder="Diallo" error={errors.nom} />
      <InputField icon={Mail} label="Adresse email" required type="email" value={data.email} onChange={e => set('email', e.target.value)} placeholder="exemple@gmail.com" error={errors.email} />
      <InputField icon={Phone} label="Téléphone" required value={data.tel} onChange={e => set('tel', e.target.value)} placeholder="+221 78 347 61 74" error={errors.tel} />
      <div style={{ gridColumn: '1 / -1' }}>
        <PasswordField label="Mot de passe" required value={data.password} onChange={e => set('password', e.target.value)} error={errors.password} showStrength />
      </div>
      <div style={{ gridColumn: '1 / -1' }}>
        <PasswordField label="Confirmer le mot de passe" required value={data.confirm} onChange={e => set('confirm', e.target.value)} error={errors.confirm} placeholder="Répétez votre mot de passe" />
      </div>
    </div>

  </motion.div>
  );
};

const PW_STRENGTH_LABELS = ['Très faible', 'Faible', 'Moyen', 'Fort', 'Très fort'];
const PW_STRENGTH_COLORS = ['#DC2626', '#F59E0B', '#2E8BFF', '#10B981', '#059669'];
export const pwStrength = (p) => [/.{8,}/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter(r => r.test(p)).length;

const PasswordField = ({ label, required, value, onChange, error, placeholder, showStrength }) => {
  const [show, setShow] = useState(false);
  const s = showStrength ? pwStrength(value) : 0;
  return (
    <Field label={label} required={required} error={error}>
      <div style={{ position: 'relative' }}>
        <Lock size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: C.light, pointerEvents: 'none' }} />
        <input type={show ? 'text' : 'password'} value={value} onChange={onChange} placeholder={placeholder || '••••••••'}
          style={{ ...inputStyle(!!error), paddingLeft: '46px', paddingRight: '46px' }}
          onFocus={e => { e.target.style.borderColor = C.primary; e.target.style.boxShadow = `0 0 0 3px rgba(11,63,191,0.12)`; }}
          onBlur={e => { e.target.style.borderColor = error ? C.error : C.border; e.target.style.boxShadow = 'none'; }} />
        <button type="button" onClick={() => setShow(s => !s)}
          style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: C.light, padding: '4px' }}>
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {showStrength && value && (
        <div style={{ marginTop: '6px' }}>
          <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
            {[0, 1, 2, 3].map(i => (
              <div key={i} style={{ flex: 1, height: '4px', borderRadius: '4px', backgroundColor: i < s ? PW_STRENGTH_COLORS[s] : C.border, transition: 'background-color 0.3s' }} />
            ))}
          </div>
          <span style={{ fontSize: '0.8rem', color: PW_STRENGTH_COLORS[s], fontWeight: 600, fontFamily: SANS }}>{PW_STRENGTH_LABELS[s]}</span>
        </div>
      )}
    </Field>
  );
};

// ─── ÉTAPE 3A — Profil Élève / Parent ────────────────────────────────────────
const Step3Eleve = ({ data, set, errors }) => {
  const isMobile = useIsMobile();
  const toggle = (m) => {
    const cur = data.matieres || [];
    set('matieres', cur.includes(m) ? cur.filter(x => x !== m) : [...cur, m]);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }}>
      <div style={{ marginBottom: '28px' }}>
        <h2 style={{ fontFamily: SERIF, fontSize: isMobile ? '1.8rem' : '2.2rem', color: C.text, margin: '0 0 10px', fontWeight: 700 }}>
          Votre profil élève
        </h2>
        <p style={{ fontSize: '1.05rem', color: C.muted, fontFamily: SANS }}>Ces informations nous aident à vous proposer les meilleurs tuteurs.</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '20px' }}>
          <SelectField icon={GraduationCap} label="Niveau scolaire" required value={data.niveau || ''} onChange={e => set('niveau', e.target.value)} options={NIVEAUX} placeholder="Choisir un niveau" error={errors.niveau} />
          <SelectField icon={MapPin} label="Région" required value={data.region || ''} onChange={e => set('region', e.target.value)} options={REGIONS} placeholder="Votre région" error={errors.region} />
        </div>

        <div>
          <label style={{ fontSize: '0.95rem', fontWeight: 700, color: C.text, fontFamily: SANS, marginBottom: '10px', display: 'block' }}>
            Matières souhaitées <span style={{ color: C.primary }}>*</span>
            {data.matieres?.length > 0 && <span style={{ color: C.primary, fontWeight: 800, marginLeft: '8px' }}>({data.matieres.length} choisie{data.matieres.length > 1 ? 's' : ''})</span>}
          </label>
          <MatieresGrid selected={data.matieres || []} toggle={toggle} />
          {errors.matieres && <span style={{ fontSize: '0.82rem', color: C.error, fontWeight: 600, marginTop: '6px', display: 'block' }}>{errors.matieres}</span>}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '20px' }}>
          <SelectField icon={Users} label="Type de cours" value={data.typeCours || ''} onChange={e => set('typeCours', e.target.value)} options={['En ligne', 'À domicile', 'Les deux']} placeholder="Préférence" />
          <SelectField label="Budget mensuel" value={data.budget || ''} onChange={e => set('budget', e.target.value)} options={['Moins de 20 000 FCFA', '20 000 – 50 000 FCFA', '50 000 – 100 000 FCFA', 'Plus de 100 000 FCFA']} placeholder="Votre budget" />
        </div>
      </div>
    </motion.div>
  );
};

// ─── ÉTAPE 3B — Profil Tuteur ─────────────────────────────────────────────────
const Step3Tuteur = ({ data, set, errors }) => {
  const isMobile = useIsMobile();
  const toggleMatiere = (m) => {
    const cur = data.matieres || [];
    set('matieres', cur.includes(m) ? cur.filter(x => x !== m) : [...cur, m]);
  };
  const toggleNiveau = (n) => {
    const cur = data.niveaux || [];
    set('niveaux', cur.includes(n) ? cur.filter(x => x !== n) : [...cur, n]);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }}>
      <div style={{ marginBottom: '28px' }}>
        <h2 style={{ fontFamily: SERIF, fontSize: isMobile ? '1.8rem' : '2.2rem', color: C.text, margin: '0 0 10px', fontWeight: 700 }}>
          Votre profil tuteur
        </h2>
        <p style={{ fontSize: '1.05rem', color: C.muted, fontFamily: SANS }}>Présentez vos compétences pour attirer les meilleurs élèves.</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '20px' }}>
          <SelectField icon={FileText} label="Diplôme le plus élevé" required value={data.diplome || ''} onChange={e => set('diplome', e.target.value)} options={DIPLOMES} placeholder="Votre diplôme" error={errors.diplome} />
          <SelectField icon={MapPin} label="Région" required value={data.region || ''} onChange={e => set('region', e.target.value)} options={REGIONS} placeholder="Votre région" error={errors.region} />
        </div>

        <div>
          <label style={{ fontSize: '0.95rem', fontWeight: 700, color: C.text, fontFamily: SANS, marginBottom: '10px', display: 'block' }}>
            Matières enseignées <span style={{ color: C.primary }}>*</span>
            {data.matieres?.length > 0 && <span style={{ color: C.primary, fontWeight: 800, marginLeft: '8px' }}>({data.matieres.length} choisie{data.matieres.length > 1 ? 's' : ''})</span>}
          </label>
          <MatieresGrid selected={data.matieres || []} toggle={toggleMatiere} />
          {errors.matieres && <span style={{ fontSize: '0.82rem', color: C.error, fontWeight: 600, marginTop: '6px', display: 'block' }}>{errors.matieres}</span>}
        </div>

        <div>
          <label style={{ fontSize: '0.95rem', fontWeight: 700, color: C.text, fontFamily: SANS, marginBottom: '10px', display: 'block' }}>
            Niveaux enseignés <span style={{ color: C.primary }}>*</span>
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {['Primaire (CI–CM2)', 'Collège (6ème–3ème)', 'Lycée (2nde–Tle)'].map(n => {
              const active = (data.niveaux || []).includes(n);
              return (
                <motion.button key={n} type="button" onClick={() => toggleNiveau(n)} whileTap={{ scale: 0.96 }}
                  style={{ padding: '10px 18px', borderRadius: '100px', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer', fontFamily: SANS, transition: 'all 0.2s', backgroundColor: active ? C.accent : C.surface, border: `2px solid ${active ? C.primary : C.border}`, color: active ? C.primary : C.muted }}>
                  {active && <Check size={12} style={{ display: 'inline', marginRight: '5px' }} />}{n}
                </motion.button>
              );
            })}
          </div>
          {errors.niveaux && <span style={{ fontSize: '0.82rem', color: C.error, fontWeight: 600, marginTop: '6px', display: 'block' }}>{errors.niveaux}</span>}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '20px' }}>
          <InputField icon={Star} label="Tarif horaire (FCFA)" value={data.tarif || ''} onChange={e => set('tarif', e.target.value)} placeholder="ex: 5000" type="number" />
          <SelectField label="Mode de cours" value={data.modeCours || ''} onChange={e => set('modeCours', e.target.value)} options={['En ligne', 'À domicile', 'Les deux']} placeholder="Mode préféré" />
        </div>

        <Field label="Bio (présentation courte)">
          <textarea value={data.bio || ''} onChange={e => set('bio', e.target.value)} rows={3} placeholder="Ex : Professeur certifié avec 5 ans d'expérience, spécialisé en Terminale S..."
            style={{ ...inputStyle(false), resize: 'vertical', lineHeight: 1.6 }}
            onFocus={e => { e.target.style.borderColor = C.primary; e.target.style.boxShadow = `0 0 0 3px rgba(11,63,191,0.12)`; }}
            onBlur={e => { e.target.style.borderColor = C.border; e.target.style.boxShadow = 'none'; }} />
        </Field>
      </div>
    </motion.div>
  );
};

// ─── ÉTAPE 4 — Vérification OTP ──────────────────────────────────────────────
// Saisie du code à 6 chiffres reçu par email/SMS après l'inscription.
// Le champ invisible capte la frappe et met à jour les 6 cases visuelles séparément.
const Step4OTP = ({ email, onVerified }) => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(60);  // décompte avant renvoyer
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (countdown <= 0) return;
    const iv = setInterval(() => setCountdown(c => c > 0 ? c - 1 : 0), 1000);
    return () => clearInterval(iv);
  }, [countdown]);

  const resend = async () => {
    setResending(true); setError('');
    try {
      const data = await api.post('/auth/otp/send', { email });
      if (data.error) { setError(data.error); return; }
      setCountdown(60); setCode('');
    } catch { setError('Erreur lors du renvoi. Réessayez.'); }
    finally { setResending(false); }
  };

  const verify = async () => {
    if (code.length !== 6) { setError('Entrez le code à 6 chiffres'); return; }
    setLoading(true); setError('');
    try {
      const data = await api.post('/auth/otp/verify', { email, code });
      if (data.error) { setError(data.error); return; }
      onVerified(data.token, data.user);
    } catch { setError('Erreur de vérification. Réessayez.'); }
    finally { setLoading(false); }
  };

  // Masquer l'email pour préserver la vie privée tout en restant identifiable
  const maskedEmail = email.replace(/(.{2}).+(@.+)/, '$1***$2');

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }}
      style={{ textAlign: 'center' }}>

      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontFamily: SERIF, fontSize: 'clamp(1.6rem, 4vw, 2.2rem)', color: C.text, margin: '0 0 12px', fontWeight: 700 }}>
          Vérifiez votre email
        </h2>
        <p style={{ fontSize: '1rem', color: C.muted, fontFamily: SANS, lineHeight: 1.6, margin: 0 }}>
          Un code à 6 chiffres a été envoyé à<br />
          <strong style={{ color: C.text }}>{maskedEmail}</strong>
        </p>
      </div>

      {/* Saisie OTP à 6 cases : l'input invisible capte la frappe, les 6 div affichent les chiffres.
          Cette technique évite les problèmes d'UX du champ numérique standard sur mobile. */}
      <div style={{ position: 'relative', marginBottom: '24px', display: 'inline-block', width: '100%' }}>
        <input
          type="text" inputMode="numeric" value={code} autoFocus
          onChange={e => { setCode(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(''); }}
          onKeyDown={e => e.key === 'Enter' && code.length === 6 && verify()}
          style={{ position: 'absolute', inset: 0, opacity: 0, zIndex: 1, cursor: 'text', width: '100%', height: '100%' }}
        />
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', pointerEvents: 'none' }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} style={{
              width: '52px', height: '64px', borderRadius: '14px', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              border: `2.5px solid ${i === code.length ? C.primary : code[i] ? C.primary : C.border}`,
              backgroundColor: code[i] ? C.accent : C.surface,
              fontSize: '2rem', fontWeight: 900, color: C.primary, fontFamily: 'monospace',
              boxShadow: i === code.length ? `0 0 0 3px rgba(11,63,191,0.18)` : 'none',
              transition: 'all 0.15s',
            }}>
              {code[i] || ''}
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', borderRadius: '12px', backgroundColor: '#FEF2F2', border: '1.5px solid #FECACA', marginBottom: '16px' }}>
          <span style={{ color: C.error, fontSize: '0.9rem', fontWeight: 600, fontFamily: SANS }}>{error}</span>
        </div>
      )}

      <motion.button onClick={verify} disabled={loading || code.length !== 6}
        whileHover={!loading && code.length === 6 ? { scale: 1.03, y: -2 } : {}}
        whileTap={!loading && code.length === 6 ? { scale: 0.97 } : {}}
        style={{
          width: '100%', padding: '14px 20px', borderRadius: '14px', border: 'none',
          backgroundColor: (!loading && code.length === 6) ? C.primary : C.border,
          color: '#fff', fontSize: '1.05rem', fontWeight: 700,
          cursor: (!loading && code.length === 6) ? 'pointer' : 'default',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
          boxShadow: (!loading && code.length === 6) ? '0 10px 25px rgba(11,63,191,0.35)' : 'none',
          fontFamily: SANS, marginBottom: '16px', transition: 'all 0.2s',
        }}>
        {loading ? (
          <><div style={{ width: '20px', height: '20px', border: '3px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> Vérification…</>
        ) : (
          <>Vérifier mon compte <CheckCircle2 size={20} /></>
        )}
      </motion.button>

      <button onClick={resend} disabled={countdown > 0 || resending}
        style={{ background: 'none', border: 'none', color: (countdown > 0 || resending) ? C.light : C.primary, fontWeight: 600, fontSize: '0.9rem', cursor: (countdown > 0 || resending) ? 'default' : 'pointer', fontFamily: SANS }}>
        {resending ? 'Envoi…' : countdown > 0 ? `Renvoyer le code (${countdown}s)` : 'Renvoyer le code'}
      </button>
    </motion.div>
  );
};

// ─── ÉTAPE 5 — Succès ─────────────────────────────────────────────────────────
const StepSuccess = ({ role, prenom, onGoHome, onSuccess }) => (
  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease: 'backOut' }}
    style={{ textAlign: 'center', padding: '20px 0' }}>
    <motion.div
      initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, duration: 0.5, ease: 'backOut' }}
      style={{ width: '100px', height: '100px', borderRadius: '50%', backgroundColor: C.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 32px', }}>
      <CheckCircle2 size={56} color={C.primary} />
    </motion.div>

    <h2 style={{ fontFamily: SERIF, fontSize: '2.5rem', color: C.text, margin: '0 0 16px', fontWeight: 700 }}>
      Bienvenue, {prenom} !
    </h2>
    <p style={{ fontSize: '1.15rem', color: C.muted, lineHeight: 1.7, maxWidth: '480px', margin: '0 auto 40px', fontFamily: SANS }}>
      {role === 'tuteur'
        ? "Votre profil tuteur est en cours de validation. Nous vous contacterons dans les 24h. Merci de rejoindre e-Tutorat."
        : "Votre compte est créé ! Vous pouvez maintenant rechercher des tuteurs et commencer vos séances d'apprentissage."
      }
    </p>

    <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
      <motion.button whileHover={{ scale: 1.03, y: -2 }} onClick={onSuccess}
        style={{ padding: '1.1rem 2.4rem', borderRadius: '999px', border: 'none', backgroundColor: C.primary, color: '#fff', fontSize: '1.1rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: '0 10px 25px rgba(11,63,191,0.35)', fontFamily: SANS }}>
        {role === 'tuteur' ? 'Accéder à mon dashboard' : 'Trouver un tuteur'} <ArrowRight size={20} />
      </motion.button>
      <motion.button whileHover={{ scale: 1.03, y: -2 }} onClick={onGoHome}
        style={{ padding: '1.1rem 2.4rem', borderRadius: '999px', border: `2px solid ${C.primary}`, backgroundColor: 'transparent', color: C.primary, fontSize: '1.1rem', fontWeight: 700, cursor: 'pointer', fontFamily: SANS }}>
        Retour à l'accueil
      </motion.button>
    </div>

  </motion.div>
);

// ─── VALIDATION côté client ───────────────────────────────────────────────────
// Appliquée avant chaque clic "Continuer" pour donner un retour immédiat sans appel API.
// La validation serveur (Zod) reste la source de vérité ultime.
export const validate = (step, role, info, profile) => {
  const errs = {};
  if (step === 2) {
    if (!info.prenom.trim()) errs.prenom = 'Le prénom est requis';
    if (!info.nom.trim()) errs.nom = 'Le nom est requis';
    if (!info.email.trim() || !/\S+@\S+\.\S+/.test(info.email)) errs.email = 'Email invalide';
    if (!info.tel.trim()) errs.tel = 'Le téléphone est requis';
    if (!info.password || info.password.length < 8) errs.password = 'Minimum 8 caractères';
    if (info.password !== info.confirm) errs.confirm = 'Les mots de passe ne correspondent pas';
  }
  if (step === 3) {
    if (role === 'eleve') {
      if (!profile.niveau) errs.niveau = 'Choisissez un niveau';
      if (!profile.region) errs.region = 'Choisissez une région';
      if (!profile.matieres?.length) errs.matieres = 'Choisissez au moins une matière';
    } else {
      if (!profile.diplome) errs.diplome = 'Choisissez un diplôme';
      if (!profile.region) errs.region = 'Choisissez une région';
      if (!profile.matieres?.length) errs.matieres = 'Choisissez au moins une matière';
      if (!profile.niveaux?.length) errs.niveaux = 'Choisissez au moins un niveau';
    }
  }
  return errs;
};

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────────
// Orchestre les 5 étapes : 1=rôle, 2=infos, 3=profil spécifique, 4=OTP, 5=succès.
// savedToken/savedUser sont stockés temporairement entre l'étape 4 (OTP) et le succès (5)
// pour passer les credentials à onSuccess sans refaire un appel API.
export default function InscriptionPage({ onGoHome, onSuccess, onGoConnexion }) {
  const isMobile = useIsMobile();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState(null);
  const [info, setInfo] = useState({ prenom: '', nom: '', email: '', tel: '', password: '', confirm: '' });
  const [profile, setProfile] = useState({});
  const [errors, setErrors] = useState({});
  const [savedUser, setSavedUser] = useState(null);   // stocké après vérification OTP
  const [savedToken, setSavedToken] = useState(null); // idem
  const [loading, setLoading] = useState(false);
  const [slowLoading, setSlowLoading] = useState(false); // message cold start après 5s
  const [submitError, setSubmitError] = useState(null);

  // Helpers qui effacent l'erreur du champ modifié pour un retour UX immédiat
  const setI = (k, v) => { setInfo(p => ({ ...p, [k]: v })); setErrors(e => ({ ...e, [k]: undefined })); };
  const setP = (k, v) => { setProfile(p => ({ ...p, [k]: v })); setErrors(e => ({ ...e, [k]: undefined })); };

  const next = async () => {
    if (step === 1 && !role) return;
    const errs = validate(step, role, info, profile);
    if (Object.keys(errs).length) { setErrors(errs); return; }

    if (step === 3) {
      setLoading(true);
      setSubmitError(null);
      const slowTimer = setTimeout(() => setSlowLoading(true), 5000);
      try {
        const body = {
          prenom: info.prenom, nom: info.nom, email: info.email,
          password: info.password, role, tel: info.tel,
          ...(role === 'eleve'
            ? { niveau: profile.niveau, region: profile.region, matieres: profile.matieres || [], typeCours: profile.typeCours, budget: profile.budget }
            : { region: profile.region, diplome: profile.diplome, matieres: profile.matieres || [], niveaux: profile.niveaux || [], tarif: profile.tarif ? Number(profile.tarif) : undefined, modeCours: profile.modeCours, bio: profile.bio }
          ),
        };
        const data = await api.post('/auth/register', body);
        if (data.error) {
          setSubmitError(data.error);
          return;
        }
        // Le backend répond { needsVerification: true } → passer à l'étape OTP (step 4)
      } catch {
        setSubmitError('Erreur de connexion au serveur. Réessayez.');
        return;
      } finally {
        clearTimeout(slowTimer);
        setLoading(false);
        setSlowLoading(false);
      }
    }

    setErrors({});
    setStep(s => s + 1);
  };

  const back = () => { setErrors({}); setStep(s => s - 1); };

  const canNext = step === 1 ? !!role : true;

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'minmax(320px, 5fr) 7fr', backgroundColor: C.surface, fontFamily: SANS }}>
      <style>{` *, *::before, *::after { box-sizing: border-box; } @keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {!isMobile && (
        <aside style={{ position: 'sticky', top: 0, height: '100vh', backgroundImage: 'linear-gradient(180deg, rgba(6,26,77,0.55) 0%, rgba(6,26,77,0.15) 40%, rgba(6,26,77,0.85) 100%), url(/img/eleves-joie.webp)', backgroundSize: 'cover', backgroundPosition: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '40px 44px', color: '#fff' }}>
          <img src="/logo-white.png" alt="e-Tutorat" style={{ height: '52px', width: 'auto', alignSelf: 'flex-start', objectFit: 'contain' }} />
          <div>
            <h2 style={{ fontFamily: SERIF, fontSize: 'clamp(1.8rem, 2.6vw, 2.6rem)', lineHeight: 1.1, fontWeight: 700, margin: '0 0 14px', maxWidth: '16ch' }}>
              Un tuteur pour chaque élève.
            </h2>
            <p style={{ fontSize: '1rem', lineHeight: 1.6, opacity: 0.9, margin: 0, maxWidth: '36ch' }}>
              Inscription gratuite, tuteurs vérifiés, cours en ligne ou à domicile partout au Sénégal.
            </p>
          </div>
        </aside>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', minWidth: 0 }}>
        <header style={{ padding: isMobile ? '18px 20px' : '24px 48px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {isMobile
            ? <img src="/logo.png" alt="e-Tutorat" style={{ height: '40px', width: 'auto', objectFit: 'contain' }} />
            : <button onClick={onGoHome} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', cursor: 'pointer', color: C.muted, fontSize: '0.95rem', fontWeight: 600, fontFamily: SANS, padding: 0 }}>
                <ArrowLeft size={18} /> Accueil
              </button>}
          <div style={{ fontSize: '0.92rem', color: C.light }}>
            {!isMobile && 'Déjà inscrit ? '}
            <button onClick={onGoConnexion} style={{ background: 'none', border: 'none', padding: 0, color: C.primary, fontWeight: 700, cursor: 'pointer', fontFamily: SANS, fontSize: 'inherit' }}>Se connecter</button>
          </div>
        </header>

        <main style={{ flex: 1, width: '100%', maxWidth: '600px', margin: '0 auto', padding: isMobile ? '12px 20px 56px' : '24px 48px 72px' }}>
          {step < 5 && <Stepper step={step} />}

          <div>
          <AnimatePresence mode="wait">
            {step === 1 && <Step1 key="s1" role={role} setRole={setRole} />}
            {step === 2 && <Step2 key="s2" data={info} set={setI} errors={errors} />}
            {step === 3 && role === 'eleve' && <Step3Eleve key="s3e" data={profile} set={setP} errors={errors} />}
            {step === 3 && role === 'tuteur' && <Step3Tuteur key="s3t" data={profile} set={setP} errors={errors} />}
            {step === 4 && (
              <Step4OTP key="s4" email={info.email}
                onVerified={(token, user) => { setSavedToken(token); setSavedUser(user); setStep(5); }}
              />
            )}
            {step === 5 && <StepSuccess key="s5" role={role} prenom={info.prenom} onGoHome={onGoHome} onSuccess={() => onSuccess?.(savedToken, savedUser)} />}
          </AnimatePresence>

          {/* Erreur inscription */}
          {submitError && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 18px', borderRadius: '14px', backgroundColor: '#FEF2F2', border: '1.5px solid #FECACA', marginTop: '20px' }}>
              <span style={{ color: '#DC2626', fontSize: '0.9rem', fontWeight: 600, fontFamily: SANS }}>{submitError}</span>
            </div>
          )}

          {/* Navigation buttons */}
          {step < 4 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '32px', paddingTop: '24px', borderTop: `1px solid ${C.border}` }}>
              <button onClick={back} disabled={step === 1}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 4px', border: 'none', backgroundColor: 'transparent', color: C.muted, fontSize: '1rem', fontWeight: 600, cursor: step === 1 ? 'default' : 'pointer', fontFamily: SANS, opacity: step === 1 ? 0 : 1 }}>
                <ArrowLeft size={18} /> Précédent
              </button>

              <button onClick={next} disabled={loading || !canNext}
                style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 30px', borderRadius: '100px', border: 'none', backgroundColor: canNext && !loading ? C.primary : C.border, color: '#fff', fontSize: '1.02rem', fontWeight: 700, cursor: canNext && !loading ? 'pointer' : 'default', fontFamily: SANS, transition: 'background-color 0.2s' }}>
                {step === 3 && loading
                  ? <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '20px', height: '20px', border: '3px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> Création…
                      </div>
                      {slowLoading && <span style={{ fontSize: '0.78rem', opacity: 0.85, fontWeight: 500 }}>Le serveur démarre, encore quelques secondes…</span>}
                    </div>
                  : <>{step === 3 ? 'Créer mon compte' : 'Continuer'} <ArrowRight size={20} /></>
                }
              </button>
            </div>
          )}
          </div>
        </main>
      </div>
    </div>
  );
}
