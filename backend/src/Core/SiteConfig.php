<?php

namespace App\Core;

/**
 * Identité du site utilisée par l'API (e-mails envoyés aux clients), écrite à UN seul endroit.
 *
 * Le site a son propre fichier : frontend-next/src/config/site.js. Le nom, l'adresse de contact et la couleur
 * doivent y être identiques (couleur : theme.mjs).
 * Les secrets et ce qui change entre le local et la production restent dans le .env.
 */
final class SiteConfig
{
    public const NAME = 'La Jardinerie';

    /** Sous-titre affiché en tête de l'e-mail de commande */
    public const TAGLINE = 'Plantes & Produits de jardinage';

    /** À REMPLACER avant l'ouverture : cette adresse n'existe pas encore */
    public const CONTACT_EMAIL = 'contact@lajardinerie.fr';

    /** Couleur principale des e-mails (en-tête, boutons, liens) */
    public const COLOR_PRIMARY = '#027148';
}
