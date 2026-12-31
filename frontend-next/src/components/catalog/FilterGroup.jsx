/**
 * Un groupe de cases à cocher du catalogue. <fieldset> + <legend> : le lecteur d'écran annonce le nom du groupe
 * avec chaque case (« pH du sol, Neutre »), sinon « Neutre » ou « Drainé » seuls n'ont pas de sens.
 *
 * @param {string} title - Nom du groupe
 * @param {{ id: string|number, label: string }[]} items - Valeurs proposées
 * @param {string[]} selected - Identifiants cochés
 * @param {(id: string|number) => void} onToggle - Coche ou décoche une valeur
 */
export default function FilterGroup({ title, items, selected, onToggle }) {
  if (items.length === 0) return null;

  return (
    <fieldset className="mb-6">
      <legend className="mb-3 text-sm font-semibold text-jardinerie-text">{title}</legend>
      <div className="flex flex-col space-y-2">
        {items.map((item) => (
          <label key={item.id} className="group flex cursor-pointer items-center space-x-3">
            <input
              type="checkbox"
              className="form-checkbox h-4 w-4 shrink-0 rounded border-gray-300 accent-jardinerie-primary focus:ring-2 focus:ring-jardinerie-primary"
              checked={selected.includes(String(item.id))}
              onChange={() => onToggle(item.id)}
            />
            <span className="text-sm text-gray-600 transition-colors group-hover:text-jardinerie-primary">{item.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
