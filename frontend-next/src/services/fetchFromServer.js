// Durée maximale d'attente de l'API. Next.js abandonne un calcul mis en cache après 50 s, et cette erreur-là fait échouer
// tout le build : on s'arrête bien avant, pour passer par les solutions de secours (liste vide, message d'indisponibilité).
const API_TIMEOUT_MS = 10_000;

/**
 * Appel à l'API depuis le SERVEUR Next.js (rendu des pages, build, proxy).
 * Une API qui accepte la connexion mais ne répond jamais lève une erreur, comme une API éteinte.
 */
export function fetchFromServer(url) {
  return fetch(url, { signal: AbortSignal.timeout(API_TIMEOUT_MS) });
}
