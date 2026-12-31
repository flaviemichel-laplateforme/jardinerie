import Link from 'next/link';
import LegalPageLayout from '../../components/legal/LegalPageLayout';
import { site } from '../../config/site';

export const metadata = {
  title: 'Accessibilité : non conforme',
  description: `Déclaration d'accessibilité de ${site.name} : état de conformité au RGAA, limites connues et moyens de nous signaler un problème.`,
  alternates: { canonical: '/accessibilite' },
};

// Tant qu'aucun audit RGAA n'a été réalisé, l'état à déclarer est « non conforme », même si le site a été amélioré.
// Après un audit : mettre à jour l'état, le taux, la date et la liste, ainsi que la mention du pied de page (Footer.jsx).
export default function Accessibilite() {
  return (
    <LegalPageLayout title="Déclaration d’accessibilité">
      <section>
        <p className="legal-paragraph">
          {site.name} s’engage à rendre son site accessible à toutes et à tous, conformément à l’article 47 de la loi
          n° 2005-102 du 11 février 2005. Cette déclaration s’applique au site {site.name}.
        </p>
      </section>

      <section>
        <h2 className="legal-heading">État de conformité</h2>
        <p className="legal-paragraph">
          Le site est <strong>non conforme</strong> avec le Référentiel général d’amélioration de l’accessibilité (RGAA),
          version 4.1.2 : aucun audit de conformité n’a encore été réalisé.
        </p>
      </section>

      <section>
        <h2 className="legal-heading">Ce qui est déjà en place</h2>
        <ul className="legal-list">
          <li>Lien « Aller au contenu » au début de chaque page.</li>
          <li>Menus, recherche, filtres et fenêtres utilisables au clavier.</li>
          <li>Textes alternatifs, titres hiérarchisés et champs de formulaire nommés.</li>
          <li>Animations réduites si votre appareil le demande.</li>
        </ul>
      </section>

      <section>
        <h2 className="legal-heading">Limites connues</h2>
        <ul className="legal-list">
          <li>Le site n’a pas été testé en entier avec un lecteur d’écran.</li>
          <li>Le formulaire de carte bancaire est fourni par Stripe : nous ne maîtrisons pas son accessibilité.</li>
        </ul>
      </section>

      <section>
        <h2 className="legal-heading">Établissement de cette déclaration</h2>
        <p className="legal-paragraph">Cette déclaration a été établie le 31 décembre 2026.</p>
      </section>

      <section>
        <h2 className="legal-heading">Signaler un problème</h2>
        <p className="legal-paragraph">
          Si vous n’arrivez pas à accéder à un contenu ou à un service, écrivez-nous (voir la page{' '}
          <Link href="/contact" className="text-jardinerie-primary underline">Nous contacter</Link>) : nous vous orienterons
          vers une solution accessible ou vous enverrons le contenu sous une autre forme.
        </p>
      </section>

      <section>
        <h2 className="legal-heading">Voies de recours</h2>
        <p className="legal-paragraph">
          Si vous nous avez signalé un défaut d’accessibilité qui vous empêche d’utiliser le site et que vous n’avez pas
          obtenu de réponse satisfaisante, vous pouvez :
        </p>
        <ul className="legal-list mt-2">
          <li>
            écrire un message au{' '}
            <a href="https://formulaire.defenseurdesdroits.fr/" className="text-jardinerie-primary underline">Défenseur des droits</a> ;
          </li>
          <li>contacter le délégué du Défenseur des droits dans votre région ;</li>
          <li>envoyer un courrier (gratuit, sans timbre) : Défenseur des droits, Libre réponse 71120, 75342 Paris CEDEX 07.</li>
        </ul>
      </section>
    </LegalPageLayout>
  );
}
