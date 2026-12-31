import { Suspense } from 'react';
import { Lato } from 'next/font/google';
import './globals.css';
import Providers from './providers';
import SiteChrome from '../components/layouts/SiteChrome';
import { SITE_URL, site } from '../config/site';

// La police est téléchargée au moment du build et servie par le site lui-même (plus de requête vers Google Fonts).
const lato = Lato({
  subsets: ['latin'],
  weight: ['400', '700', '900'],
  display: 'swap',
  variable: '--font-lato',
});

// Tant que ce site n'a pas remplacé l'ancien, Google ne doit pas l'indexer : sinon il verrait deux sites identiques
// (contenu dupliqué) et pourrait pénaliser le vrai. SITE_INDEXABLE=true ne sera défini qu'au moment de la bascule.
const indexable = process.env.SITE_INDEXABLE === 'true';

// Titre par défaut + modèle : chaque page n'a plus qu'à donner son titre, le nom du site est ajouté automatiquement.
export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  icons: { icon: '/favicon.png' },
  robots: indexable ? undefined : { index: false, follow: false },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    siteName: site.name,
    title: site.title,
    description: site.description,
    images: ['/assets/img/og-image.jpg'],
  },
  twitter: { card: 'summary_large_image', title: site.title, description: site.description },
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={lato.variable}>
      <body className="font-sans antialiased">
        {/* Suspense : SiteChrome lit l'adresse de la page (usePathname). Pour une page à identifiant libre (/compte/commandes/12),
            cette adresse n'est connue qu'à la requête ; Next.js exige alors cette limite. Les autres pages ne sont pas
            concernées : leur adresse est connue à la construction, elles restent entièrement prérendues.
            Providers DOIT rester DANS le Suspense : s'il était dehors, le panier lirait le localStorage avant que l'en-tête
            (dans le Suspense) ait fini de s'afficher, et celui-ci montrerait un badge que le serveur n'a pas écrit
            (erreur d'hydratation React #418, visible avec un panier non vide). */}
        <Suspense fallback={null}>
          <Providers>
            <SiteChrome>{children}</SiteChrome>
          </Providers>
        </Suspense>
      </body>
    </html>
  );
}
