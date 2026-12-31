import LegalPageLayout from '../../components/legal/LegalPageLayout';
import { fullAddress, site } from '../../config/site';

export const metadata = {
  title: 'Mentions légales',
  description: `Mentions légales de ${site.name} : éditeur du site, hébergement, propriété intellectuelle et données personnelles.`,
  alternates: { canonical: '/mentions-legales' },
};

export default function MentionsLegales() {
  return (
    <LegalPageLayout title="Mentions Légales">
      <section>
        <h2 className="legal-heading">1. Éditeur du site</h2>
        <p className="legal-paragraph">
          Le site {site.name} est édité par la société {site.legal.companyName},
          au capital social de {site.legal.capital}, immatriculée au Registre du Commerce
          et des Sociétés sous le numéro SIRET {site.legal.siret}, dont le
          siège social est situé au {fullAddress}.
        </p>
      </section>

      <section>
        <h2 className="legal-heading">2. Directeur de la publication</h2>
        <p className="legal-paragraph">
          Le directeur de la publication est le représentant légal de
          la société {site.legal.companyName}.
        </p>
      </section>

      <section>
        <h2 className="legal-heading">3. Hébergement</h2>
        <p className="legal-paragraph">
          Le site est hébergé par un prestataire d’hébergement web, dont les
          coordonnées peuvent être communiquées sur simple demande auprès de
          l’éditeur.
        </p>
      </section>

      <section>
        <h2 className="legal-heading">4. Propriété intellectuelle</h2>
        <p className="legal-paragraph">
          L’ensemble des contenus présents sur ce site (textes, images, logos,
          éléments graphiques) est la propriété exclusive de
          la société {site.legal.companyName}, sauf mention contraire. Toute reproduction, même partielle,
          est interdite sans autorisation préalable.
        </p>
      </section>

      <section>
        <h2 className="legal-heading">5. Contact</h2>
        <p className="legal-paragraph">
          Pour toute question relative au site, vous pouvez nous contacter à
          l’adresse suivante : {site.contact.email}.
        </p>
      </section>
    </LegalPageLayout>
  );
}
