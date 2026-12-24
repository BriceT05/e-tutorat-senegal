# Design System — e-Tutorat Sénégal

Direction : éditorial et photographique, bleu cobalt issu du logo. Peu d'ornements : les photos et la typographie portent le design.

---

## Couleurs

```js
const C = {
  primary: '#0B3FBF',     // Cobalt — boutons, liens, états actifs
  deep: '#061A4D',        // Bleu marine — fonds sombres, calques photo, pied de page
  azure: '#2E8BFF',       // Azur — accent secondaire (étoiles, détails)
  background: '#F5F8FF',  // Fond de page
  surface: '#FFFFFF',     // Cartes, formulaires
  accent: '#E3EDFF',      // Teinte bleue claire — états sélectionnés, avatars
  text: '#0A1B44',        // Titres et corps
  muted: '#3F4F75',       // Texte secondaire
  light: '#65739A',       // Libellés, métadonnées
  border: '#D5E1F8',      // Traits et bordures
  error: '#DC2626',
};
```

Les couleurs sémantiques (vert confirmé `#DCFCE7`/`#166534`, ambre en attente `#FEF3C7`/`#B45309`, rouge refusé `#FEE2E2`/`#991B1B`) restent inchangées.

---

## Typographie

Polices auto-hébergées via `@fontsource-variable` (importées dans `main.jsx`) :

- Titres : `"Bricolage Grotesque Variable"`, poids 700
- Corps, boutons, formulaires : `"Figtree Variable"`

Titres en une seule couleur : pas de mot en italique ni de couleur d'accent au milieu d'un titre. Pas de majuscules espacées pour les libellés.

---

## Mise en page

- Largeur max du contenu : 1400 px, marges horizontales 5 %
- Photos plein cadre avec calque bleu marine (dégradé du plus opaque au plus transparent) sous le texte blanc
- Pages d'authentification : écran partagé, photo à gauche (masquée sur mobile), formulaire sans carte à droite
- Cartes : bordure `C.border`, rayon 16 px, pas d'ombre portée ; au survol, la bordure passe à `C.primary`

---

## Composants

- **Bouton principal :** pilule `C.primary`, texte blanc, sans ombre. Variante claire (fond blanc) sur photo, variante contour sur fond sombre.
- **Avatars :** pastille ronde `C.accent` avec les initiales en `C.primary` si l'utilisateur n'a pas de photo.
- **Étapes :** barre de progression fine plus « Étape x sur y ». Les nombres ne servent que pour de vraies séquences (« Trois étapes »).
- **Icônes :** lucide-react, uniquement fonctionnelles (flèche, menu, fermer, recherche). Ni emoji, ni icône dans une pastille colorée.

---

## Images

Photos Pexels (licence libre) en WebP dans `public/img/`. Auteur et lien de chaque photo : `public/img/CREDITS.md`. Logo : `public/logo.png` (fond transparent) et `public/logo-white.png` (sur fonds sombres).

---

## Mouvement

Sobre : une apparition en fondu au chargement du hero et un fondu léger des sections au défilement. Pas d'animation de survol sur toutes les cartes.

---

## Ton

Français, direct et chaleureux. Des verbes simples (« Trouver un tuteur », « Devenir tuteur »). Pas d'emoji dans l'interface.
