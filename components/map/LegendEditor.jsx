'use client';

import IconPicker from './IconPicker';

function makeLegendItem() {
  return {
    id: crypto.randomUUID(),
    label: 'Legend item',
    description: '',
    type: 'shape',
    color: '#457b9d',
    borderColor: '#1d3557',
    opacity: 70,
    icon: 'marker',
    customIconData: '',
  };
}

export default function LegendEditor({ legendItems, onChange }) {
  function updateItem(id, patch) {
    onChange(legendItems.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  function removeItem(id) {
    onChange(legendItems.filter((item) => item.id !== id));
  }

  function addItem() {
    onChange([...legendItems, makeLegendItem()]);
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-800">Legend</h3>
        <button
          onClick={addItem}
          className="text-xs px-2 py-1 rounded-md bg-blue-600 text-white hover:bg-blue-700"
        >
          + Add Item
        </button>
      </div>

      {legendItems.length === 0 && (
        <p className="text-xs text-slate-500">No legend items yet. Add entries manually.</p>
      )}

      <div className="space-y-3 max-h-[45vh] overflow-y-auto pr-1">
        {legendItems.map((item) => (
          <div key={item.id} className="border border-slate-200 rounded-lg p-3 space-y-2 bg-slate-50">
            <div className="flex items-center justify-between">
              <input
                value={item.label}
                onChange={(e) => updateItem(item.id, { label: e.target.value })}
                className="text-sm font-medium bg-white border border-slate-300 rounded px-2 py-1 w-full mr-2"
                placeholder="Label"
              />
              <button
                onClick={() => removeItem(item.id)}
                className="text-xs text-red-600 hover:text-red-700"
              >
                Remove
              </button>
            </div>

            <textarea
              value={item.description || ''}
              onChange={(e) => updateItem(item.id, { description: e.target.value })}
              rows={2}
              className="w-full text-xs border border-slate-300 rounded px-2 py-1 resize-none bg-white"
              placeholder="Description (optional)"
            />

            <div>
              <label className="block text-xs text-slate-600 mb-1">Legend Type</label>
              <select
                value={item.type}
                onChange={(e) => updateItem(item.id, { type: e.target.value })}
                className="w-full text-xs border border-slate-300 rounded px-2 py-1 bg-white"
              >
                <option value="shape">Shape</option>
                <option value="point">Point</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-slate-600 mb-1">Color</label>
                <input
                  type="color"
                  value={item.color}
                  onChange={(e) => updateItem(item.id, { color: e.target.value })}
                  className="w-full h-8 border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Border</label>
                <input
                  type="color"
                  value={item.borderColor || '#1d3557'}
                  onChange={(e) => updateItem(item.id, { borderColor: e.target.value })}
                  className="w-full h-8 border border-slate-300 rounded"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-600 mb-1">Opacity: {item.opacity}%</label>
              <input
                type="range"
                min={0}
                max={100}
                value={item.opacity}
                onChange={(e) => updateItem(item.id, { opacity: Number(e.target.value) })}
                className="w-full"
              />
            </div>

            {item.type === 'point' && (
              <div>
                <label className="block text-xs text-slate-600 mb-1">Point Icon</label>
                <IconPicker
                  selected={item.icon || 'marker'}
                  customIconData={item.customIconData || ''}
                  onSelect={({ iconKey, customIconData }) => updateItem(item.id, { icon: iconKey, customIconData: customIconData || '' })}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
