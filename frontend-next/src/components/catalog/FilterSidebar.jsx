'use client';

import { useEffect, useState } from 'react';
import { useApi } from '../../hooks/useApi';
import { filterService } from '../../services/filterService';
import FilterGroup from './FilterGroup';
import MobileFilters from './MobileFilters';

export default function FilterSidebar({
  activeCategories = [],
  activeSubcategories = [],
  activeExpositions = [],
  activeWater = [],
  activeSoilTypes = [],
  activeSoilPh = [],
  activeCriteria = [],
  activePrice = { min: '', max: '' },
  onFilterChange,
  onReset,
  resultCount, // nombre de résultats, affiché dans la barre mobile
  mode = 'global', // 'vegetaux', 'jardinage', ou 'global'
}) {
  const { data: apiFilters, error, request } = useApi();

  const MIN = 0;
  const MAX = 500;

  const [priceMin, setPriceMin] = useState(activePrice.min !== '' ? Number(activePrice.min) : MIN);
  const [priceMax, setPriceMax] = useState(activePrice.max !== '' ? Number(activePrice.max) : MAX);

  // ==========================================
  // LA CORRECTION EST ICI
  // ==========================================
  useEffect(() => {
    const controller = new AbortController();
    
    const fetchSidebarFilters = async () => {
      const url = filterService.buildFiltersUrl(mode, activeCategories);

      // On encapsule l'appel dans une fonction asynchrone pour mieux gérer l'AbortController
      await request(url, { signal: controller.signal }, false);
    };

    fetchSidebarFilters();

    return () => {
      // Nettoyage uniquement si le composant est détruit, si le 'mode' change, ou si les catégories cochées changent
      controller.abort();
    };
    // On a retiré 'request' du tableau de dépendances.
    // Ainsi, quand le parent se met à jour suite à un changement de prix, ce bloc n'est plus relancé.
    // 'activeCategories.join(",")' plutôt que 'activeCategories' directement : le tableau est recréé
    // à chaque rendu par useCatalogFilters, sa référence change toujours ; la chaîne, elle, ne change
    // que si le contenu change réellement.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, activeCategories.join(',')]);

  // Synchronisation si le parent force un nouveau prix (ex: bouton "effacer").
  // On ajuste l'état pendant le rendu plutôt que dans un effet : un effet afficherait d'abord l'ancien prix,
  // puis provoquerait un second rendu (React le déconseille, et le lint de Next.js le refuse).
  const priceKey = `${activePrice.min}|${activePrice.max}`;
  const [syncedPriceKey, setSyncedPriceKey] = useState(priceKey);
  if (priceKey !== syncedPriceKey) {
    setSyncedPriceKey(priceKey);
    setPriceMin(activePrice.min !== '' ? Number(activePrice.min) : MIN);
    setPriceMax(activePrice.max !== '' ? Number(activePrice.max) : MAX);
  }

  const updateFilters = (patch) => {
    onFilterChange({
      categories: activeCategories,
      subcategories: activeSubcategories,
      expositions: activeExpositions,
      water: activeWater,
      soil_types: activeSoilTypes,
      soil_ph: activeSoilPh,
      criteria: activeCriteria,
      price: { min: String(priceMin), max: String(priceMax) },
      ...patch,
    });
  };

  const toggleValue = (list, value) =>
    list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

  const handleCheckboxChange = (filterType, value) => {
    const stringValue = String(value);
    if (filterType === 'categories') {
      // Décocher une catégorie doit aussi retirer ses sous-catégories cochées,
      // sinon un filtre invisible resterait actif sans que l'utilisateur le voie.
      const nextCategories = toggleValue(activeCategories, stringValue);
      const stillVisibleSubcategoryIds = options.subcategories
        .filter((sub) => nextCategories.includes(String(sub.category_id)))
        .map((sub) => String(sub.id));
      const nextSubcategories = activeSubcategories.filter((id) => stillVisibleSubcategoryIds.includes(id));

      updateFilters({ categories: nextCategories, subcategories: nextSubcategories });
    }
    if (filterType === 'subcategories') updateFilters({ subcategories: toggleValue(activeSubcategories, stringValue) });
    if (filterType === 'expositions') updateFilters({ expositions: toggleValue(activeExpositions, stringValue) });
    if (filterType === 'water') updateFilters({ water: toggleValue(activeWater, stringValue) });
    if (filterType === 'soil_types') updateFilters({ soil_types: toggleValue(activeSoilTypes, stringValue) });
    if (filterType === 'soil_ph') updateFilters({ soil_ph: toggleValue(activeSoilPh, stringValue) });
    if (filterType === 'criteria') updateFilters({ criteria: toggleValue(activeCriteria, stringValue) });
  };

  const handleMinInput = (value) => {
    const nextMin = Math.min(Math.max(Number(value) || MIN, MIN), priceMax);
    setPriceMin(nextMin);
  };

  const handleMaxInput = (value) => {
    const nextMax = Math.max(Math.min(Number(value) || MAX, MAX), priceMin);
    setPriceMax(nextMax);
  };

  const commitPriceChange = () => {
    updateFilters({ price: { min: String(priceMin), max: String(priceMax) } });
  };

  const resetPrice = () => {
    setPriceMin(MIN);
    setPriceMax(MAX);
    updateFilters({ price: { min: '', max: '' } });
  };

  const hasActiveFilters =
    activeCategories.length > 0 ||
    activeSubcategories.length > 0 ||
    activeExpositions.length > 0 ||
    activeWater.length > 0 ||
    activeSoilTypes.length > 0 ||
    activeSoilPh.length > 0 ||
    activeCriteria.length > 0 ||
    (activePrice && (activePrice.min !== '' || activePrice.max !== ''));

  if (error) {
    return (
      <aside className="mb-8 w-full shrink-0 pr-0 md:mb-0 md:w-64 md:pr-6 lg:sticky lg:top-6 lg:self-start lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto">
        <div role="alert" className="p-4 bg-red-50 text-red-700 rounded-xl text-sm border border-red-100">
          Impossible de charger les filtres pour le moment.
        </div>
      </aside>
    );
  }

  if (!apiFilters) {
    return (
      <aside className="mb-8 w-full shrink-0 pr-0 md:mb-0 md:w-64 md:pr-6 lg:sticky lg:top-6 lg:self-start lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto h-96 bg-gray-50 rounded-2xl border border-gray-100 hidden lg:flex items-center justify-center">
        <span className="text-gray-600 text-sm">Chargement des filtres...</span>
      </aside>
    );
  }

  const exposureOrder = ['Sun', 'Partial Shade', 'Shade'];
  const waterOrder = ['Low', 'Medium', 'High'];
  // Du plus acide au plus alcalin. Une valeur ajoutée depuis l'admin n'est pas dans cette liste : elle passe à la fin.
  const phOrder = ['Acide', 'Neutre', 'Alcalin'];
  const phRank = (label) => (phOrder.includes(label) ? phOrder.indexOf(label) : phOrder.length);

  const translateLabel = (technicalValue) => {
    const dictionary = {
      'Sun': 'Plein Soleil',
      'Partial Shade': 'Mi-ombre',
      'Shade': 'Ombre',
      'Low': 'Arrosage faible',
      'Medium': 'Arrosage moyen',
      'High': 'Arrosage élevé',
    };
    return dictionary[technicalValue] || technicalValue;
  };

  const options = {
    categories: apiFilters.categories || [],
    subcategories: apiFilters.subcategories || [],
    expositions: (apiFilters.expositions || [])
      .map(({ id }) => ({ id, label: translateLabel(id) }))
      .sort((a, b) => exposureOrder.indexOf(a.id) - exposureOrder.indexOf(b.id)),
    water: (apiFilters.water || [])
      .map(({ id }) => ({ id, label: translateLabel(id) }))
      .sort((a, b) => waterOrder.indexOf(a.id) - waterOrder.indexOf(b.id)),
    soilTypes: apiFilters.soil_types || [],
    soilPh: [...(apiFilters.soil_ph || [])].sort((a, b) => phRank(a.label) - phRank(b.label)),
    criteria: apiFilters.criteria || [],
  };

  const showBotanicalFilters = mode !== 'jardinage';

  // Libellé d'une valeur de filtre à partir de la liste d'options chargée depuis l'API
  const labelOf = (list, id) => list.find((item) => String(item.id) === String(id))?.label ?? id;

  // Les filtres actifs sous forme de pastilles (barre mobile). Retirer une pastille réutilise
  // exactement la logique des cases à cocher : une catégorie retire aussi ses sous-catégories.
  const chips = [
    ...activeCategories.map((id) => ({ key: `cat-${id}`, label: labelOf(options.categories, id), onRemove: () => handleCheckboxChange('categories', id) })),
    ...activeSubcategories.map((id) => ({ key: `subcat-${id}`, label: labelOf(options.subcategories, id), onRemove: () => handleCheckboxChange('subcategories', id) })),
    ...activeExpositions.map((id) => ({ key: `exp-${id}`, label: translateLabel(id), onRemove: () => handleCheckboxChange('expositions', id) })),
    ...activeWater.map((id) => ({ key: `water-${id}`, label: translateLabel(id), onRemove: () => handleCheckboxChange('water', id) })),
    ...activeSoilTypes.map((id) => ({ key: `soil-type-${id}`, label: `Sol : ${labelOf(options.soilTypes, id)}`, onRemove: () => handleCheckboxChange('soil_types', id) })),
    ...activeSoilPh.map((id) => ({ key: `soil-ph-${id}`, label: `pH : ${labelOf(options.soilPh, id)}`, onRemove: () => handleCheckboxChange('soil_ph', id) })),
    ...activeCriteria.map((id) => ({ key: `criteria-${id}`, label: labelOf(options.criteria, id), onRemove: () => handleCheckboxChange('criteria', id) })),
  ];
  if (activePrice.min !== '' || activePrice.max !== '') {
    chips.push({
      key: 'price',
      label: `${activePrice.min !== '' ? activePrice.min : MIN} – ${activePrice.max !== '' ? activePrice.max : MAX} €`,
      onRemove: resetPrice,
    });
  }

  // Les sections de filtres (catégories → prix) sont partagées : la sidebar desktop et le panneau mobile
  // affichent exactement le même contenu, avec les mêmes handlers.
  const filterSections = (
    <>
        <FilterGroup title="Catégories" items={options.categories} selected={activeCategories} onToggle={(id) => handleCheckboxChange('categories', id)} />

        {activeCategories.length > 0 && (
          <FilterGroup title="Sous-catégories" items={options.subcategories} selected={activeSubcategories} onToggle={(id) => handleCheckboxChange('subcategories', id)} />
        )}

        {showBotanicalFilters && (
          <>
            <FilterGroup title="Exposition" items={options.expositions} selected={activeExpositions} onToggle={(id) => handleCheckboxChange('expositions', id)} />
            <FilterGroup title="Besoins en eau" items={options.water} selected={activeWater} onToggle={(id) => handleCheckboxChange('water', id)} />
            <FilterGroup title="Nature du sol" items={options.soilTypes} selected={activeSoilTypes} onToggle={(id) => handleCheckboxChange('soil_types', id)} />
            <FilterGroup title="pH du sol" items={options.soilPh} selected={activeSoilPh} onToggle={(id) => handleCheckboxChange('soil_ph', id)} />
            <FilterGroup title="Critères" items={options.criteria} selected={activeCriteria} onToggle={(id) => handleCheckboxChange('criteria', id)} />
          </>
        )}

        <div role="group" aria-label="Prix" className="mt-6 border-t border-gray-100 pt-6">
          <div className="flex items-center justify-between">
            <p className="mb-3 text-sm font-semibold text-jardinerie-text">Prix</p>
            <button type="button" onClick={resetPrice} className="text-xs text-gray-600 underline hover:text-gray-900">
              Réinitialiser<span className="sr-only"> le prix</span>
            </button>
          </div>

          <div className="rounded-md bg-gray-50 p-3">
            <div className="flex items-center justify-between">
              {/* Repères visuels : le nom complet des champs est dans leur aria-label */}
              <span className="text-xs text-gray-600" aria-hidden="true">Min</span>
              <span className="text-xs text-gray-600" aria-hidden="true">Max</span>
            </div>
            <div className="mt-2 flex items-center space-x-3">
              <input
                type="number" aria-label="Min : prix minimum en euros" min={MIN} max={MAX} value={priceMin}
                onChange={(e) => handleMinInput(e.target.value)}
                onBlur={commitPriceChange}
                onKeyDown={(e) => e.key === 'Enter' && commitPriceChange()}
                className="w-24 rounded-md border border-gray-200 p-1 text-sm bg-white"
              />
              <div className="flex-1" />
              <input
                type="number" aria-label="Max : prix maximum en euros" min={MIN} max={MAX} value={priceMax}
                onChange={(e) => handleMaxInput(e.target.value)}
                onBlur={commitPriceChange}
                onKeyDown={(e) => e.key === 'Enter' && commitPriceChange()}
                className="w-24 rounded-md border border-gray-200 p-1 text-sm bg-white"
              />
            </div>

            <div className="relative mt-3 h-6">
              <div className="pointer-events-none absolute left-0 right-0 top-2 h-2 rounded-full bg-gray-200" />
              
              <div
                className="pointer-events-none absolute top-2 h-2 rounded-full bg-jardinerie-primary"
                style={{
                  left: `${((priceMin - MIN) / (MAX - MIN)) * 100}%`,
                  right: `${100 - ((priceMax - MIN) / (MAX - MIN)) * 100}%`,
                }}
              />
              
              <input
                type="range" aria-label="Prix minimum" aria-valuetext={`${priceMin} €`} min={MIN} max={MAX} value={priceMin}
                onChange={(e) => handleMinInput(e.target.value)}
                onMouseUp={commitPriceChange}
                onTouchEnd={commitPriceChange}
                onKeyUp={(e) => e.key.startsWith('Arrow') && commitPriceChange()}
                className="absolute left-0 right-0 top-0 h-6 w-full appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-moz-range-thumb]:pointer-events-auto"
                style={{ zIndex: priceMin > MAX * 0.5 ? 25 : 20 }}
              />
              <input
                type="range" aria-label="Prix maximum" aria-valuetext={`${priceMax} €`} min={MIN} max={MAX} value={priceMax}
                onChange={(e) => handleMaxInput(e.target.value)}
                onMouseUp={commitPriceChange}
                onTouchEnd={commitPriceChange}
                onKeyUp={(e) => e.key.startsWith('Arrow') && commitPriceChange()}
                className="absolute left-0 right-0 top-0 h-6 w-full appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-moz-range-thumb]:pointer-events-auto"
                style={{ zIndex: priceMin > MAX * 0.5 ? 20 : 25 }}
              />
            </div>

            <div className="mt-2 text-right text-xs text-gray-600">
              {priceMin === priceMax ? `${priceMin} €` : `${priceMin} € — ${priceMax} €`}
            </div>
          </div>
        </div>
    </>
  );

  return (
    <>
      {/* Desktop (lg et plus) : sidebar collante à gauche */}
      <aside className="hidden w-64 shrink-0 pr-6 lg:sticky lg:top-6 lg:block lg:self-start lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto">
        <div className="rounded-2xl border border-jardinerie-primary/10 bg-white p-5 shadow-sm">

        <div className="mb-6 flex items-center justify-between border-b border-gray-100 pb-4">
          <h2 className="font-bold uppercase tracking-wider text-jardinerie-text">Filtres</h2>
          {hasActiveFilters && (
            <button type="button" onClick={onReset} className="text-xs font-medium text-red-600 underline transition-colors hover:text-red-700">
              Effacer tout
            </button>
          )}
        </div>

          {filterSections}

        </div>
      </aside>

      {/* Mobile et tablette (sous lg) : pastilles, barre du bas et panneau coulissant */}
      <MobileFilters
        chips={chips}
        activeCount={chips.length}
        resultCount={resultCount}
        onReset={onReset}
      >
        {filterSections}
      </MobileFilters>
    </>
  );
}
