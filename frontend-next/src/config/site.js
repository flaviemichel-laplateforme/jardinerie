/**
 * Identité du site, écrite à UN seul endroit : toutes les pages la lisent ici.
 *
 * Que mettre où ?
 * - ici : ce qui est public et identique partout (nom, coordonnées, informations légales) ;
 * - dans .env : ce qui change entre le local et la production (adresses), et les secrets ;
 * - couleurs : theme.mjs, à côté.
 *
 * Les e-mails sont envoyés par l'API, qui a son propre fichier : backend/src/Core/SiteConfig.php.
 * Le nom et l'adresse de contact doivent y être identiques.
 */
export const site = {
  name: 'La Jardinerie',
  title: 'La Jardinerie — Végétaux & Jardinage',
  description:
    "La Jardinerie : vente en ligne de végétaux et d'articles de jardinage, avec fiches techniques détaillées et conseils personnalisés pour choisir la plante adaptée à votre intérieur.",
  // Titre principal de l'accueil (lu par Google et les lecteurs d'écran)
  homeHeading: 'La Jardinerie : végétaux et articles de jardinage en ligne',
  footerText:
    'Votre spécialiste en végétaux et aménagement paysager. Nous vous accompagnons dans la création et l’entretien de vos espaces verts depuis 2026.',

  // À REMPLACER avant l'ouverture : ces coordonnées sont fictives, l'adresse e-mail n'existe pas.
  contact: {
    email: 'contact@lajardinerie.fr',
    phone: '02 40 00 00 00',
    street: '12 rue des Serres',
    postalCode: '44000',
    city: 'Nantes',
    country: 'France',
  },

  // À REMPLACER avant l'ouverture : informations légales fictives.
  legal: {
    companyName: 'La Jardinerie SARL',
    capital: '10 000 €',
    siret: '000 000 000 00000',
  },
};

/** « 12 rue des Serres, 44000 Nantes, France » */
export const fullAddress = `${site.contact.street}, ${site.contact.postalCode} ${site.contact.city}, ${site.contact.country}`;

/** Adresse publique du site, sans / final. Dépend de l'environnement, donc lue dans .env. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://jardinerie.vercel.app';
