import { BASE_URL } from './apiClient';

export const filterService = {
  /**
   * Construit l'URL pour récupérer les filtres disponibles
   * (catégories, sous-catégories, expositions, besoins en eau, nature et pH du sol) selon le rayon affiché.
   * @param {string} mode - 'vegetaux' | 'jardinage' | 'global'
   * @param {string[]} activeCategories - IDs des catégories actuellement cochées
   */
  buildFiltersUrl(mode = 'global', activeCategories = []) {
    // v=2 : réponse du nouveau site, avec les sols en listes séparées (soil_types, soil_ph) et non plus dans les critères
    const params = new URLSearchParams({ v: '2' });
    if (mode !== 'global') params.set('type', mode);
    if (activeCategories.length > 0) params.set('categories', activeCategories.join(','));

    return `${BASE_URL}/api/filters?${params}`;
  },
};