# Jardinerie — E-commerce

Plateforme e-commerce dédiée à la vente de végétaux et d'articles de jardinage, développée dans le cadre du Titre Professionnel Développeur Web et Web Mobile (DWWM).

## Liens

| Ressource                              | URL                                                                    |
| -------------------------------------- | ---------------------------------------------------------------------- |
| Application en ligne (Front-end)       | https://jardinerie.vercel.app                                          |
| API (Back-end, production)             | https://flavie-michel.students-laplateforme.io/jardinerie/api/products |
| Collection Postman (documentation API) | https://documenter.getpostman.com/view/52030770/2sBYApzZC4             |

## Stack technique

- **Front-end** : React (Vite), Tailwind CSS
- **Back-end** : PHP natif orienté objet (MVC), AltoRouter
- **Base de données** : MySQL, via PDO
- **Paiement** : Stripe
- **Emails transactionnels** : Brevo (API, appelée en cURL natif, sans SDK)
- **Environnement** : Docker (API + MySQL + phpMyAdmin)

## Prérequis

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Node.js](https://nodejs.org/) (v18 ou supérieur) et npm, pour le front-end
- Git

## Installation en local

### 1. Cloner le dépôt

```
git clone <url-du-depot>
cd jardinerie-ecommerce
```

### 2. Créer les secrets Docker

Ces fichiers contiennent les mots de passe MySQL et ne sont jamais versionnés :

```
mkdir secrets
echo "votre_mot_de_passe" > secrets/db_password.txt
echo "votre_mot_de_passe_root" > secrets/db_root_password.txt
```

### 3. Configurer les variables d'environnement

Trois fichiers `.env` sont nécessaires, chacun à copier depuis son modèle `.env.example` correspondant, puis à compléter :

| Fichier         | Rôle                                                                           |
| --------------- | ------------------------------------------------------------------------------ |
| `.env` (racine) | Lu par `docker compose` pour configurer les conteneurs (ports, nom de la base) |
| `backend/.env`  | Lu par l'API PHP (connexion base de données, clé JWT, clés Stripe et Brevo)    |
| `frontend/.env` | Lu par Vite (URL de l'API, clé publique Stripe)                                |

```
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Complétez ensuite chaque fichier avec vos propres valeurs (ports, identifiants de base de données, clés API Stripe/Brevo).

### 4. Lancer le Back-end (Docker)

```
docker compose up -d
```

Cette commande démarre trois conteneurs :

- l'API PHP (Apache), accessible sur le port défini par `API_PORT`
- la base de données MySQL
- phpMyAdmin, accessible sur `http://localhost:8080`

### 5. Lancer le Front-end

```
cd frontend
npm install
npm run dev
```

L'application est alors accessible sur `http://localhost:5173`.

> **Migration en cours :** une nouvelle version du front-end en Next.js (meilleur référencement) est construite dans `frontend-next/`,
> à côté de celle-ci. Voir `frontend-next/README.md`. L'application ci-dessus reste celle déployée en production.

## Changer le nom, les coordonnées ou les couleurs du site

| Quoi | Fichier |
|---|---|
| Nom, description, coordonnées, informations légales (nouveau site) | `frontend-next/src/config/site.js` |
| Couleurs (nouveau site) | `frontend-next/src/config/theme.mjs` |
| Nom, adresse de contact et couleur des e-mails | `backend/src/Core/SiteConfig.php` |
| Nom et adresse de l'expéditeur des e-mails | `MAIL_FROM_NAME` et `MAIL_FROM_EMAIL` dans `backend/.env` |

Le logo est dans `frontend-next/src/assets/img/Logo.png`. L'ancien site (`frontend/`) n'utilise pas ces fichiers.
**Les coordonnées actuelles sont fictives : à remplacer avant l'ouverture.**

## Tests automatisés (back-end)

```
docker compose exec api vendor/bin/phpunit
```

Les tests d'**intégration** (groupe `integration` : API admin) envoient de vraies requêtes HTTP à l'API locale et utilisent la base locale. Prérequis : les conteneurs tournent, et `RATE_LIMIT_DISABLED=true` dans `backend/.env` (sinon les connexions répétées des tests sont limitées). Chaque classe crée ses propres comptes et données préfixés `zz-tadm-` et les supprime à la fin. Pour ne lancer qu'eux, ou seulement les autres :

```
docker compose exec api vendor/bin/phpunit --group integration
docker compose exec api vendor/bin/phpunit --exclude-group integration
```

Pour générer un rapport de couverture de code, consultable ensuite via `backend/coverage/index.html` :

```
docker compose exec api vendor/bin/phpunit --coverage-html coverage
```

## Déploiement

L'application est déployée en production sur deux infrastructures distinctes : le Front-end sur Vercel (intégration continue), le Back-end et la base de données sur un serveur Plesk (transfert manuel).

### Front-end (Vercel)

Le dépôt GitHub est connecté à Vercel. Chaque push sur la branche `main` déclenche automatiquement un build (`npm run build`) et une mise en production, sans intervention manuelle.

Variables d'environnement à configurer dans le tableau de bord Vercel (Project Settings → Environment Variables) :

| Variable                 | Rôle                                                             |
| ------------------------ | ---------------------------------------------------------------- |
| `VITE_API_BASE_URL`      | URL du Back-end en production (ex : `https://api.mondomaine.fr`) |
| `VITE_STRIPE_PUBLIC_KEY` | Clé publique Stripe                                              |

Le fichier `frontend/vercel.json` configure une redirection de toutes les routes vers `index.html` :

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

Cette règle est indispensable pour une Single Page Application : sans elle, toute URL profonde demandée directement (rafraîchissement de page, lien partagé, retour de redirection Stripe après paiement) renvoie une erreur 404, faute de fichier correspondant côté serveur.

### Back-end (Plesk)

Le Back-end n'est pas connecté à un système de déploiement continu. Les fichiers sont transférés manuellement via **FileZilla** (client FTP/SFTP), un choix cohérent avec un hébergement mutualisé sans Docker.

1. Connexion au serveur via FileZilla, avec les identifiants FTP fournis par Plesk.
2. Transfert de l'arborescence `backend/` (contrôleurs, services, modèles, dossier `vendor/`) vers `httpdocs/` sur le serveur.
3. Configuration de la racine du document (Document Root) sur `backend/public/`, pour n'exposer publiquement que le point d'entrée de l'API.
4. Création du fichier `.env` de production directement sur le serveur (jamais versionné), avec les valeurs réelles de :

```
APP_ENV=production
DB_HOST=...
DB_PORT=3306
DB_NAME=...
DB_USER=...
DB_PASSWORD=...
JWT_SECRET=...
ALLOWED_ORIGINS=https://jardinerie.vercel.app,https://jardinerie-next.vercel.app
STRIPE_SECRET_KEY=...
STRIPE_WEBHOOK_SECRET=...
BREVO_API_KEY=...
MAIL_FROM_EMAIL=...
MAIL_FROM_NAME="La Jardinerie"
MAIL_TAG=jardinerie
FRONTEND_URL=https://mondomaine.vercel.app
```

**`JWT_SECRET`** signe les jetons de connexion : quiconque la connaît peut se faire passer pour n'importe quel utilisateur, administrateur compris. Elle doit faire **32 caractères au minimum**, être propre à la production (jamais la valeur d'exemple de `.env.example`, qui est publique : l'API refuse de démarrer avec elle en production) et rester secrète. Génération : `php -r "echo bin2hex(random_bytes(32));"`. La changer déconnecte tous les utilisateurs, sans autre conséquence.

**`ALLOWED_ORIGINS`** liste les sites autorisés à appeler l'API avec le cookie de session (séparés par des virgules, sans `/` final). Un site absent de la liste ne reçoit aucun en-tête CORS et ses requêtes qui modifient des données sont refusées (403). À mettre à jour pour tout nouveau domaine.

**`COOKIE_SAMESITE`** (facultatif) : `None` par défaut en production, car l'ancien front-end est sur un autre domaine. À passer à `Lax` quand le navigateur ne parle plus qu'au site (relais Next.js) : le cookie ne part alors plus lors d'une requête POST venue d'un autre site.

Une valeur contenant un espace (comme `MAIL_FROM_NAME`) doit être **entre guillemets** : sans eux, tout le fichier `.env` devient illisible et l'API ne démarre plus.

`MAIL_FROM_EMAIL` doit être un expéditeur **vérifié** dans Brevo (Paramètres, Expéditeurs, domaine, IP). Si une de ces variables est absente, les e-mails ne partent pas (l'erreur est journalisée), mais les commandes et les comptes restent créés.

5. Import de la base de données via phpMyAdmin (intégré à Plesk) : d'abord le script de structure, puis le script de données.
6. Activation d'un certificat SSL (Let's Encrypt) sur le domaine, avec redirection automatique HTTP → HTTPS.
7. Configuration d'un webhook Stripe pointant vers `https://<domaine-back-end>/api/webhooks/stripe`, écoutant l'événement `payment_intent.succeeded` — indispensable, car c'est ce webhook (et non la page de confirmation) qui déclenche la création de la commande en base de données.

### Version de PHP

| Environnement | Version | Remarque |
|---|---|---|
| Docker (local) | **8.5** (`PHP_VERSION` dans `docker-compose.yml` ou en variable d'environnement) | Les tests (PHPUnit 12) exigent PHP 8.3 minimum |
| Production (Plesk étudiant) | **8.1** | Plus supportée par php.net (plus de correctifs de sécurité) ; l'hébergement ne permet pas de la changer |

Tant que la production reste en PHP 8.1, le code ne doit utiliser aucune nouveauté de PHP 8.2 ou plus récent (classes `readonly`, constantes typées, `json_validate`…) : il passerait les tests en local mais ferait planter le site une fois déployé. **Avant chaque déploiement**, lancer le contrôle qui lit tout le backend avec PHP 8.1 :

```
MSYS_NO_PATHCONV=1 sh scripts/verifier-php81.sh
```

Un changement d'hébergement vers un serveur en PHP 8.3 ou plus récent est à prévoir. Calendrier officiel : https://www.php.net/supported-versions.php

### Migrations de la base de données

Les changements de structure sont dans `database/migrations/` (un fichier par lot, daté). Pour la production, **dans cet ordre** : sauvegarde de la base (phpMyAdmin → Exporter), exécution **une seule fois** du fichier de migration (onglet SQL ; retirer la ligne `USE` si le nom de la base diffère), **puis** envoi des fichiers PHP du lot par FileZilla. Le code d'un lot qui modifie la base ne doit jamais être envoyé avant sa migration : il demanderait des colonnes qui n'existent pas encore. Les migrations sont additives (elles ne suppriment rien), donc l'ancien code continue de fonctionner entre la migration et l'envoi des fichiers.

Exception, **à ne lancer que le jour de la bascule vers le nouveau site** : `2026-11-sols-nettoyage.sql` supprime les anciens critères « Sol … ». Jusque-là, la nature et le pH du sol vivent dans leurs propres tables (`soil_types`, `soil_ph`, migration `2026-11-sols.sql`) **et** l'API tient à jour les anciens critères (`SoilLegacy`), dont l'ancien site a encore besoin pour ses filtres. `GET /api/filters?v=2` et `GET /api/products/{id}?v=2` donnent la réponse du nouveau site (sols séparés des critères) ; sans `v=2`, la réponse ne change pas.

### Sécurité de l'API

- **Requêtes qui modifient des données** (POST, PUT, PATCH, DELETE) : l'en-tête `Origin` doit être un site autorisé et le corps doit être du JSON (`RequestGuard`), ce qui bloque le CSRF même avec un cookie `SameSite=None`. Exceptions : le webhook Stripe (signé) et l'envoi d'image (multipart, origine contrôlée).
- **Jetons de connexion** (`JwtHelper`) : algorithme `HS256` imposé, émetteur, date d'émission et expiration obligatoires, secret d'au moins 32 caractères.
- **Mots de passe** (`PasswordPolicy`) : 8 à 72 caractères, majuscule, minuscule, chiffre et symbole, refus des mots de passe courants (même déguisés : `P@ssw0rd!`) et de ceux qui contiennent l'adresse e-mail ; bcrypt coût 12, recalculé automatiquement à la connexion pour les anciens comptes.
- **Erreurs** : une erreur imprévue renvoie un JSON générique ; le détail reste dans le journal du serveur. Les routes `/api/test*` n'existent qu'en développement.
- **Entrées** : tout champ doit être du texte de longueur raisonnable (`Input`) ; les adresses e-mail sont normalisées en minuscules.
- **Sessions révocables** (`SessionGuard`, `AuthMiddleware`) : à chaque requête, le jeton est confronté au compte en base. Le rôle vient de la base, et la « version de session » (`users.token_version`) est incrémentée à chaque changement de mot de passe, de rôle ou d'adresse et à l'anonymisation : tous les jetons émis avant deviennent inutilisables, même s'ils sont signés et non expirés.
- **Jetons de vérification et de réinitialisation** (`AccountTokenModel`) : stockés sous forme d'empreinte SHA-256 (la valeur en clair n'existe que dans l'e-mail), un nouveau lien annule les précédents, un lien utilisé annule tous ceux de même usage.
- **Pas d'énumération de comptes** : la connexion prend le même temps que le compte existe ou non, l'inscription et « mot de passe oublié » répondent la même chose dans les deux cas (le propriétaire d'une adresse déjà inscrite est prévenu par e-mail). Les e-mails partent après la réponse (`DeferredWork`), donc la durée de la réponse ne dépend pas de leur envoi.
- **Changement d'adresse e-mail** : le mot de passe actuel est exigé, un lien de confirmation part vers la **nouvelle** adresse, l'ancienne est prévenue, et l'adresse ne change qu'après le clic (les sessions sont alors fermées).
- **E-mails de sécurité** : alerte à chaque changement de mot de passe ou d'adresse.
- **Limitation des tentatives** (`RateLimiter`, `LoginThrottle`, table `rate_limits`) : connexion bloquée après 5 échecs en 15 min pour un même e-mail depuis une même IP (20 par e-mail et 30 par IP au total), même avec le bon mot de passe ; réponse `429` avec `Retry-After`. Inscription, « mot de passe oublié », réinitialisation, liens de vérification, changement de mot de passe et d'adresse ont aussi leurs plafonds. Un succès remet le compteur à zéro. Si la base est indisponible, la limitation s'ouvre (elle n'empêche jamais de se connecter). `RATE_LIMIT_DISABLED=true` n'est lu qu'**hors production** (tests locaux).
- **Contrôle anti-robots** (`TurnstileGuard`, Cloudflare Turnstile) : jeton exigé à l'inscription et à « mot de passe oublié », et à la connexion après 3 échecs
  (10 pour un même e-mail ou une même IP) ; sans jeton, même avec le bon mot de passe, la connexion est refusée (403 + `captcha_required`). Un jeton faux est compté
  comme une tentative (donc freiné par la limitation) et journalisé (`turnstile_failed`, sans jeton ni e-mail). Si Cloudflare est injoignable : 503, on ne laisse pas passer.
  **Désactivé tant que `TURNSTILE_SECRET` est vide** : on peut déployer le code avant d'activer ; l'ancien site, qui n'envoie pas de jeton, ne fonctionnerait plus
  pour l'inscription et « mot de passe oublié » une fois la clé renseignée. Clés de test de Cloudflare : voir `backend/.env.example`.
- **IP réelle du visiteur** (`ClientIp`) : derrière le relais Next.js, PHP ne voit que l'IP du relais. `X-Forwarded-For` n'est donc crue que si la requête porte `X-Proxy-Secret` égal à `PROXY_SHARED_SECRET`, ajouté par `frontend-next/src/proxy.js` (celui que enverrait un navigateur est écrasé). Même valeur dans le `.env` de l'API et dans les variables serveur de Vercel ; absente en local, l'adresse de la connexion est utilisée.
- **Envoi d'image** (`AdminUploadService`, `POST /api/admin/upload`) : type lu dans le **contenu** (JPEG, PNG, WebP ; ni SVG, ni GIF, ni WebP animé), 5 Mo maximum, dimensions lues **avant** décodage (100 px minimum, 24 mégapixels maximum, et refus si la mémoire de PHP ne suffirait pas), puis image **ré-encodée** par GD en WebP (JPEG si WebP indisponible ; refus 503 sans GD) et ramenée à 1 600 px sur son plus grand côté : seuls les pixels sont gardés (ni script caché, ni métadonnées EXIF ou GPS), les octets reçus ne sont jamais stockés. Nom aléatoire imposé par le serveur, 60 envois par heure et par administrateur. Le dossier `public/uploads/products/` reçoit un `.htaccess` (réécrit s'il diffère) qui y interdit tout script et tout fichier HTML/SVG/JS, et une page `index.html` vide (pas de liste des fichiers). Un produit n'accepte comme image qu'un fichier de ce dossier (ou son image actuelle, inchangée) ; une image remplacée est supprimée du disque si aucun produit ne l'utilise plus.
- **Stock** (`StockMovementModel`, table `stock_movements`) : **chaque** changement de stock y est historisé avec sa variation signée, le stock obtenu, l'auteur ou la commande : vente (webhook Stripe), stock initial à la création, modification depuis la fiche produit (ancien admin, enregistrée comme inventaire), ajustements de l'admin (`POST /api/admin/products/{id}/stock` : réception `restock`, perte `loss` — refusée si le stock deviendrait négatif —, inventaire `inventory` qui fixe le stock). La ligne du produit est verrouillée pendant l'opération (`SELECT … FOR UPDATE`) : deux changements simultanés s'appliquent tous les deux, l'un après l'autre. Historique : `GET /api/admin/stock/movements` (filtres `product_id`, `type`, `from`, `to` ; pagination). Les ajustements sont journalisés (`stock_adjusted`).
- **Journal de sécurité** (`SecurityLog`, table `security_events`) : connexions réussies, échouées et bloquées, changements de mot de passe, d'adresse et de rôle, anonymisations, blocages de limitation, suppressions dans le classement du catalogue (`category_deleted`). L'e-mail y est **haché** (jamais en clair), IP et navigateur sont conservés 12 mois (purge automatique) et effacés à l'anonymisation du compte. Consultation par un administrateur : `GET /api/admin/security-events` (filtres `event`, `user_id`, `email`, `from`, `to` ; pagination `page` / `limit`).

### Paiement (Stripe)

- **Le navigateur n'envoie que des identifiants et des quantités** : prix, TVA, stock et livraison sont relus en base (`CartItemModel::inspect`). Rien n'est ajusté en silence : produit retiré, rupture ou quantité supérieure au stock répondent **409** avec le détail par ligne.
- **Livraison** (`ShippingPolicy`, calcul en centimes) : offerte dès 50,00 € d'articles, sinon 7,90 €. La règle n'existe qu'à cet endroit : montant demandé à Stripe (**articles + livraison**), commande enregistrée, e-mail et résumé du panier l'utilisent.
- **Routes** : `POST /api/cart/summary` (public, 120/h par IP : résumé d'un panier d'après la base), `POST /api/checkout/payment-intent` (connecté, 20/h par client ; les adresses doivent être celles du client ; 20 lignes de 99 unités au maximum), `GET /api/checkout/confirmation?payment_intent=pi_…` (connecté : l'API interroge Stripe, réponse `paid` / `processing` / `failed`, le paiement d'un autre client répond 404), `POST /api/webhooks/stripe` (signé, appelé directement sur l'API, jamais par le relais du site).
- **Carte bancaire uniquement** (`payment_method_types: ['card']`) : la commande est enregistrée avec le moyen « carte », et les moyens différés (Klarna, Bancontact…) renvoient un statut « en cours » que le tunnel ne traite pas. Sans cette ligne, Stripe affiche tous les moyens activés sur le compte.
- **La commande est créée par le webhook** (`payment_intent.succeeded`), jamais par le navigateur. Rejouer l'événement ne crée rien de plus (référence `REF-…` unique, y compris pour deux livraisons simultanées : voir `database/migrations/2026-11-commandes-reference-unique.sql`). Si le montant encaissé diffère du total recalculé, la commande est créée quand même (le client a payé) et l'écart est journalisé (`payment_mismatch`).
- **Tester en local sans Stripe CLI** : un événement `payment_intent.succeeded` signé avec `STRIPE_WEBHOOK_SECRET` (en-tête `Stripe-Signature: t=<temps>,v1=HMAC-SHA256(<temps>.<corps>)`) se poste directement sur `/api/webhooks/stripe` ; un paiement de test se confirme côté serveur avec `pm_card_visa`.

### Différences entre environnement local et production

| Aspect                       | Local (Docker)                                      | Production (Plesk)                                                      |
| ---------------------------- | --------------------------------------------------- | ----------------------------------------------------------------------- |
| Mot de passe base de données | Secret Docker (`secrets/db_password.txt`)           | Variable `DB_PASSWORD` dans le `.env`                                   |
| Cookie de session            | `SameSite=Lax`, `Secure=false` (même domaine, HTTP) | `SameSite=None`, `Secure=true` (domaines différents, HTTPS obligatoire) |

`Database.php` et `AuthController.php` détectent automatiquement l'environnement (via `APP_ENV`) pour appliquer la configuration adaptée, sans nécessiter de code différent entre les deux contextes.

### E-mails transactionnels (Brevo)

Les e-mails de confirmation de commande, de réinitialisation du mot de passe et de vérification d'adresse partent via l'API Brevo (`src/Core/BrevoClient.php` et `src/Services/EmailService.php`). Points à connaître :

- **Aucun nom de domaine dédié** : l'expéditeur est une adresse personnelle vérifiée dans Brevo. Brevo signe les messages avec sa propre clé DKIM : ils peuvent plus facilement être classés en courrier indésirable. Une mise en production réelle demanderait un domaine authentifié (enregistrements DNS Brevo, DKIM et DMARC) ; il suffirait alors de changer `MAIL_FROM_EMAIL` dans le `.env`, sans modifier le code.
- **Quota** : 300 e-mails par jour sur la formule gratuite, partagés entre tous les sites rattachés au compte Brevo.
- **Clé API** : elle expire après 90 jours d'inactivité. Envoyer un e-mail de test avant une démonstration, et en générer une nouvelle si besoin.

