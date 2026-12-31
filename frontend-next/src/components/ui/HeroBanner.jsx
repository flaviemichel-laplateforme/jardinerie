import Link from 'next/link';
import fondImage from '../../assets/img/fond.jpg';
// Leçon de destructuration : On définit les "props" (propriétés) que ce composant peut recevoir.
// On leur donne des valeurs par défaut au cas où on oublierait de les renseigner.
export default function HeroBanner({ 
  imageSrc = fondImage.src, 
  altText = "", // vide : photo d'ambiance, sans information à transmettre
  buttonText = "Voir les offres",
  buttonLink = "/vegetaux"
}) {
  return (
    // On conserve exactement la même structure et les mêmes classes Tailwind
    <section className="relative mx-auto max-w-[1600px] px-4 pt-6 sm:px-6">
      <div className="relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-[20px] bg-gray-100 sm:aspect-[16/9] md:aspect-auto md:h-[560px]">
        
        {/* L'image devient dynamique grâce à la prop imageSrc */}
        <img 
          src={imageSrc} 
          alt={altText} 
          fetchPriority="high" // plus grande image du premier écran : chargée en priorité (LCP)
          className="absolute inset-0 h-full w-full object-cover object-top opacity-80"
        />
        
        <div className="absolute inset-0 bg-jardinerie-text/20"></div>

        {/* Le lien et le texte du bouton deviennent dynamiques */}
        <div className="absolute bottom-8 z-10">
          <Link 
            href={buttonLink} 
            className="rounded-full bg-black/50 px-8 py-3 text-sm font-bold text-white backdrop-blur-md transition-all hover:bg-jardinerie-primary hover:scale-105 shadow-sm hover:shadow-md"
          >
            {buttonText}
          </Link>
        </div>
        
      </div>
    </section>
  );
}