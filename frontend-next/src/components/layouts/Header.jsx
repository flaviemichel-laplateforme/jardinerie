'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import NavLink from '../ui/NavLink';
import { useRouter } from 'next/navigation';
import SearchBar from './SearchBar';
import logoImage from '../../assets/img/Logo.png';
import jardinierIcon from '../../assets/img/icone-jardinier.svg';
import panierIcon from '../../assets/img/icone-panier.svg';
import loupeIcon from '../../assets/img/icone-loupe.svg';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { useApi } from '../../hooks/useApi';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import { filterService } from '../../services/filterService';
import { site } from '../../config/site';

export default function Header() {
  const { cartCount } = useCart();
  const { isAuthenticated, loading: authLoading, user, logout } = useAuth();
  const router = useRouter();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [openSection, setOpenSection] = useState(null);

  const headerRef = useRef(null);
  const profileMenuRef = useRef(null);
  const navMenuRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const closeMenuRef = useRef(null);
  const profileButtonRef = useRef(null);

  const {data: vegetauxFilters, request: requestVegetauxFilters } = useApi();
  const { data: jardinageFilters, request: requestJardinageFilters } = useApi();

  // Publie la hauteur réelle du header (--header-h) : elle varie (recherche mobile ouverte ou non),
  // et les éléments collants placés juste dessous (pastilles de filtres) ont besoin de la connaître.
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const publishHeight = () => {
      document.documentElement.style.setProperty('--header-h', `${header.offsetHeight}px`);
    };
    publishHeight();

    const observer = new ResizeObserver(publishHeight);
    observer.observe(header);
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty('--header-h');
    };
  }, []);

  // Fermeture du menu de navigation au clic extérieur
  // (on ignore les clics dans la nav desktop ET dans le tiroir mobile,
  // pour ne pas fermer une catégorie au moment même où on clique dessus)
  useEffect(() => {
    const handleClickOutside = (e) => {
      const insideDesktopNav = navMenuRef.current?.contains(e.target);
      const insideMobileMenu = mobileMenuRef.current?.contains(e.target);
      if (!insideDesktopNav && !insideMobileMenu) {
        setOpenSection(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    
    if (!vegetauxFilters) requestVegetauxFilters(filterService.buildFiltersUrl('vegetaux'), {}, false);
    if (!jardinageFilters) requestJardinageFilters(filterService.buildFiltersUrl('jardinage'), {}, false);
  }, [vegetauxFilters, jardinageFilters, requestJardinageFilters, requestVegetauxFilters]
);
  // Fermeture du menu profil au clic extérieur
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useDialogFocus({ isOpen: isMenuOpen, panelRef: mobileMenuRef, initialFocusRef: closeMenuRef, onClose: () => setIsMenuOpen(false) });

  // Échap ferme les menus déroulants. Le focus revient sur le bouton : sinon il serait perdu avec le menu qui disparaît.
  const closeProfileMenuOnEscape = (event) => {
    if (event.key !== 'Escape' || !isProfileMenuOpen) return;
    setIsProfileMenuOpen(false);
    profileButtonRef.current?.focus();
  };
  const closeSectionOnEscape = (event) => {
    if (event.key !== 'Escape' || !openSection) return;
    setOpenSection(null);
    event.currentTarget.querySelector('button')?.focus();
  };

  const handleLogout = async () => {
    await logout();
    setIsProfileMenuOpen(false);
    router.push('/');
  };

  const cartLabel = cartCount > 0 ? `Panier, ${cartCount} article${cartCount > 1 ? 's' : ''}` : 'Panier, vide';

  const getNavClass = ({ isActive }) =>
    isActive ? 'underline font-bold decoration-2 underline-offset-4' : 'hover:underline underline-offset-4';

  const getMobileNavClass = ({ isActive }) =>
    `block rounded-lg px-3 py-2 transition-colors ${isActive ? 'bg-jardinerie-bg text-jardinerie-primary font-bold' : 'hover:bg-jardinerie-bg'}`;


  // On définit l'URL et le texte du bouton selon le rôle stocké dans le context
  const dashboardUrl = user?.role === 'admin' ? '/admin' : '/compte';
  const dashboardLabel = user?.role === 'admin' ? 'Tableau de bord administration' : 'Mon espace client';

  return (
    <header ref={headerRef} className="sticky top-0 z-40 w-full shadow-md font-sans">
      {/* Barre supérieure */}
      <div className="bg-jardinerie-bg flex items-center justify-between px-4 md:px-6 py-4">

        {/* Logo */}
        <Link href="/" className="flex items-center">
          <img
            src={logoImage.src}
            alt={`${site.name}, accueil`}
            className="h-16 w-16 md:h-24 md:w-24 rounded-full border border-jardinerie-primary bg-white object-cover shadow-sm scale-110"
          />
        </Link>

        {/* Recherche desktop : toujours visible à partir de md */}
        <div className="hidden lg:block lg:flex-grow">
          <SearchBar />
        </div>

        {/* Icône loupe mobile : bascule l'affichage de la recherche repliable */}
        <button
          type="button"
          onClick={() => setIsSearchOpen(!isSearchOpen)}
          className="lg:hidden flex items-center justify-center hover:opacity-80 transition-opacity"
          aria-label="Rechercher"
          aria-expanded={isSearchOpen}
        >
          <img src={loupeIcon.src} alt="" className="h-10 w-10 object-contain" aria-hidden="true" />
        </button>

        {/* Icônes utilisateur & panier */}
        <div className="flex items-center space-x-4 lg:space-x-12 mr-2 lg:mr-10">

          {/* Zone profil — connecté ou non. Rien tant que la session est en cours de vérification : sinon le bouton
              « Mon compte » (visiteur) apparaîtrait une fraction de seconde avant d'être remplacé par le prénom. */}
          <div className="relative min-w-10" ref={profileMenuRef} onKeyDown={closeProfileMenuOnEscape}>

            {authLoading ? null : isAuthenticated ? (
              <>
                {/* Bouton profil connecté */}
                <button
                  ref={profileButtonRef}
                  type="button"
                  aria-expanded={isProfileMenuOpen}
                  aria-label={`${user?.first_name ?? ''} : mon compte`}
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                >
                  <div className="relative">
                    <img src={jardinierIcon.src} alt="" className="h-10 w-10 object-contain" />
                    {/* Point vert — connecté */}
                    <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-green-500 border-2 border-jardinerie-bg" />
                  </div>
                  <span className="text-sm font-bold text-jardinerie-text hidden lg:block">
                    {user?.first_name}
                  </span>
                </button>

                {/* Menu déroulant connecté */}
                {isProfileMenuOpen && user && (
                  <div className="absolute right-0 mt-3 w-48 rounded-xl bg-white p-2 shadow-xl border border-gray-100 z-50">
                    <div className="px-4 py-2 border-b border-gray-100 mb-2">
                      <p className="text-sm font-bold text-jardinerie-text">
                        {user?.first_name} {user?.last_name}
                      </p>
                      <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                      
                      {/* Petit badge pour indiquer le rôle admin si besoin */}
                      {user?.role === 'admin' && (
                        <span className="inline-block mt-1 bg-jardinerie-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          ADMIN
                        </span>
                      )}
                    </div>

                    {/* LIEN DYNAMIQUE INTÉGRÉ ICI */}
                    <Link
                      href={dashboardUrl}
                      onClick={() => setIsProfileMenuOpen(false)}
                      className="block rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-jardinerie-bg hover:text-jardinerie-primary transition-colors"
                    >
                      {dashboardLabel}
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-1 w-full text-left rounded-lg px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-50 transition-colors"
                    >
                      Déconnexion
                    </button>
                  </div>
                )}
              </>
            ) : (
              <>
                {/* Bouton profil non connecté */}
                <button
                  ref={profileButtonRef}
                  type="button"
                  aria-expanded={isProfileMenuOpen}
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="flex flex-col items-center hover:opacity-80 transition-opacity"
                >
                  <div className="relative">
                    <img src={jardinierIcon.src} alt="" className="h-10 w-10 object-contain" />
                    {/* Point gris — non connecté */}
                    <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-jardinerie-primary border-2 border-jardinerie-bg" />
                  </div>
                  <span className="text-xs font-medium text-jardinerie-text">Mon compte</span>
                </button>

                {/* Menu déroulant visiteur */}
                {isProfileMenuOpen && (
                  <div className="absolute right-0 mt-3 w-44 rounded-xl bg-white p-2 shadow-xl border border-gray-100 z-50">
                    <Link
                      href="/connexion"
                      onClick={() => setIsProfileMenuOpen(false)}
                      className="block rounded-lg px-4 py-2.5 text-sm font-medium text-jardinerie-text hover:bg-jardinerie-bg hover:text-jardinerie-primary transition-colors"
                    >
                      Se connecter
                    </Link>
                    <Link
                      href="/inscription"
                      onClick={() => setIsProfileMenuOpen(false)}
                      className="block rounded-lg px-4 py-2.5 text-sm font-medium text-jardinerie-text hover:bg-jardinerie-bg hover:text-jardinerie-primary transition-colors"
                    >
                      S’inscrire
                    </Link>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Icône Panier */}
          {user?.role !== 'admin' && (
          <Link href="/panier" aria-label={cartLabel} className="hover:opacity-80 transition-opacity relative flex flex-col items-center">
            <img src={panierIcon.src} alt="" className="h-11 w-11 object-contain" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-jardinerie-primary text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center border-2 border-jardinerie-bg shadow-sm">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </Link>
          )}

        </div>
      </div>

      {/* Ligne de recherche mobile, repliable (affichée uniquement si isSearchOpen) */}
      {isSearchOpen && (
        <div className="lg:hidden bg-jardinerie-bg px-4 pb-4">
          <SearchBar />
        </div>
      )}

      {/* Barre de navigation principale (Inchangée) */}
      <nav aria-label="Navigation principale" className="bg-jardinerie-primary text-jardinerie-light px-6 py-3">
        <ul ref={navMenuRef} className="flex items-center space-x-12 text-sm uppercase tracking-wider">
          <li className="lg:hidden">
            <button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
              aria-haspopup="dialog"
              aria-expanded={isMenuOpen}
            >
              <span className="flex flex-col gap-1.5">
                <span className="block h-0.5 w-7 rounded-full bg-jardinerie-light" />
                <span className="block h-0.5 w-7 rounded-full bg-jardinerie-light" />
                <span className="block h-0.5 w-7 rounded-full bg-jardinerie-light" />
              </span>
              <span className="text-sm font-semibold">Menu</span>
            </button>
          </li>
          <li className="hidden lg:list-item">
            <NavLink href="/" end className={getNavClass}>Accueil</NavLink>
          </li>
          <li className="hidden lg:list-item relative" onKeyDown={closeSectionOnEscape}>
            <div className="flex items-center gap-1">
              <NavLink href="/vegetaux" className={getNavClass}>Nos végétaux</NavLink>
              <button
                type="button"
                onClick={() => setOpenSection(openSection === 'vegetaux' ? null : 'vegetaux')}
                aria-label="Catégories de végétaux"
                aria-expanded={openSection === 'vegetaux'}
                className="hover:opacity-80"
              >
                <span className="text-[10px]" aria-hidden="true">{openSection === 'vegetaux' ? '▲' : '▼'}</span>
              </button>
            </div>
            {openSection === 'vegetaux' && (
              <ul className="absolute left-0 top-full mt-3 w-56 rounded-xl bg-white shadow-xl ring-1 ring-black/5 z-50 py-2 normal-case tracking-normal">
                {(vegetauxFilters?.categories || []).map((cat) => (
                  <li key={cat.id}>
                    <Link
                      href={`/vegetaux?categories=${cat.id}`}
                      onClick={() => setOpenSection(null)}
                      className="block px-4 py-2 text-sm text-jardinerie-text hover:bg-jardinerie-bg hover:text-jardinerie-primary"
                    >
                      {cat.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
          <li className="hidden lg:list-item relative" onKeyDown={closeSectionOnEscape}>
            <div className="flex items-center gap-1">
              <NavLink href="/jardinage" className={getNavClass}>Jardinage</NavLink>
              <button
                type="button"
                onClick={() => setOpenSection(openSection === 'jardinage' ? null : 'jardinage')}
                aria-label="Catégories de jardinage"
                aria-expanded={openSection === 'jardinage'}
                className="hover:opacity-80"
              >
                <span className="text-[10px]" aria-hidden="true">{openSection === 'jardinage' ? '▲' : '▼'}</span>
              </button>
            </div>
            {openSection === 'jardinage' && (
              <ul className="absolute left-0 top-full mt-3 w-56 rounded-xl bg-white shadow-xl ring-1 ring-black/5 z-50 py-2 normal-case tracking-normal">
                {(jardinageFilters?.categories || []).map((cat) => (
                  <li key={cat.id}>
                    <Link
                      href={`/jardinage?categories=${cat.id}`}
                      onClick={() => setOpenSection(null)}
                      className="block px-4 py-2 text-sm text-jardinerie-text hover:bg-jardinerie-bg hover:text-jardinerie-primary"
                    >
                      {cat.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
          <li className="hidden lg:list-item"><NavLink href="/produits"  className={getNavClass}>Tous nos produits</NavLink></li>
        </ul>
      </nav>

      {/* Menu burger latéral (Inchangé) */}
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-300 ${isMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        // inert : menu fermé = ignoré par le clavier et les lecteurs d'écran (il reste dans la page, seulement transparent)
        inert={!isMenuOpen}
      >
        <button
          type="button"
          tabIndex={-1}
          className="absolute inset-0 bg-black/40"
          onClick={() => setIsMenuOpen(false)}
          aria-label="Fermer le menu"
        />
        <div
          ref={mobileMenuRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={`relative z-10 h-full w-72 max-w-[85vw] bg-white shadow-2xl transition-transform duration-300 ease-out ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}
        >
          <div className="flex items-center justify-between border-b border-jardinerie-primary/20 px-5 py-4">
            <span className="text-sm font-semibold uppercase tracking-wider text-jardinerie-primary">Menu</span>
            <button
              ref={closeMenuRef}
              type="button"
              onClick={() => setIsMenuOpen(false)}
              className="h-10 w-10 text-2xl leading-none text-jardinerie-primary hover:opacity-70"
              aria-label="Fermer le menu"
            >
              ×
            </button>
          </div>
          <nav aria-label="Menu" className="px-5 py-6">
            <ul className="space-y-4 text-jardinerie-text">
              <li>
                <NavLink href="/" end onClick={() => setIsMenuOpen(false)} className={getMobileNavClass}>
                  Accueil
                </NavLink>
              </li>
              <li>
                <div className="flex items-center justify-between">
                  <NavLink href="/vegetaux" onClick={() => setIsMenuOpen(false)} className={getMobileNavClass}>
                    Nos végétaux
                  </NavLink>
                  <button
                    type="button"
                    onClick={() => setOpenSection(openSection === 'vegetaux' ? null : 'vegetaux')}
                    aria-label="Catégories de végétaux"
                    aria-expanded={openSection === 'vegetaux'}
                    className="min-h-6 min-w-6 p-1 text-jardinerie-primary"
                  >
                    <span aria-hidden="true">{openSection === 'vegetaux' ? '−' : '+'}</span>
                  </button>
                </div>
                {openSection === 'vegetaux' && (
                  <ul className="pl-6 mt-1 space-y-1">
                    {(vegetauxFilters?.categories || []).map((cat) => (
                      <li key={cat.id}>
                        <Link
                          href={`/vegetaux?categories=${cat.id}`}
                          onClick={() => setIsMenuOpen(false)}
                          className="block rounded-lg px-3 py-1.5 text-sm text-jardinerie-text hover:bg-jardinerie-bg hover:text-jardinerie-primary"
                        >
                          {cat.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>

              <li>
                <div className="flex items-center justify-between">
                  <NavLink href="/jardinage" onClick={() => setIsMenuOpen(false)} className={getMobileNavClass}>
                    Jardinage
                  </NavLink>
                  <button
                    type="button"
                    onClick={() => setOpenSection(openSection === 'jardinage' ? null : 'jardinage')}
                    aria-label="Catégories de jardinage"
                    aria-expanded={openSection === 'jardinage'}
                    className="min-h-6 min-w-6 p-1 text-jardinerie-primary"
                  >
                    <span aria-hidden="true">{openSection === 'jardinage' ? '−' : '+'}</span>
                  </button>
                </div>
                {openSection === 'jardinage' && (
                  <ul className="pl-6 mt-1 space-y-1">
                    {(jardinageFilters?.categories || []).map((cat) => (
                      <li key={cat.id}>
                        <Link
                          href={`/jardinage?categories=${cat.id}`}
                          onClick={() => setIsMenuOpen(false)}
                          className="block rounded-lg px-3 py-1.5 text-sm text-jardinerie-text hover:bg-jardinerie-bg hover:text-jardinerie-primary"
                        >
                          {cat.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>

              <li>
                <NavLink href="/produits" onClick={() => setIsMenuOpen(false)} className={getMobileNavClass}>
                  Tous nos produits
                </NavLink>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}