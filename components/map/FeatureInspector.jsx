'use client';

import { useMemo, useState } from 'react';
import IconPicker from './IconPicker';

const PRESET_COLORS = [
  '#e63946', '#f4a261', '#2a9d8f', '#264653',
  '#457b9d', '#a8dadc', '#6a4c93', '#1d3557',
];

function createInitialDraft(feature, layers) {
  if (!feature) return null;
  return {
    name: feature.name || '',
    notes: feature.notes || '',
    layerId: feature.layerId || layers[0]?.id || '',
    color: feature.color || '#e63946',
    icon: feature.icon || 'marker',
    customIconData: feature.customIconData || '',
    markerOpacity: Math.round((feature.markerOpacity ?? 1) * 100),
    fillColor: feature.fillColor || '#457b9d',
    borderColor: feature.borderColor || '#1d3557',
    fillOpacity: Math.round((feature.fillOpacity ?? 0.4) * 100),
    borderOpacity: Math.round((feature.borderOpacity ?? 1) * 100),
  };
}

export default function FeatureInspector({ feature, layers, onSave, onDelete, onOpenMarkerModal, onOpenPolygonModal }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(() => createInitialDraft(feature, layers));

  const layerName = useMemo(() => layers.find((l) => l.id === feature?.layerId)?.name || 'Layer', [layers, feature]);

  if (!feature || !draft) {
    return null;
  }

  async function handleSave() {
    const payload = {
      name: draft.name.trim(),
      notes: draft.notes,
      layerId: draft.layerId,
    };

    if (feature.type === 'marker') {
      payload.color = draft.color;
      payload.icon = draft.icon;
      payload.customIconData = draft.customIconData || '';
      payload.markerOpacity = draft.markerOpacity / 100;
    } else {
      payload.fillColor = draft.fillColor;
      payload.borderColor = draft.borderColor;
      payload.fillOpacity = draft.fillOpacity / 100;
      payload.borderOpacity = draft.borderOpacity / 100;
    }

    await onSave(payload);
    setEditing(false);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-slate-500">Layer: {layerName}</p>
        <button
          onClick={() => setEditing((v) => !v)}
          className="text-xs px-2.5 py-1 border border-slate-200 rounded-md text-slate-600 hover:bg-slate-50 font-medium transition-colors"
        >
          {editing ? 'Cancel' : 'Edit'}
        </button>
      </div>

      {!editing ? (
        <>
          <div>
            <p className="text-xs uppercase text-slate-400">Name</p>
            <p className="text-sm text-slate-800">{feature.name || 'Untitled'}</p>
          </div>
          <div>
            <p className="text-xs uppercase text-slate-400">Notes</p>
            <p className="text-sm text-slate-700 whitespace-pre-wrap">{feature.notes || '—'}</p>
          </div>
          <div className="flex gap-2">
            {feature.type === 'marker' ? (
              <button
                onClick={onOpenMarkerModal}
                className="flex-1 text-xs py-1.5 border border-slate-300 rounded-md hover:bg-slate-50 text-slate-700"
              >
                Open full editor
              </button>
            ) : (
              <button
                onClick={onOpenPolygonModal}
                className="flex-1 text-xs py-1.5 border border-slate-300 rounded-md hover:bg-slate-50 text-slate-700"
              >
                Open full editor
              </button>
            )}
            <button
              onClick={onDelete}
              className="px-3 text-xs py-1.5 bg-red-50 text-red-600 border border-red-200 rounded-md hover:bg-red-100"
            >
              Delete
            </button>
          </div>
        </>
      ) : (
        <>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Name</label>
            <input
              value={draft.name}
              onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
              className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Notes</label>
            <textarea
              value={draft.notes}
              onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))}
              rows={2}
              className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm resize-none"
            />
          </div>

          {layers.length > 1 && (
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Layer</label>
              <select
                value={draft.layerId}
                onChange={(e) => setDraft((d) => ({ ...d, layerId: e.target.value }))}
                className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm"
              >
                {layers.map((l) => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
            </div>
          )}

          {feature.type === 'marker' ? (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Color</label>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setDraft((d) => ({ ...d, color: c }))}
                      className={`w-6 h-6 rounded-full border-2 ${draft.color === c ? 'border-slate-700' : 'border-transparent'}`}
                      style={{ background: c }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Opacity: {draft.markerOpacity}%</label>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={draft.markerOpacity}
                  onChange={(e) => setDraft((d) => ({ ...d, markerOpacity: Number(e.target.value) }))}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Icon</label>
                <IconPicker
                  selected={draft.icon}
                  customIconData={draft.customIconData}
                  onSelect={({ iconKey, customIconData }) => setDraft((d) => ({ ...d, icon: iconKey, customIconData: customIconData || '' }))}
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Fill Color</label>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setDraft((d) => ({ ...d, fillColor: c }))}
                      className={`w-6 h-6 rounded-full border-2 ${draft.fillColor === c ? 'border-slate-700' : 'border-transparent'}`}
                      style={{ background: c }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Border Color</label>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setDraft((d) => ({ ...d, borderColor: c }))}
                      className={`w-6 h-6 rounded-full border-2 ${draft.borderColor === c ? 'border-slate-700' : 'border-transparent'}`}
                      style={{ background: c }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Fill Opacity: {draft.fillOpacity}%</label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={draft.fillOpacity}
                  onChange={(e) => setDraft((d) => ({ ...d, fillOpacity: Number(e.target.value) }))}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Border Opacity: {draft.borderOpacity}%</label>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={draft.borderOpacity}
                  onChange={(e) => setDraft((d) => ({ ...d, borderOpacity: Number(e.target.value) }))}
                  className="w-full"
                />
              </div>
            </>
          )}

          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={!draft.name.trim()}
              className="flex-1 text-xs py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              Save changes
            </button>
            <button
              onClick={onDelete}
              className="px-3 text-xs py-1.5 bg-red-50 text-red-600 border border-red-200 rounded-md hover:bg-red-100"
            >
              Delete
            </button>
          </div>
        </>
      )}
    </div>
  );
}
