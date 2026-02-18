'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Polygon, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { subscribeToFeatures, addFeature, updateFeature, deleteFeature, updateMap } from '../../lib/firestore';
import LayerPanel from './LayerPanel';
import SearchBar from './SearchBar';
import AddMarkerModal from './AddMarkerModal';
import PolygonModal from './PolygonModal';
import FeatureInspector from './FeatureInspector';
import { createDivIcon } from './IconPicker';

const TOOL = { PAN: 'pan', MARKER: 'marker', POLYGON: 'polygon' };

// Map event handler component
function MapEvents({ tool, onMapClick, onMouseMove }) {
  const map = useMap();

  useEffect(() => {
    map.getContainer().style.cursor = tool === TOOL.POLYGON ? 'crosshair' : '';
  }, [map, tool]);

  useMapEvents({
    click: (e) => onMapClick(e),
    mousemove: (e) => onMouseMove(e),
  });
  return null;
}

// Preview polyline for polygon drawing
function PolygonPreview({ vertices, mousePos }) {
  const map = useMap();
  const polylineRef = useRef(null);
  const previewRef = useRef(null);

  useEffect(() => {
    if (polylineRef.current) { polylineRef.current.remove(); polylineRef.current = null; }
    if (previewRef.current) { previewRef.current.remove(); previewRef.current = null; }

    if (vertices.length >= 2) {
      polylineRef.current = L.polyline(vertices, { color: '#457b9d', weight: 2, dashArray: '4' }).addTo(map);
    }
    if (vertices.length >= 1 && mousePos) {
      previewRef.current = L.polyline([vertices[vertices.length - 1], mousePos], {
        color: '#457b9d', weight: 1.5, dashArray: '4', opacity: 0.6,
      }).addTo(map);
    }
    return () => {
      polylineRef.current?.remove();
      previewRef.current?.remove();
    };
  }, [vertices, mousePos, map]);

  return null;
}

