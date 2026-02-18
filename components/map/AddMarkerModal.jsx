'use client';

import { useState } from 'react';
import IconPicker from './IconPicker';

const PRESET_COLORS = [
  '#e63946', '#f4a261', '#2a9d8f', '#264653',
  '#457b9d', '#a8dadc', '#6a4c93', '#1d3557',
];

export default function AddMarkerModal({ layers, prefill, onSave, onClose }) {
  const [name, setName] = useState(prefill?.name || '');
  const [notes, setNotes] = useState(prefill?.notes || '');
  const [color, setColor] = useState(prefill?.color || '#e63946');
  const [icon, setIcon] = useState(prefill?.icon || 'marker');
  const [customIconData, setCustomIconData] = useState(prefill?.customIconData || '');
  const [markerOpacity, setMarkerOpacity] = useState(Math.round((prefill?.markerOpacity ?? 1) * 100));
  const [layerId, setLayerId] = useState(prefill?.layerId || layers[0]?.id || '');

  function handleSave() {
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      notes,
      color,
      icon,
      customIconData,
      markerOpacity: markerOpacity / 100,
      layerId,
    });
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-1000">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm mx-4 max-h-[90vh] overflow-y-auto">
        <h2 className="text-lg font-bold text-slate-800 mb-4">Add Marker</h2>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Name *</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Location name"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Optional notes"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Color</label>
            <div className="flex gap-2 flex-wrap">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-full border-2 transition-transform ${
                    color === c ? 'border-slate-800 scale-110' : 'border-transparent'
                  }`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Icon</label>
            <IconPicker
              selected={icon}
              customIconData={customIconData}
              onSelect={({ iconKey, customIconData: nextCustom }) => {
                setIcon(iconKey);
                setCustomIconData(nextCustom || '');
              }}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Opacity: {markerOpacity}%</label>
            <input
              type="range"
              min={20}
              max={100}
              value={markerOpacity}
              onChange={(e) => setMarkerOpacity(Number(e.target.value))}
              className="w-full"
            />
          </div>
          {layers.length > 1 && (
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Layer</label>
              <select
                value={layerId}
                onChange={(e) => setLayerId(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none"
              >
                {layers.map((l) => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
            </div>
          )}
        </div>
        <div className="flex gap-3 mt-5">
          <button
            onClick={onClose}
            className="flex-1 border border-slate-300 text-slate-700 py-2 rounded-lg text-sm hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim()}
            className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50"
          >
            {prefill ? 'Save Marker' : 'Add Marker'}
          </button>
        </div>
      </div>
    </div>
  );
}
