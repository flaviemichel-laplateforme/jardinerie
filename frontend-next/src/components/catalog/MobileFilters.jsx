'use client';

import { useId, useRef, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { useDialogFocus } from '../../hooks/useDialogFocus';

// Anneau de focus commun à tous les contrôles de ce composant
const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jardinerie-primary focus-visible:ring-offset-2';

/**
 * Filtres du catalogue pour mobile et tablette (affichés sous le breakpoint lg).
 * Trois éléments :
 *  - une barre collante de pastilles (les filtres actifs), sous le header ;
 *  - une barre rectangulaire collée en bas de l'écran, qui ouvre le panneau ;
 *  - le panneau coulissant qui contient les filtres (children).
 *
 * @param {{ key: string, label: string, onRemove: function }[]} chips - Filtres actifs
 * @param {number} activeCount - Nombre de filtres actifs
 * @param {number} [resultCount] - Nombre de résultats affiché dans les barres
 * @param {function} onReset - Efface tous les filtres
 * @param {React.ReactNode} children - Le contenu des filtres (cases à cocher, prix...)
 */
export default function MobileFilters({ chips, activeCount, resultCount, onReset, children }) {
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef(null);
  const closeButtonRef = useRef(null);
  const titleId = useId();

  useDialogFocus({ isOpen, panelRef, initialFocusRef: closeButtonRef, onClose: () => setIsOpen(false) });

  const hasResultCount = typeof resultCount === 'number';
  const resultLabel = hasResultCount ? `${resultCount} résultat${resultCount > 1 ? 's' : ''}` : '';

  return (
    <>
      {/* ===== Pastilles des filtres actifs (collées sous le header) ===== */}
      {activeCount > 0 && (
        <div
          // top = hauteur réelle du header, publiée par Header.jsx (repli 140px)
          style={{ top: 'var(--header-h, 140px)' }}
          // Pleine largeur d'écran : les marges négatives annulent le retrait de la page
          // (main p-6/md:p-8 dans MainLayout + px-4/sm:px-6 dans les pages catalogue).
          className="sticky z-30 -mx-10 -mb-4 bg-white py-2 shadow-[0_3px_6px_-3px_rgba(0,0,0,0.2)] sm:-mx-12 md:-mx-14 lg:hidden"
        >
          {/* Le padding est sur la liste (et non sur la barre) : les pastilles défilent jusqu'au bord
            de l'écran, tout en démarrant alignées sur les cartes. */}
          <ul
            aria-label="Filtres actifs"
            className="flex gap-2 overflow-x-auto px-10 [scrollbar-width:none] sm:px-12 md:px-14 [&::-webkit-scrollbar]:hidden"
          >
            {chips.map((chip) => (
              <li key={chip.key} className="shrink-0">
                <button
                  type="button"
                  onClick={chip.onRemove}
                  aria-label={`Retirer le filtre ${chip.label}`}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border border-jardinerie-primary bg-white px-3 py-1.5 text-xs font-bold text-jardinerie-text ${focusRing}`}
                >
                  {chip.label}
                  <X size={12} aria-hidden="true" />
                </button>
              </li>
            ))}
            {chips.length > 1 && (
              <li className="shrink-0">
                <button
                  type="button"
                  onClick={onReset}
                  className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold text-red-600 underline ${focusRing}`}
                >
                  Tout effacer
                </button>
              </li>
            )}
          </ul>
        </div>
      )}

      {/* ===== Barre rectangulaire en bas =====
        sticky + order-last (et non fixed) : elle reste collée en bas de l'écran pendant
        le défilement, mais s'arrête à la fin de la liste, donc ne recouvre jamais le footer. */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        // Marges négatives : la barre s'étend jusqu'à 12 px des bords de l'écran (même retrait que ci-dessus)
        className={`sticky bottom-3 z-30 -mx-7 order-last flex min-h-[48px] sm:-mx-9 md:-mx-11 items-center justify-between rounded-[10px] bg-jardinerie-primary px-4 text-white shadow-lg lg:hidden ${focusRing}`}
      >
        <span className="flex items-center gap-2 text-sm font-bold">
          <SlidersHorizontal size={16} aria-hidden="true" />
          Filtrer
          {activeCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-bold text-jardinerie-primary">
              {activeCount}
              <span className="sr-only"> filtre{activeCount > 1 ? 's' : ''} actif{activeCount > 1 ? 's' : ''}</span>
            </span>
          )}
        </span>
        {hasResultCount && <span className="text-xs opacity-90">{resultLabel}</span>}
      </button>

      {/* ===== Panneau coulissant ===== */}
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Fond sombre : un clic dessus ferme le panneau (la touche Échap fait de même) */}
          <button
            type="button"
            tabIndex={-1}
            aria-label="Fermer les filtres"
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 bg-black/40"
          />

          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="animate-sheet-up absolute inset-x-0 bottom-0 flex max-h-[85dvh] flex-col rounded-t-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3">
              <h2 id={titleId} className="font-bold uppercase tracking-wider text-jardinerie-text">
                Filtres
              </h2>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Fermer les filtres"
                className={`flex h-10 w-10 items-center justify-center rounded-full text-jardinerie-text hover:bg-jardinerie-bg ${focusRing}`}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            {/* Corps : les filtres défilent, l'entête et le pied restent visibles */}
            <div className="flex-1 overflow-y-auto px-5 pt-5">{children}</div>

            <div className="flex items-center gap-3 border-t border-gray-100 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
              {activeCount > 0 && (
                <button
                  type="button"
                  onClick={onReset}
                  className={`rounded px-1 text-sm font-bold text-red-600 underline ${focusRing}`}
                >
                  Effacer tout
                </button>
              )}
              {/* Les filtres s'appliquent en direct : ce bouton ferme simplement le panneau */}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className={`min-h-[48px] flex-1 rounded-[10px] bg-jardinerie-primary px-4 text-sm font-bold text-white ${focusRing}`}
              >
                {hasResultCount ? `Voir ${resultLabel}` : 'Voir les résultats'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
