/**
 * Couleurs du site. Lues par tailwind.config.mjs (classes bg-jardinerie-primary, text-jardinerie-text…) et par les
 * composants extérieurs à Tailwind (notifications, formulaire Stripe).
 * Après un changement, revérifier les contrastes : 4,5:1 minimum pour du texte (RGAA).
 */
export const colors = {
  primary: '#027148', // Vert foncé (boutons, en-tête nav)
  text: '#505F40',    // Vert olive (titres, textes)
  bg: '#EDF0E2',      // Beige très clair (fond général)
  brown: '#A98A7D',   // Marron (trop clair pour du texte)
  sand: '#DFD3C3',    // Beige foncé
  light: '#F0ECE2',   // Blanc cassé
};