export default function MapEditor({ mapDoc }) {
  const [layers, setLayers] = useState(mapDoc?.layers || [{ id: crypto.randomUUID(), name: 'Layer 1', visible: true }]);
  const [features, setFeatures] = useState([]);
  const [tool, setTool] = useState(TOOL.PAN);
  const [polygonVertices, setPolygonVertices] = useState([]);
  const [mousePos, setMousePos] = useState(null);
  const [showMarkerModal, setShowMarkerModal] = useState(false);
  const [markerPrefill, setMarkerPrefill] = useState(null);
  const [pendingMarkerLatLng, setPendingMarkerLatLng] = useState(null);
  const [showPolygonModal, setShowPolygonModal] = useState(false);
  const [polygonPrefill, setPolygonPrefill] = useState(null);
  const [mapName, setMapName] = useState(mapDoc?.name || 'Untitled Map');
  const [editingName, setEditingName] = useState(false);
  const [selectedFeatureId, setSelectedFeatureId] = useState(null);
  const [legendItems, setLegendItems] = useState(mapDoc?.legendItems || []);
  const mapRef = useRef(null);
  const mapId = mapDoc?.id;

  useEffect(() => {
    if (!mapId) return;
    return subscribeToFeatures(mapId, setFeatures);
  }, [mapId]);

  // Save layers to Firestore when they change
  useEffect(() => {
    if (!mapId) return;
    updateMap(mapId, { layers });
  }, [layers, mapId]);

  useEffect(() => {
    if (!mapId) return;
    updateMap(mapId, { legendItems });
  }, [legendItems, mapId]);

  function handleMapClick(e) {
    if (tool === TOOL.MARKER) {
      setPendingMarkerLatLng(e.latlng);
      setShowMarkerModal(true);
    } else if (tool === TOOL.POLYGON) {
      const newVerts = [...polygonVertices, [e.latlng.lat, e.latlng.lng]];

      // Close polygon on double-click or clicking near first vertex
      const isClose = polygonVertices.length >= 3 &&
        L.latLng(polygonVertices[0]).distanceTo(e.latlng) < 20;

      if (isClose) {
        setPolygonVertices([]);
        setShowPolygonModal(true);
        // Store vertices in a temp ref via state trick
        setPendingPolygonVertices(newVerts.slice(0, -1));
      } else {
        setPolygonVertices(newVerts);
      }
    } else {
      setSelectedFeatureId(null);
    }
  }

  const [pendingPolygonVertices, setPendingPolygonVertices] = useState([]);

  function handleMouseMove(e) {
    if (tool === TOOL.POLYGON) {
      setMousePos([e.latlng.lat, e.latlng.lng]);
    }
  }

  async function handleMarkerSave(data) {
    const latlng = pendingMarkerLatLng;
    if (!latlng) return;
    await addFeature(mapId, {
      type: 'marker',
      layerId: data.layerId,
      name: data.name,
      notes: data.notes || '',
      color: data.color,
      icon: data.icon,
      customIconData: data.customIconData || '',
      markerOpacity: data.markerOpacity ?? 1,
      coordinates: [latlng.lat, latlng.lng],
    });
    setShowMarkerModal(false);
    setPendingMarkerLatLng(null);
    setMarkerPrefill(null);
    setTool(TOOL.PAN);
  }

  async function handlePolygonSave(data) {
    const verts = showPolygonModal ? pendingPolygonVertices : polygonVertices;
    if (verts.length < 3) return;
    await addFeature(mapId, {
      type: 'polygon',
      layerId: data.layerId,
      name: data.name,
      notes: data.notes || '',
      vertices: verts,
      fillColor: data.fillColor,
      borderColor: data.borderColor,
      fillOpacity: data.fillOpacity,
      borderOpacity: data.borderOpacity ?? 1,
    });
    setShowPolygonModal(false);
    setPolygonVertices([]);
    setPendingPolygonVertices([]);
    setTool(TOOL.PAN);
  }

  function handleAddPoint(geocodeResult) {
    setMarkerPrefill({ name: geocodeResult.shortName });
    setPendingMarkerLatLng({ lat: geocodeResult.lat, lng: geocodeResult.lng });
    setShowMarkerModal(true);
  }

  async function handleImportFeatures(layerId, preview) {
    const featuresToAdd = [];
    for (const pt of preview.points || []) {
      featuresToAdd.push(addFeature(mapId, {
        type: 'marker',
        layerId,
        name: pt.name,
        notes: '',
        color: '#457b9d',
        icon: 'marker',
        markerOpacity: 1,
        coordinates: [pt.lat, pt.lng],
      }));
    }
    for (const poly of preview.polygons || []) {
      featuresToAdd.push(addFeature(mapId, {
        type: 'polygon',
        layerId,
        name: poly.name,
        notes: '',
        vertices: poly.vertices,
        fillColor: '#457b9d',
        borderColor: '#1d3557',
        fillOpacity: 0.4,
        borderOpacity: 1,
      }));
    }
    await Promise.all(featuresToAdd);
  }

  async function handleDeleteFeature(featureId) {
    await deleteFeature(mapId, featureId);
  }

  async function saveMapName(name) {
    await updateMap(mapId, { name });
    setEditingName(false);
  }

  const visibleLayerIds = new Set(layers.filter((l) => l.visible).map((l) => l.id));
  const selectedFeature = features.find((f) => f.id === selectedFeatureId) || null;

  async function handleSelectedFeatureSave(data) {
    if (!selectedFeature) return;
    await updateFeature(mapId, selectedFeature.id, data);
  }

  async function handleSelectedFeatureDelete() {
    if (!selectedFeature) return;
    await deleteFeature(mapId, selectedFeature.id);
    setSelectedFeatureId(null);
  }

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Layer panel */}
      <LayerPanel
        layers={layers}
        features={features}
        onLayersChange={setLayers}
        onImportFeatures={handleImportFeatures}
        legendItems={legendItems}
        onLegendChange={setLegendItems}
      />

      {/* Map area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Toolbar */}
        <div className="bg-white border-b border-slate-200 px-3 py-1.5 flex items-center gap-1.5 z-10 shrink-0">
          {editingName ? (
            <input
              autoFocus
              defaultValue={mapName}
              onBlur={(e) => { setMapName(e.target.value); saveMapName(e.target.value); }}
              onKeyDown={(e) => { if (e.key === 'Enter') { setMapName(e.target.value); saveMapName(e.target.value); } }}
              className="text-sm font-semibold border border-blue-400 rounded-md px-2.5 py-1 w-44 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          ) : (
            <button
              onClick={() => setEditingName(true)}
              className="group flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-slate-900 px-2 py-1 rounded-md hover:bg-slate-50 transition-colors"
              title="Click to rename"
            >
              {mapName}
              <svg className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487z" />
              </svg>
            </button>
          )}

          <div className="w-px h-6 bg-slate-200 mx-1" />

          <SearchBar mapRef={mapRef} onAddPoint={handleAddPoint} />

          <div className="w-px h-6 bg-slate-200 mx-1" />

          {/* Tool buttons */}
          <div className="flex items-center bg-slate-100 rounded-lg p-0.5 gap-0.5">
            <button
              onClick={() => { setTool(TOOL.PAN); setPolygonVertices([]); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                tool === TOOL.PAN
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
              title="Pan & select"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="1.75" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.042 21.672L13.684 16.6m0 0l-2.51 2.225.569-9.47 5.227 7.917-3.286-.672zM12 2.25V4.5m5.834.166l-1.591 1.591M20.25 10.5H18M7.757 14.743l-1.59 1.59M6 10.5H3.75m4.007-4.243l-1.59-1.59" />
              </svg>
              Select
            </button>

            <button
              onClick={() => setTool(TOOL.MARKER)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                tool === TOOL.MARKER
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
              title="Place a marker"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="1.75" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
              </svg>
              Marker
            </button>

            <button
              onClick={() => {
                setTool(tool === TOOL.POLYGON ? TOOL.PAN : TOOL.POLYGON);
                setPolygonVertices([]);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                tool === TOOL.POLYGON
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
              title="Draw a polygon"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="1.75" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 3l12 4.5-6 10.5L3 13.5 6 3z" />
              </svg>
              Polygon
            </button>
          </div>

          {tool === TOOL.POLYGON && polygonVertices.length > 0 && (
            <div className="flex items-center gap-2 ml-1 pl-2 border-l border-slate-200">
              <span className="text-xs font-medium text-slate-500 tabular-nums">{polygonVertices.length} pts</span>
              {polygonVertices.length >= 3 && (
                <button
                  onClick={() => { setShowPolygonModal(true); setPendingPolygonVertices(polygonVertices); setPolygonVertices([]); }}
                  className="flex items-center gap-1 px-2.5 py-1 bg-green-600 text-white rounded-md text-xs font-medium hover:bg-green-700 transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                  Finish
                </button>
              )}
              <button
                onClick={() => setPolygonVertices([])}
                className="flex items-center gap-1 px-2.5 py-1 text-red-600 text-xs font-medium hover:bg-red-50 rounded-md transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
                Clear
              </button>
            </div>
          )}

          {tool === TOOL.MARKER && (
            <span className="text-xs text-blue-600 font-medium ml-1">Click map to place</span>
          )}

          <a
            href="/"
            className="ml-auto flex items-center gap-1 text-slate-400 hover:text-slate-600 text-sm transition-colors"
            title="Back to home"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="1.75" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
            </svg>
            Home
          </a>
        </div>

        {/* Leaflet Map */}
        <div className="flex-1 relative" style={{ zIndex: 0 }}>
          <MapContainer
            center={[56.1304, -106.3468]}
            zoom={4}
            className="w-full h-full"
            ref={mapRef}
            zoomControl={true}
            doubleClickZoom={false}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />
            <MapEvents tool={tool} onMapClick={handleMapClick} onMouseMove={handleMouseMove} />

            {/* Drawing preview */}
            {tool === TOOL.POLYGON && (
              <PolygonPreview vertices={polygonVertices} mousePos={mousePos} />
            )}

            {/* Render features */}
            {features
              .filter((f) => visibleLayerIds.has(f.layerId))
              .map((f) => {
                if (f.type === 'marker') {
                  const icon = createDivIcon(
                    f.color || '#e63946',
                    f.icon || 'marker',
                    f.customIconData || '',
                    f.markerOpacity ?? 1,
                    selectedFeatureId === f.id
                  );
                  return (
                    <Marker
                      key={f.id}
                      position={f.coordinates}
                      icon={icon}
                      eventHandlers={{
                        click: (e) => {
                          if (e.originalEvent) L.DomEvent.stopPropagation(e.originalEvent);
                          setSelectedFeatureId(f.id);
                        },
                      }}
                    />
                  );
                }
                if (f.type === 'polygon') {
                  return (
                    <Polygon
                      key={f.id}
                      positions={f.vertices}
                      eventHandlers={{
                        click: (e) => {
                          if (e.originalEvent) L.DomEvent.stopPropagation(e.originalEvent);
                          setSelectedFeatureId(f.id);
                        },
                      }}
                      pathOptions={{
                        color: f.borderColor || '#1d3557',
                        fillColor: f.fillColor || '#457b9d',
                        fillOpacity: f.fillOpacity ?? 0.4,
                        opacity: f.borderOpacity ?? 1,
                        weight: selectedFeatureId === f.id ? 3 : 2,
                      }}
                    />
                  );
                }
                return null;
              })}
          </MapContainer>

          {legendItems.length > 0 && (
            <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur border border-slate-200 rounded-xl shadow-lg p-3 w-64 max-h-72 overflow-y-auto">
              <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2">Map Legend</h4>
              <div className="space-y-2">
                {legendItems.map((item) => (
                  <div key={item.id} className="flex items-start gap-2">
                    <div className="mt-0.5 shrink-0">
                      {item.type === 'point' ? (
                        <div
                          className="w-6 h-7"
                          dangerouslySetInnerHTML={{
                            __html: createDivIcon(item.color || '#457b9d', item.icon || 'marker', item.customIconData || '', (item.opacity ?? 70) / 100, false).options.html,
                          }}
                        />
                      ) : (
                        <span
                          className="inline-block w-5 h-5 rounded-sm border"
                          style={{
                            backgroundColor: item.color || '#457b9d',
                            borderColor: item.borderColor || '#1d3557',
                            opacity: (item.opacity ?? 70) / 100,
                          }}
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-700 truncate">{item.label || 'Legend item'}</p>
                      {item.description && <p className="text-[11px] text-slate-500">{item.description}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {selectedFeature && (
        <div className="w-80 bg-white border-l border-slate-200 flex flex-col h-full">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 shrink-0">
            <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wide">
              {selectedFeature.type === 'marker' ? 'Point' : 'Shape'} Details
            </h2>
            <button
              onClick={() => setSelectedFeatureId(null)}
              className="text-slate-400 hover:text-slate-600 transition-colors"
              title="Close panel"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            <FeatureInspector
              key={selectedFeature?.id || 'none'}
              feature={selectedFeature}
              layers={layers}
              onSave={handleSelectedFeatureSave}
              onDelete={handleSelectedFeatureDelete}
              onOpenMarkerModal={() => {
                if (!selectedFeature || selectedFeature.type !== 'marker') return;
                setMarkerPrefill(selectedFeature);
                setPendingMarkerLatLng({ lat: selectedFeature.coordinates[0], lng: selectedFeature.coordinates[1] });
                setShowMarkerModal(true);
              }}
              onOpenPolygonModal={() => {
                if (!selectedFeature || selectedFeature.type !== 'polygon') return;
                setPolygonPrefill(selectedFeature);
                setPendingPolygonVertices(selectedFeature.vertices || []);
                setShowPolygonModal(true);
              }}
            />

          </div>
        </div>
      )}

      {/* Modals */}
      {showMarkerModal && (
        <AddMarkerModal
          layers={layers}
          prefill={markerPrefill}
          onSave={async (data) => {
            if (markerPrefill?.id) {
              await updateFeature(mapId, markerPrefill.id, {
                name: data.name,
                notes: data.notes || '',
                color: data.color,
                icon: data.icon,
                customIconData: data.customIconData || '',
                markerOpacity: data.markerOpacity ?? 1,
                layerId: data.layerId,
              });
              setSelectedFeatureId(markerPrefill.id);
              setShowMarkerModal(false);
              setMarkerPrefill(null);
              setPendingMarkerLatLng(null);
              setTool(TOOL.PAN);
              return;
            }
            await handleMarkerSave(data);
          }}
          onClose={() => { setShowMarkerModal(false); setMarkerPrefill(null); setPendingMarkerLatLng(null); setTool(TOOL.PAN); }}
        />
      )}
      {showPolygonModal && (
        <PolygonModal
          layers={layers}
          prefill={polygonPrefill}
          onSave={async (data) => {
            if (polygonPrefill?.id) {
              await updateFeature(mapId, polygonPrefill.id, {
                name: data.name,
                notes: data.notes || '',
                fillColor: data.fillColor,
                borderColor: data.borderColor,
                fillOpacity: data.fillOpacity,
                borderOpacity: data.borderOpacity ?? 1,
                layerId: data.layerId,
              });
              setSelectedFeatureId(polygonPrefill.id);
              setShowPolygonModal(false);
              setPolygonPrefill(null);
              setPendingPolygonVertices([]);
              setTool(TOOL.PAN);
              return;
            }
            await handlePolygonSave(data);
          }}
          onClose={() => { setShowPolygonModal(false); setPolygonPrefill(null); setPendingPolygonVertices([]); setTool(TOOL.PAN); }}
        />
      )}
    </div>
  );
}
