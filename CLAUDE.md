# CLAUDE.md — La Jardinerie

Boutique en ligne de végétaux et d'articles de jardinage. Deux exigences passent avant toute nouvelle fonctionnalité : **l'accessibilité (RGAA)** et **le référencement (SEO)**.

## Projet

| Dossier | Rôle |
|---|---|
| `frontend-next/` | **Nouveau site** (Next.js App Router, JavaScript, Tailwind 3). Tout le nouveau travail d'interface se fait ici. |
| `frontend/` | Ancien site (React + Vite), encore en production jusqu'à la bascule. Corrections urgentes seulement. |
| `backend/` | API PHP orientée objet : Controllers → Services → Models, AltoRouter, PDO. |
| `database/` | Schéma, données de départ et `migrations/`. |

- Avant de coder dans `frontend-next/`, lire `frontend-next/AGENTS.md` et la page utile de `frontend-next/node_modules/next/dist/docs/` : cette version de Next.js diffère des précédentes.
- Installation, déploiement et règles de sécurité détaillées : `README.md`.

## Méthode de travail

1. Partir de `dev` à jour, sur une branche dédiée (`feat-…`, `fix-…`, `docs-…`). Une PR = un sujet, toujours vers `dev`. `main` ne reçoit que `dev`.
2. Lire le code existant et réutiliser ses composants, services et constantes avant d'en créer.
3. Choisir la solution la plus simple qui répond au besoin. Ni dépendance ni refactorisation non demandée : les proposer.
4. Vérifier (voir plus bas), puis dire ce qui a été testé, ce qui ne l'a pas été et ce qui a échoué.
5. **Ne jamais commiter, pousser, ouvrir ou merger une PR, ni toucher à la production sans accord explicite.**

Messages de commit en français : `feat(Next): …`, `fix(API): …`, `test(API): …`, `docs: …`.

Expliquer les choix point par point, en français simple.

## Configuration : où mettre une valeur

- **Identité du site** (nom, coordonnées, informations légales) : `frontend-next/src/config/site.js`, et `backend/src/Core/SiteConfig.php` pour les e-mails. Garder le nom et l'adresse de contact identiques dans les deux.
- **Couleurs** : `frontend-next/src/config/theme.mjs`.
- **`.env`** : uniquement ce qui change selon l'environnement, et les secrets.
- Ne jamais réécrire ces valeurs en dur dans une page ou un e-mail.

## Commandes

```bash
docker compose up -d                                   # API :8000, phpMyAdmin :8080 (depuis la racine)
cd frontend-next && npm run dev                        # nouveau site : http://localhost:3000
cd frontend-next && npm run lint
cd frontend-next && npm run build
docker compose exec api vendor/bin/phpunit --exclude-group integration
docker compose exec api vendor/bin/phpunit --group integration   # RATE_LIMIT_DISABLED=true dans backend/.env
MSYS_NO_PATHCONV=1 sh scripts/verifier-php81.sh        # compatibilité PHP de la production
```

## Accessibilité : RGAA (obligatoire)

Objectif : **100 % des critères applicables du RGAA 4.1.2, niveaux A et AA**, sur toutes les pages, administration comprise. Référence : https://accessibilite.numerique.gouv.fr. Vérifier si une version plus récente est entrée en vigueur avant un audit.

**Structure**
- HTML natif d'abord (`button`, `a`, `label`, `table`, `details`) ; ARIA seulement si le HTML ne suffit pas. Un lien navigue, un bouton agit.
- Un seul `h1` par page, titres sans saut de niveau, repères `header`, `nav`, `main`, `footer`.
- Lien d'évitement « Aller au contenu » en premier élément focalisable de chaque page.
- `<title>` unique et précis ; `lang="fr"`, et `lang` sur les passages dans une autre langue (`lang="la"` pour les noms latins).

**Clavier et focus**
- Tout s'utilise au clavier, dans un ordre logique et sans piège. Focus toujours visible.
- Fenêtre modale : focus placé dedans, retenu dedans, fermeture par Échap, puis retour sur l'élément déclencheur.

**Couleurs et affichage**
- Contraste minimum : 4,5:1 pour le texte, 3:1 pour le grand texte (24 px, ou 18,5 px gras), les icônes utiles et les bords de champs.
- Utilisables pour du texte sur fond clair : `jardinerie-primary` et `jardinerie-text` **sans transparence**. `jardinerie-brown`, `gray-400` et `red-500` sont trop clairs pour du texte courant.
- La couleur n'est jamais la seule façon de donner une information.
- Lisible avec un zoom à 200 % et sur 320 px de large sans défilement horizontal. Respecter `prefers-reduced-motion`.

