'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import useDebounce from '../../hooks/useDebounce';
import { useApi } from '../../hooks/useApi';
import loupeIcon from '../../assets/img/icone-loupe.svg';
import placeholderImg from '../../assets/img/placeholder-vegetaux.png';
import { productService } from '../../services/productService';
import { resolveAssetUrl } from '../../services/apiClient';
import { productPath } from '../../utils/productUrl';

export default function SearchBar() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);
  const router = useRouter();

  const { data: suggestions, loading, request } = useApi();

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  useEffect(() => {
    if (debouncedSearchTerm.trim().length < 2) {
      return;
    }

    const controller = new AbortController();

    const fetchSuggestions = async () => {
      const url = productService.buildCatalogUrl({ search: debouncedSearchTerm, limit: 5 });
      await request(url, { signal: controller.signal });
      setIsOpen(true);
    };
    fetchSuggestions();

    return () => controller.abort();
  }, [debouncedSearchTerm, request]);

  // Le panneau n'est visible que si isOpen ET que le terme est suffisamment long.
  const showSuggestions = isOpen && debouncedSearchTerm.trim().length >= 2;

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim() !== '') {
      setIsOpen(false);
      router.push(`/produits?search=${encodeURIComponent(searchTerm.trim())}`);
      setSearchTerm('');
    }
  };

  const handleSuggestionClick = () => {
    setIsOpen(false);
    setSearchTerm('');
  };

  // Au clavier : Échap ferme les suggestions, et en sortir avec Tab aussi
  const handleKeyDown = (event) => {
    if (event.key !== 'Escape' || !isOpen) return;
    setIsOpen(false);
    inputRef.current?.focus();
  };
  const handleBlur = (event) => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
  };

  const suggestionCount = suggestions?.length ?? 0;

  return (
    <div ref={wrapperRef} onKeyDown={handleKeyDown} onBlur={handleBlur} className="relative max-w-xl mx-0 md:mx-auto">
      <form role="search" onSubmit={handleSearch}>
        <div className="flex items-center border border-jardinerie-primary rounded-lg bg-[#EAECE1] overflow-hidden h-12 shadow-sm focus-within:ring-2 focus-within:ring-jardinerie-primary transition-all">
          
          <input 
            ref={inputRef}
            type="text" 
            aria-label="Rechercher une plante, un outil"
            autoComplete="off"
            placeholder="Rechercher une plante, un outil..." 
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              if (suggestions?.length > 0) setIsOpen(true);
            }}
            onFocus={() => { if (suggestions?.length > 0) setIsOpen(true); }}
            className="w-full py-2 px-6 bg-transparent focus:outline-none text-jardinerie-text placeholder-jardinerie-text"
          />
          
          <div className="h-8 border-l border-jardinerie-primary"></div>
          
          <button 
            type="submit" 
            className="px-4 hover:opacity-80 transition-opacity flex items-center justify-center cursor-pointer min-w-[3rem]"
            aria-label="Lancer la recherche"
          >
            {loading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-jardinerie-primary/30 border-t-jardinerie-primary"></div>
            ) : (
              <img src={loupeIcon.src} alt="" className="h-6 w-6 object-contain" aria-hidden="true" />
            )}
          </button>
          
        </div>
      </form>

      {/* Annonce du nombre de suggestions : elles apparaissent sans que le focus bouge */}
      <p role="status" className="sr-only">
        {showSuggestions && suggestions && (suggestionCount > 0
          ? `${suggestionCount} suggestion${suggestionCount > 1 ? 's' : ''}, touche Tab pour y accéder`
          : 'Aucun résultat')}
      </p>

      {showSuggestions && suggestions && (
        <div className="absolute left-0 mt-2 w-full overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-black ring-opacity-5 z-50 transition-all">
          <ul className="max-h-80 overflow-y-auto divide-y divide-gray-100">
            {suggestions.length > 0 ? (
              suggestions.map((product) => (
                <li key={product.id}>
                  {/* Un vrai lien : atteignable au clavier, et ouvrable dans un nouvel onglet */}
                  <Link
                    href={productPath(product)}
                    onClick={handleSuggestionClick}
                    className="flex items-center gap-4 p-3 transition-colors hover:bg-[#EAECE1]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-jardinerie-primary"
                  >
                    <img
                      src={product.main_image_url ? resolveAssetUrl(product.main_image_url) : placeholderImg.src}
                      alt=""
                      className="h-10 w-10 rounded-md object-cover border border-gray-200"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{product.product_name}</p>
                      <p className="text-xs text-gray-500 truncate">{product.category_name}</p>
                    </div>
                    <div className="text-sm font-bold text-jardinerie-primary whitespace-nowrap">
                      {product.price_tax_incl} €
                    </div>
                  </Link>
                </li>
              ))
            ) : (
              <li className="p-4 text-center text-sm text-gray-500 italic">
                Aucun résultat ne correspond à votre recherche
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}