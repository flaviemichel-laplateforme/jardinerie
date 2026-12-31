'use client';

import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { SUN_EXPOSURE_CONFIG } from '../../constants/plantAttributes';
import toast from 'react-hot-toast';
import StockBadge from '../ui/StockBadge';
// IMPORT 1 : On importe l'outil de résolution d'URL (Vérifiez bien le chemin de l'import selon votre dossier)
import { resolveAssetUrl } from '../../services/apiClient';
// IMPORT 2 : L'image par défaut
import placeholderImg from '../../assets/img/placeholder-vegetaux.png';
import { useCart } from '../../contexts/CartContext';
import { productPath } from '../../utils/productUrl';

/** @param {'h2'|'h3'} heading - Niveau du titre : h2 dans un catalogue, h3 sous le titre d'une rangée de l'accueil */
export default function ProductCard({ product, heading: Heading = 'h2' }) {
  const { addToCart, cartItems } = useCart();

  // Déstructuration sécurisée avec des valeurs par défaut
  const {
    id,
    product_name,
    subcategory_name,
    price_tax_incl,
    main_image_url,
    stock_quantity = 0,
    sun_exposure,
  } = product;

  // Quantité de CE produit déjà présente dans le panier (0 si absent)
  const cartQuantity = cartItems.find((item) => item.id === id)?.quantity ?? 0;

  const handleAddToCart = () => {
    addToCart(product, 1);
    toast.success(`${product_name} ajouté au panier !`);
  };

  // 3. MAGIE : On construit la vraie URL de l'image (PHP) ou on garde le placeholder
  const finalImageUrl = main_image_url ? resolveAssetUrl(main_image_url) : placeholderImg.src;

  const exposureIcon = SUN_EXPOSURE_CONFIG[sun_exposure];

  return (
    <div className="group flex h-full w-full flex-col overflow-hidden rounded-[20px] bg-jardinerie-bg shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
      
      {/* ========================================= */}
      {/* ZONE 1 : L'IMAGE ET LES ÉLÉMENTS ABSOLUS  */}
      {/* ========================================= */}
      <div className="relative aspect-square w-full overflow-hidden bg-white/50">
        <img 
          loading="lazy"
          // 4. On utilise notre variable calculée qui contient le bon chemin du serveur
          src={finalImageUrl} 
          
          alt={product_name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          
          // SÉCURITÉ : Si l'URL de PHP est morte (404), on remet le placeholder
          onError={(e) => {
            e.target.onerror = null; 
            e.target.src = placeholderImg.src;
          }}
        />

        {/* Icône d'exposition (Haut Droite) */}
        {exposureIcon && (
          <div className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm">
            <exposureIcon.Icon size={18} color={exposureIcon.color} aria-hidden="true" />
            <span className="sr-only">Exposition : {exposureIcon.label}</span>
          </div>
        )}

        {/* Badge de Stock Dynamique (Bas Gauche) */}
        <div className="absolute bottom-3 left-3 shadow-sm">
          <StockBadge quantity={stock_quantity} />
        </div>
      </div>

      {/* ========================================= */}
      {/* ZONE 2 : LES INFORMATIONS TEXTUELLES      */}
      {/* ========================================= */}
      <div className="flex flex-1 flex-col justify-between p-5">
        
        {/* Titres et description */}
        <div>
          <Heading className="line-clamp-2 text-lg font-bold leading-tight text-jardinerie-text">
            {product_name}
          </Heading>
          <p className="mt-1 text-sm font-medium text-jardinerie-text">
            {subcategory_name}
          </p>
        </div>

        {/* Prix et Bouton */}
        <div className="mt-6 flex flex-col gap-4">
          <div>
            <p className="text-2xl font-black text-jardinerie-text">
              {parseFloat(price_tax_incl).toFixed(2).replace('.', ',')}€
            </p>
          </div>

          {/* Boutons d'action */}
          <div className="flex items-center gap-2">
            <Link
              href={productPath(product)}
              aria-label={`Voir le détail : ${product_name}`}
              className="rounded-full border border-jardinerie-primary bg-transparent px-6 py-2 text-xs font-bold text-jardinerie-text transition-all hover:border-white hover:bg-jardinerie-primary hover:text-jardinerie-light"
            >
              Voir le détail
            </Link>

            <div className="relative shrink-0">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={stock_quantity <= 0}
                title="Ajouter au panier"
                aria-label={`Ajouter au panier : ${product_name}`}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-jardinerie-primary text-white transition-all hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                <ShoppingCart size={16} aria-hidden="true" />
              </button>
              {cartQuantity > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                  {cartQuantity}<span className="sr-only"> dans le panier</span>
                </span>
              )}
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
}