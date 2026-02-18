'use client';

import { useState } from 'react';

const PRESET_COLORS = [
  '#e63946', '#f4a261', '#2a9d8f', '#264653',
  '#457b9d', '#a8dadc', '#6a4c93', '#1d3557',
];

export default function PolygonModal({ layers, prefill, onSave, onClose }) {
  const [name, setName] = useState(prefill?.name || '');
  const [notes, setNotes] = useState(prefill?.notes || '');
  const [fillColor, setFillColor] = useState(prefill?.fillColor || '#457b9d');
  const [borderColor, setBorderColor] = useState(prefill?.borderColor || '#1d3557');
  const [fillOpacity, setFillOpacity] = useState(Math.round((prefill?.fillOpacity ?? 0.4) * 100));
  const [borderOpacity, setBorderOpacity] = useState(Math.round((prefill?.borderOpacity ?? 1) * 100));
  const [layerId, setLayerId] = useState(prefill?.layerId || layers[0]?.id || '');

  function handleSave() {
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      notes,
      fillColor,
      borderColor,
      fillOpacity: fillOpacity / 100,
      borderOpacity: borderOpacity / 100,
      layerId,
    });
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-1000">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm mx-4">
        <h2 className="text-lg font-bold text-slate-800 mb-4">Polygon Properties</h2>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Name *</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Region name"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none resize-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Fill Color</label>
            <div className="flex gap-2 flex-wrap">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setFillColor(c)}
                  className={`w-7 h-7 rounded-full border-2 ${fillColor === c ? 'border-slate-800 scale-110' : 'border-transparent'}`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Border Color</label>
            <div className="flex gap-2 flex-wrap">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setBorderColor(c)}
                  className={`w-7 h-7 rounded-full border-2 ${borderColor === c ? 'border-slate-800 scale-110' : 'border-transparent'}`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Fill Opacity: {fillOpacity}%
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={fillOpacity}
              onChange={(e) => setFillOpacity(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Border Opacity: {borderOpacity}%
            </label>
            <input
              type="range"
              min={20}
              max={100}
              value={borderOpacity}
              onChange={(e) => setBorderOpacity(Number(e.target.value))}
              className="w-full"
            />
          </div>
          {layers.length > 1 && (
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Layer</label>
              <select
                value={layerId}
                onChange={(e) => setLayerId(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              >
                {layers.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>
          )}
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 border border-slate-300 text-slate-700 py-2 rounded-lg text-sm hover:bg-slate-50">
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim()}
            className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50"
          >
            {prefill ? 'Save Polygon' : 'Add Polygon'}
          </button>
        </div>
      </div>
    </div>
  );
}
