import LegalPageLayout from '../../components/legal/LegalPageLayout';
import { fullAddress, site } from '../../config/site';

export const metadata = {
  title: 'Nous contacter',
  description: `Contactez ${site.name} à ${site.contact.city} : adresse, téléphone et e-mail pour un conseil ou une question sur votre commande.`,
  alternates: { canonical: '/contact' },
};

export default function Contact() {
  return (
    <LegalPageLayout title="Nous contacter">
      <section>
        <h2 className="legal-heading">Adresse</h2>
        <p className="legal-paragraph">
          {site.legal.companyName}
          <br />
          {fullAddress}
        </p>
      </section>

      <section>
        <h2 className="legal-heading">Téléphone</h2>
        <p className="legal-paragraph">{site.contact.phone}</p>
      </section>

      <section>
        <h2 className="legal-heading">Email</h2>
        <p className="legal-paragraph">{site.contact.email}</p>
      </section>
    </LegalPageLayout>
  );
}
