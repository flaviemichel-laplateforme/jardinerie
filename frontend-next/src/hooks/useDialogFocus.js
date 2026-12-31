import { useEffect, useEffectEvent } from 'react';

const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]';

/**
 * Comportement clavier attendu (RGAA) d'une fenêtre ou d'un panneau qui passe devant la page :
 * - à l'ouverture, le focus va dans la fenêtre (initialFocusRef) et la page derrière ne défile plus ;
 * - Tab et Maj+Tab restent dans la fenêtre ; Échap la ferme ;
 * - à la fermeture, le focus revient sur l'élément qui l'avait ouverte.
 *
 * @param {{ isOpen: boolean, panelRef: object, initialFocusRef: object, onClose: () => void }} options
 */
export function useDialogFocus({ isOpen, panelRef, initialFocusRef, onClose }) {
  // Lit toujours la dernière version de onClose, sans relancer l'effet (donc sans déplacer le focus) à chaque rendu
  const close = useEffectEvent(() => onClose());

  useEffect(() => {
    if (!isOpen) return;

    const opener = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    initialFocusRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        close();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;

      const focusable = panelRef.current.querySelectorAll(FOCUSABLE);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      // Boucle : Tab sur le dernier élément revient au premier, et inversement avec Maj+Tab
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      opener?.focus?.();
    };
  }, [isOpen, panelRef, initialFocusRef]);
}
