'use client';

import { useState, useRef } from 'react';
import Papa from 'papaparse';
import { kml as kmlToGeoJSON } from '@tmcw/togeojson';
import LegendEditor from './LegendEditor';

export default function LayerPanel({ layers, features, onLayersChange, onImportFeatures, legendItems, onLegendChange }) {
  const [expanded, setExpanded] = useState({});
  const [renaming, setRenaming] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [importPreview, setImportPreview] = useState(null);
  const csvRef = useRef();
  const kmlRef = useRef();

  function toggleLayer(id) {
    const updated = layers.map((l) => l.id === id ? { ...l, visible: !l.visible } : l);
    onLayersChange(updated);
  }

  function deleteLayer(id) {
    if (layers.length <= 1) return;
    onLayersChange(layers.filter((l) => l.id !== id));
  }

  function startRename(layer) {
    setRenaming(layer.id);
    setRenameValue(layer.name);
  }

  function commitRename(id) {
    if (renameValue.trim()) {
      onLayersChange(layers.map((l) => l.id === id ? { ...l, name: renameValue.trim() } : l));
    }
    setRenaming(null);
  }

  function addBlankLayer() {
    const name = `Layer ${layers.length + 1}`;
    const newLayer = { id: crypto.randomUUID(), name, visible: true };
    onLayersChange([...layers, newLayer]);
    setShowAddMenu(false);
  }

  function handleCSVFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    setShowAddMenu(false);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows = results.data;
        const headers = Object.keys(rows[0] || {}).map((h) => h.toLowerCase());
        const latKey = headers.find((h) => h === 'lat' || h === 'latitude');
        const lngKey = headers.find((h) => h === 'lng' || h === 'lon' || h === 'longitude');
        const nameKey = headers.find((h) => h === 'name' || h === 'title');

        if (!latKey || !lngKey) {
          alert('CSV must have lat/latitude and lng/lon/longitude columns.');
          return;
        }

        const points = rows
          .map((r) => {
            const lat = parseFloat(r[Object.keys(r).find((k) => k.toLowerCase() === latKey)]);
            const lng = parseFloat(r[Object.keys(r).find((k) => k.toLowerCase() === lngKey)]);
            const name = nameKey
              ? r[Object.keys(r).find((k) => k.toLowerCase() === nameKey)]
              : 'Point';
            return isNaN(lat) || isNaN(lng) ? null : { lat, lng, name };
          })
          .filter(Boolean);

        setImportPreview({
          type: 'csv',
          name: file.name.replace(/\.[^.]+$/, ''),
          points,
        });
      },
    });
    e.target.value = '';
  }

  function handleKMLFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    setShowAddMenu(false);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const parser = new DOMParser();
      const kmlDoc = parser.parseFromString(ev.target.result, 'text/xml');
      const geoJson = kmlToGeoJSON(kmlDoc);

      const docName =
        kmlDoc.querySelector('Document > name')?.textContent ||
        file.name.replace(/\.[^.]+$/, '');

      const points = [];
      const polygons = [];

      for (const feat of geoJson.features) {
        const name = feat.properties?.name || 'Feature';
        if (feat.geometry?.type === 'Point') {
          const [lng, lat] = feat.geometry.coordinates;
          points.push({ lat, lng, name });
        } else if (feat.geometry?.type === 'Polygon') {
          polygons.push({ name, vertices: feat.geometry.coordinates[0].map(([lng, lat]) => [lat, lng]) });
        }
      }

      setImportPreview({ type: 'kml', name: docName, points, polygons });
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function confirmImport() {
    if (!importPreview) return;
    const newLayer = { id: crypto.randomUUID(), name: importPreview.name, visible: true };
    onLayersChange([...layers, newLayer]);
    onImportFeatures(newLayer.id, importPreview);
    setImportPreview(null);
  }

  return (
    <div className="w-72 bg-white border-r border-slate-200 flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 shrink-0">
        <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wide">Layers</h2>
        <div className="relative">
          <button
            onClick={() => setShowAddMenu((v) => !v)}
            className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-xs font-medium px-2 py-1 rounded-md hover:bg-blue-50 transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Layer
          </button>
          {showAddMenu && (
            <div className="absolute right-0 top-8 bg-white border border-slate-200 rounded-lg shadow-lg w-44 z-10 py-1">
              <button onClick={addBlankLayer} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors">Blank Layer</button>
              <button onClick={() => csvRef.current.click()} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors">Import CSV</button>
              <button onClick={() => kmlRef.current.click()} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors">Import KML</button>
            </div>
          )}
        </div>
      </div>

      <input ref={csvRef} type="file" accept=".csv" className="hidden" onChange={handleCSVFile} />
      <input ref={kmlRef} type="file" accept=".kml,.kmz" className="hidden" onChange={handleKMLFile} />

      <div className="flex-1 overflow-y-auto">
        {layers.map((layer) => {
          const layerFeatures = features.filter((f) => f.layerId === layer.id);
          const isExpanded = expanded[layer.id];
          return (
            <div key={layer.id} className="border-b border-slate-100">
              <div className="flex items-center gap-1.5 px-3 py-2.5 hover:bg-slate-50 transition-colors group">
                <button
                  onClick={() => toggleLayer(layer.id)}
                  className={`shrink-0 w-5 h-5 flex items-center justify-center rounded transition-colors ${
                    layer.visible ? 'text-blue-500 hover:text-blue-600' : 'text-slate-300 hover:text-slate-400'
                  }`}
                  title={layer.visible ? 'Hide layer' : 'Show layer'}
                >
                  {layer.visible ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="1.75" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="1.75" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12c1.292 4.338 5.31 7.5 10.066 7.5.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  )}
                </button>
                {renaming === layer.id ? (
                  <input
                    autoFocus
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onBlur={() => commitRename(layer.id)}
                    onKeyDown={(e) => { if (e.key === 'Enter') commitRename(layer.id); }}
                    className="flex-1 text-sm border border-blue-400 rounded-md px-2 py-0.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                ) : (
                  <button
                    className="flex-1 text-left text-sm text-slate-700 font-medium truncate"
                    onClick={() => setExpanded((v) => ({ ...v, [layer.id]: !isExpanded }))}
                  >
                    <span className="flex items-center gap-1">
                      <svg className={`w-3 h-3 text-slate-400 transition-transform ${isExpanded ? 'rotate-90' : ''}`} fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                      </svg>
                      {layer.name}
                    </span>
                  </button>
                )}
                <span className="text-[10px] font-medium text-slate-400 bg-slate-100 rounded-full px-1.5 py-0.5 tabular-nums">{layerFeatures.length}</span>
                <button
                  onClick={() => startRename(layer)}
                  className="text-slate-300 hover:text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Rename"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487z" />
                  </svg>
                </button>
                {layers.length > 1 && (
                  <button
                    onClick={() => deleteLayer(layer.id)}
                    className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Delete layer"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                    </svg>
                  </button>
                )}
              </div>

              {isExpanded && layerFeatures.length > 0 && (
                <div className="bg-slate-50/50 pl-10 pr-3 pb-2">
                  {layerFeatures.map((f) => (
                    <div key={f.id} className="flex items-center gap-2 py-1">
                      {f.type === 'marker' ? (
                        <svg className="w-3 h-3 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                        </svg>
                      ) : (
                        <svg className="w-3 h-3 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 3l12 4.5-6 10.5L3 13.5 6 3z" />
                        </svg>
                      )}
                      <span className="text-xs text-slate-600 truncate">{f.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {legendItems && (
        <div className="border-t border-slate-200 p-3 shrink-0">
          <LegendEditor legendItems={legendItems} onChange={onLegendChange} />
        </div>
      )}

      {importPreview && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full mx-4">
            <h3 className="font-bold text-slate-800 mb-2">Import Preview</h3>
            <p className="text-slate-600 text-sm mb-4">
              Layer: <strong>{importPreview.name}</strong>
              <br />
              Found {importPreview.points?.length || 0} points
              {importPreview.polygons?.length ? ` and ${importPreview.polygons.length} polygons` : ''}.
              Import?
            </p>
            <div className="flex gap-3">
              <button onClick={() => setImportPreview(null)} className="flex-1 border border-slate-300 text-slate-700 py-2 rounded-lg text-sm">Cancel</button>
              <button onClick={confirmImport} className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm hover:bg-blue-700">Import</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