**Images et formulaires**
- `alt` utile pour une image informative, `alt=""` pour une image décorative. Un bouton à icône seule a un nom accessible.
- Chaque champ a un `label` visible ; les groupes de cases ou de boutons radio utilisent `fieldset` et `legend`. Mettre `autocomplete` sur les données personnelles.
- Les erreurs sont en texte, expliquent comment corriger, et sont reliées au champ (`aria-describedby`, `aria-invalid`).
- Les changements dynamiques (panier, filtres, chargement, erreurs) sont annoncés avec `role="status"` ou `role="alert"`.

Un outil automatique ne détecte qu'une partie des défauts : toujours compléter par un test au clavier, et par un lecteur d'écran (NVDA) pour les parcours importants. Ne jamais écrire que le site est « conforme RGAA » sans audit. La page de déclaration d'accessibilité doit refléter le résultat réel.

## SEO (obligatoire)

**Chaque page publique**
- Contenu principal rendu côté serveur, présent dans le HTML. `'use client'` seulement pour les parties interactives.
- `metadata` ou `generateMetadata` : titre unique (environ 60 caractères), description unique (environ 155), adresse canonique, Open Graph.
- Un `h1` qui décrit la page, des liens internes en vrais `<a href>` avec un texte explicite.
- Données structurées JSON-LD exactes et visibles aussi dans la page (`Product`, `BreadcrumbList`…). Ne jamais inventer d'avis, de note ou de stock.
- Ajout au `sitemap.js`.

**Règles techniques**
- Adresses courtes et lisibles (`/produit/12-monstera-deliciosa`) ; redirection permanente (308) quand une adresse change.
- Une page introuvable renvoie un vrai code 404, jamais une page 200.
- Compte, panier, commande et administration : `noindex`. Les combinaisons de filtres ne doivent pas créer de pages en double (canonique vers le catalogue).
- **`SITE_INDEXABLE` reste à `false` jusqu'à la bascule** : l'activer avant créerait du contenu dupliqué avec l'ancien site.

**Performance (Core Web Vitals)** : LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1.
- Images en WebP ou AVIF, avec dimensions réservées. `loading="lazy"` hors du premier écran, jamais sur l'image principale.
- Limiter le JavaScript envoyé au navigateur et les scripts tiers.

En cas de conflit, l'accessibilité et la clarté pour le visiteur passent avant une optimisation SEO.

## API, base de données et sécurité

- **PHP 8.1 en production** (8.5 en local) : aucune syntaxe de PHP 8.2 ou plus.
- **MariaDB 5.5 en production** (MySQL 8 en local) : pas de fonctions JSON, de CTE ni de fonctions de fenêtre ; `TIMESTAMP` et non `DATETIME` avec `DEFAULT CURRENT_TIMESTAMP`.
- Migrations additives, dans un nouveau fichier daté. Mettre aussi à jour `script-jardinerie.sql`. En production : sauvegarde, migration, puis code.
- Requêtes préparées uniquement. Valider toutes les entrées côté serveur, même si l'interface le fait déjà.
- Prix, stock, TVA et livraison sont toujours recalculés par l'API. La commande n'est créée que par le webhook Stripe.
- Tout changement de stock passe par `StockMovementModel`.
- L'ancien site utilise la même API : ne pas changer une réponse existante, ajouter une version (`?v=2`).
- Ne jamais afficher ni commiter un secret (`.env`, `secrets/`). Toute nouvelle variable est documentée dans `.env.example`.
- Données personnelles : collecter le minimum, ne rien écrire de personnel dans les journaux (RGPD).

## Terminé, c'est quand…

- [ ] Le besoin est couvert, y compris les cas vide, chargement et erreur.
- [ ] `npm run lint` et `npm run build` passent (site), ou PHPUnit et le contrôle PHP 8.1 (API). Un changement de l'API a ses tests.
- [ ] Testé dans le navigateur à 320 px, 768 px et sur ordinateur, sans erreur dans la console.
- [ ] Accessibilité : clavier, focus, contrastes, zoom à 200 % et noms accessibles vérifiés.
- [ ] SEO : titre, description, canonique, `h1`, HTML serveur et code HTTP vérifiés pour chaque page publique touchée.
- [ ] `README.md` et `.env.example` à jour si nécessaire.
- [ ] Ce qui n'a pas pu être vérifié est écrit dans la PR.
