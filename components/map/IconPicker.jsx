/*
'use client';

// Inline SVG icon paths (viewBox 0 0 15 15)
export const ICONS = {
  // Nature
import { useEffect, useMemo, useRef, useState } from 'react';

  mountain: { label: 'Mountain', category: 'Nature', path: 'M7.5 1L14 13H1L7.5 1zm0 3L3.5 12h8L7.5 4z' },
  park: { label: 'Park', category: 'Nature', path: 'M7.5 1a6.5 6.5 0 100 13A6.5 6.5 0 007.5 1zm0 2a4.5 4.5 0 110 9 4.5 4.5 0 010-9zm0 1.5A3 3 0 1010.5 7.5 3 3 0 007.5 4.5z' },
function normalizeHex(value) {
  if (!value) return '#000000';
  if (/^#[0-9A-F]{6}$/i.test(value)) return value;
  if (/^#[0-9A-F]{3}$/i.test(value)) {
    const v = value.slice(1);
    return `#${v[0]}${v[0]}${v[1]}${v[1]}${v[2]}${v[2]}`;
  }
  return '#000000';
}

function CustomIconPad({ onCreate }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const [lineColor, setLineColor] = useState('#000000');
  const [lineWidth, setLineWidth] = useState(3);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = normalizeHex(lineColor);
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, []);

  function withCtx(cb) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = normalizeHex(lineColor);
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    cb(ctx, canvas);
  }

  function getPoint(e) {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function startDrawing(e) {
    drawingRef.current = true;
    withCtx((ctx) => {
      const p = getPoint(e);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
    });
  }

  function draw(e) {
    if (!drawingRef.current) return;
    withCtx((ctx) => {
      const p = getPoint(e);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    });
  }

  function endDrawing() {
    drawingRef.current = false;
  }

  function clearCanvas() {
    withCtx((ctx, canvas) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    });
  }

  function useDrawing() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    onCreate(dataUrl);
  }

  return (
    <div className="border border-slate-200 rounded-lg p-2 bg-slate-50">
      <p className="text-xs font-medium text-slate-600 mb-2">Draw Custom Icon</p>
      <div className="flex items-center gap-2 mb-2">
        <input
          type="color"
          value={lineColor}
          onChange={(e) => setLineColor(e.target.value)}
          className="w-8 h-8 rounded border border-slate-300 bg-white"
          title="Pen color"
        />
        <input
          type="range"
          min={1}
          max={8}
          value={lineWidth}
          onChange={(e) => setLineWidth(Number(e.target.value))}
          className="flex-1"
          title="Pen size"
        />
        <span className="text-xs text-slate-500 w-8 text-right">{lineWidth}px</span>
      </div>

      <canvas
        ref={canvasRef}
        width={80}
        height={80}
        onPointerDown={startDrawing}
        onPointerMove={draw}
        onPointerUp={endDrawing}
        onPointerLeave={endDrawing}
        className="w-full h-28 bg-white border border-slate-300 rounded touch-none"
      />

      <div className="flex gap-2 mt-2">
        <button
          onClick={clearCanvas}
          className="flex-1 text-xs border border-slate-300 text-slate-700 rounded-md py-1 hover:bg-white"
        >
          Clear
        </button>
        <button
          onClick={useDrawing}
          className="flex-1 text-xs bg-blue-600 text-white rounded-md py-1 hover:bg-blue-700"
        >
          Use Drawing
        </button>
      </div>
    </div>
  );
}

export default function IconPicker({ selected, customIconData, onSelect }) {
  const grouped = useMemo(() => {
    const out = {};
    for (const cat of CATEGORIES) out[cat] = [];
    for (const [key, value] of Object.entries(ICONS)) {
      out[value.category]?.push([key, value]);
    }
    return out;
  }, []);

  function choosePreset(iconKey) {
    onSelect({ iconKey, customIconData: customIconData || '' });
  }

  function chooseCustom(dataUrl) {
    onSelect({ iconKey: 'custom', customIconData: dataUrl });
  }

  water: { label: 'Water', category: 'Nature', path: 'M1 9c1-2 3-2 4 0s3 2 4 0 3-2 4 0v2c-1 2-3 2-4 0s-3-2-4 0-3 2-4 0V9zm0-4c1-2 3-2 4 0s3 2 4 0 3-2 4 0v2c-1 2-3 2-4 0s-3-2-4 0-3 2-4 0V5z' },
    <div className="space-y-3">
      <div className="border border-slate-200 rounded-lg p-3 max-h-64 overflow-y-auto">
        {CATEGORIES.map((cat) => {
          const catIcons = grouped[cat] || [];
          if (!catIcons.length) return null;
          return (
            <div key={cat} className="mb-3 last:mb-0">
              <p className="text-xs font-semibold text-slate-400 uppercase mb-1">{cat}</p>
              <div className="grid grid-cols-6 gap-1">
                {catIcons.map(([key, icon]) => (
                  <button
                    key={key}
                    title={icon.label}
                    onClick={() => choosePreset(key)}
                    className={`p-1.5 rounded-lg flex items-center justify-center border transition-colors ${
                      selected === key
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-transparent hover:bg-slate-100'
                    }`}
                  >
                    <svg viewBox="0 0 15 15" width="18" height="18" fill="currentColor" className="text-slate-700">
                      <path d={icon.path} />
                    </svg>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
  glacier: { label: 'Glacier', category: 'Nature', path: 'M7.5 1l2 4h3l-2.5 4h2L7.5 14 2.5 9h2L2 5h3L7.5 1z' },
      <CustomIconPad onCreate={chooseCustom} />

      {selected === 'custom' && customIconData && (
        <div className="border border-blue-200 bg-blue-50 rounded-lg p-2 text-xs text-slate-600">
          <p className="font-medium text-blue-700 mb-1">Using custom icon</p>
          <img src={customIconData} alt="Custom icon preview" className="w-10 h-10 border border-slate-300 rounded bg-white" />
        </div>
      )}
  star: { label: 'Star', category: 'Other', path: 'M7.5 1l1.5 4h4l-3 2.5 1 4-3.5-2.5L4 11.5l1-4L2 5h4z' },
  marker: { label: 'Marker', category: 'Other', path: 'M7.5 1a4.5 4.5 0 00-4.5 4.5c0 3 4.5 8.5 4.5 8.5S12 8.5 12 5.5A4.5 4.5 0 007.5 1zm0 2a2.5 2.5 0 110 5 2.5 2.5 0 010-5z' },
  flag: { label: 'Flag', category: 'Other', path: 'M4 1v13h1V8l8-3.5L5 1H4zm1 1.5l5.5 2L5 6.8V2.5z' },
  circle: { label: 'Circle', category: 'Other', path: 'M7.5 2a5.5 5.5 0 100 11A5.5 5.5 0 007.5 2zm0 1.5a4 4 0 110 8 4 4 0 010-8z' },
export function createDivIcon(color, iconKey, customIconData = '', opacity = 1, selected = false) {
  pin: { label: 'Pin', category: 'Other', path: 'M7.5 1a3.5 3.5 0 00-3.5 3.5c0 .9.3 1.8.9 2.5L7.5 14l2.6-7A3.5 3.5 0 0011 4.5 3.5 3.5 0 007.5 1zm0 2a1.5 1.5 0 110 3 1.5 1.5 0 010-3z' },
};

const CATEGORIES = ['Nature', 'Urban', 'Resources', 'Infrastructure', 'Education', 'Other'];
  const centerGlyph = iconKey === 'custom' && customIconData
    ? `<image href="${customIconData}" x="0" y="0" width="15" height="15" preserveAspectRatio="xMidYMid meet" />`
    : `<path d="${svgPath}"/>`;


    <div style="position:relative;width:32px;height:40px;opacity:${Math.max(0, Math.min(1, opacity))};filter:${selected ? 'drop-shadow(0 0 6px rgba(37,99,235,.75))' : 'none'};">
  return (
    <div className="border border-slate-200 rounded-lg p-3 max-h-64 overflow-y-auto">
              fill="${color}" stroke="${selected ? '#2563eb' : 'white'}" stroke-width="${selected ? 2 : 1.5}"/>
        const catIcons = Object.entries(ICONS).filter(([, v]) => v.category === cat);
        if (!catIcons.length) return null;
            ${centerGlyph}
          <div key={cat} className="mb-3">
            <p className="text-xs font-semibold text-slate-400 uppercase mb-1">{cat}</p>
            <div className="grid grid-cols-6 gap-1">
              {catIcons.map(([key, icon]) => (
                <button
                  key={key}
                  title={icon.label}
                  onClick={() => onSelect(key)}
                  className={`p-1.5 rounded-lg flex items-center justify-center border transition-colors ${
                    selected === key
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-transparent hover:bg-slate-100'
                  }`}
                >
                  <svg viewBox="0 0 15 15" width="18" height="18" fill="currentColor" className="text-slate-700">
                    <path d={icon.path} />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function createDivIcon(color, iconKey) {
  if (typeof window === 'undefined') return null;
  const L = require('leaflet');
  const icon = ICONS[iconKey];
  const svgPath = icon ? icon.path : ICONS.marker.path;
  const html = `
    <div style="position:relative;width:32px;height:40px;">
      <svg viewBox="0 0 32 40" width="32" height="40" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 1C9.4 1 4 6.4 4 13c0 8 12 26 12 26S28 21 28 13C28 6.4 22.6 1 16 1z"
              fill="${color}" stroke="white" stroke-width="1.5"/>
        <g transform="translate(8.5 5) scale(1)">
          <svg viewBox="0 0 15 15" width="15" height="15" fill="white">
            <path d="${svgPath}"/>
          </svg>
        </g>
      </svg>
    </div>
  `;
  return L.divIcon({ html, className: '', iconSize: [32, 40], iconAnchor: [16, 40], popupAnchor: [0, -40] });
}
*/

'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

export const ICONS = {
  mountain: { label: 'Mountain', category: 'Nature', path: 'M7.5 1L14 13H1L7.5 1zm0 3L3.5 12h8L7.5 4z' },
  park: { label: 'Park', category: 'Nature', path: 'M7.5 1a6.5 6.5 0 100 13A6.5 6.5 0 007.5 1zm0 2a4.5 4.5 0 110 9 4.5 4.5 0 010-9zm0 1.5A3 3 0 1010.5 7.5 3 3 0 007.5 4.5z' },
  forest: { label: 'Forest', category: 'Nature', path: 'M7.5 1L11 7H9l3 6H3l3-6H4L7.5 1z' },
  water: { label: 'Water', category: 'Nature', path: 'M1 9c1-2 3-2 4 0s3 2 4 0 3-2 4 0v2c-1 2-3 2-4 0s-3-2-4 0-3 2-4 0V9zm0-4c1-2 3-2 4 0s3 2 4 0 3-2 4 0v2c-1 2-3 2-4 0s-3-2-4 0-3 2-4 0V5z' },
  volcano: { label: 'Volcano', category: 'Nature', path: 'M7.5 1L10 6H9l2 7H4l2-7H5L7.5 1zm-1 5l-.5 2h2l-.5-2h-1z' },
  glacier: { label: 'Glacier', category: 'Nature', path: 'M7.5 1l2 4h3l-2.5 4h2L7.5 14 2.5 9h2L2 5h3L7.5 1z' },
  city: { label: 'City', category: 'Urban', path: 'M1 14V6l3-3 3 3V4l2-2 2 2v1l2-1v9H1zm2-1h2v-2H3v2zm4 0h2v-2H7v2zm4 0h2v-2h-2v2zM3 9h2V7H3v2zm4 0h2V7H7v2zm4 0h2V7h-2v2z' },
  town: { label: 'Town', category: 'Urban', path: 'M7.5 2L3 7v7h3V9h3v5h3V7L7.5 2z' },
  building: { label: 'Building', category: 'Urban', path: 'M2 14V3h11v11H2zm2-9h2v2H4V5zm5 0h2v2H9V5zM4 9h2v2H4V9zm5 0h2v2H9V9zm-5 3h7v2H4v-2z' },
  commercial: { label: 'Commercial', category: 'Urban', path: 'M1 5h13v9H1V5zm1 1v7h11V6H2zM0 2h15v3H0V2zm4 7h7v1H4v-1zm0 2h5v1H4v-1z' },
  residential: { label: 'Residential', category: 'Urban', path: 'M7.5 1L1 6.5V14h5v-4h3v4h5V6.5L7.5 1z' },
  'oil-well': { label: 'Oil Well', category: 'Resources', path: 'M7 1h1v3h1V3l3 2-3 2v-1H8v2h2v5H5V8h2V6H6L3 5l3-2V4h1V1z' },
  mine: { label: 'Mine', category: 'Resources', path: 'M2 12V4l1-1h9l1 1v8l-1 1H3l-1-1zm5-7a3 3 0 100 6 3 3 0 000-6zm0 1.5a1.5 1.5 0 110 3 1.5 1.5 0 010-3z' },
  farm: { label: 'Farm', category: 'Resources', path: 'M7.5 1L4 5H2l1.5 2H2v1h.5L1 14h13L12.5 8H13V7h-1.5L13 5h-2L7.5 1zM5 8h5l1 4H4L5 8z' },
  logging: { label: 'Logging', category: 'Resources', path: 'M4 2l7 7-1 1-7-7 1-1zm-1 9l1 1-1 2H1v-2l2-1zm8-8l1 1-1 1-1-1 1-1zm-2 7l2 2-1 1-2-2 1-1z' },
  fuel: { label: 'Fuel', category: 'Resources', path: 'M3 2h7l2 2v8l-1 1H3l-1-1V3l1-1zm1 2v7h5V4H4zm2 1h1v5H6V5z' },
  power: { label: 'Power', category: 'Resources', path: 'M8.5 1L5 8h3l-1.5 6L12 7H9L10.5 1H8.5z' },
  dam: { label: 'Dam', category: 'Infrastructure', path: 'M1 4h13v2H1V4zm2 2h2v7H3V6zm7 0h2v7h-2V6zm-4 0h2v7H6V6z' },
  airport: { label: 'Airport', category: 'Infrastructure', path: 'M7.5 1L5 5H1l1 1.5L5 6l-2 4h1l4-2 4 2h1l-2-4 3-.5L14 5h-4L7.5 1zm0 8v4h1v-4H7.5z' },
  harbor: { label: 'Harbor', category: 'Infrastructure', path: 'M7.5 2a2 2 0 100 4 2 2 0 000-4zm0 1a1 1 0 110 2 1 1 0 010-2zM7 6h1v2h3v1H8v4l3-1v1l-3.5 1L4 13v-1l3 1V9H4V8h3V6z' },
  bridge: { label: 'Bridge', category: 'Infrastructure', path: 'M1 8h13v1H1V8zm2 0V6a2 2 0 014 0v2H3zm5 0V6a2 2 0 014 0v2H8z' },
  road: { label: 'Road', category: 'Infrastructure', path: 'M5 1h5l1 13H4L5 1zm1 1l-.8 11h2.6L8 7.5H7V6h1V2H6zm2 0v4h1v1.5H8L8.2 12h2.6L10 2H8z' },
  rail: { label: 'Rail', category: 'Infrastructure', path: 'M4 1h7v13H4V1zm1 1v11h5V2H5zm1 1h3v1H6V3zm0 3h3v1H6V6zm0 3h3v1H6V9zm-1 3h5v1H5v-1z' },
  school: { label: 'School', category: 'Education', path: 'M7.5 1L1 4.5v1h1V13h5V9h1v4h5V5.5h1v-1L7.5 1zm0 1.5L13 5.5V6H2v-.5l5.5-3zM4 7h2v2H4V7zm5 0h2v2H9V7z' },
  college: { label: 'College', category: 'Education', path: 'M7.5 1L1 4l6.5 2.5L14 4 7.5 1zm0 4.5L3 7.2V10c0 2 2 3.5 4.5 3.5S12 12 12 10V7.2l-4.5-1.7z' },
  government: { label: "Gov't", category: 'Education', path: 'M7.5 1L1 5h13L7.5 1zm-6 4v8h4V9h3v4h4V5H1.5zM7 9h1v4H7V9z' },
  embassy: { label: 'Embassy', category: 'Education', path: 'M7.5 1L1 5v9h13V5L7.5 1zm-2 8h4v4H5.5V9zm1-4h2v2h-2V5z' },
  police: { label: 'Police', category: 'Education', path: 'M7.5 1L4 4v2c0 3 1.5 5.5 3.5 7C9.5 11.5 11 9 11 6V4L7.5 1zm0 2.5L9.5 6v2.5c0 1.5-.8 3-2 4-1.2-1-2-2.5-2-4V6l2-2.5z' },
  star: { label: 'Star', category: 'Other', path: 'M7.5 1l1.5 4h4l-3 2.5 1 4-3.5-2.5L4 11.5l1-4L2 5h4z' },
  marker: { label: 'Marker', category: 'Other', path: 'M7.5 1a4.5 4.5 0 00-4.5 4.5c0 3 4.5 8.5 4.5 8.5S12 8.5 12 5.5A4.5 4.5 0 007.5 1zm0 2a2.5 2.5 0 110 5 2.5 2.5 0 010-5z' },
  flag: { label: 'Flag', category: 'Other', path: 'M4 1v13h1V8l8-3.5L5 1H4zm1 1.5l5.5 2L5 6.8V2.5z' },
  circle: { label: 'Circle', category: 'Other', path: 'M7.5 2a5.5 5.5 0 100 11A5.5 5.5 0 007.5 2zm0 1.5a4 4 0 110 8 4 4 0 010-8z' },
  heart: { label: 'Heart', category: 'Other', path: 'M7.5 13S2 8.5 2 5a3 3 0 015.5-1.7A3 3 0 0113 5c0 3.5-5.5 8-5.5 8z' },
  pin: { label: 'Pin', category: 'Other', path: 'M7.5 1a3.5 3.5 0 00-3.5 3.5c0 .9.3 1.8.9 2.5L7.5 14l2.6-7A3.5 3.5 0 0011 4.5 3.5 3.5 0 007.5 1zm0 2a1.5 1.5 0 110 3 1.5 1.5 0 010-3z' },
};

const CATEGORIES = ['Nature', 'Urban', 'Resources', 'Infrastructure', 'Education', 'Other'];

function CustomIconPad({ onCreate }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const [lineColor, setLineColor] = useState('#000000');
  const [lineWidth, setLineWidth] = useState(3);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  function getPoint(e) {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvasRef.current.width,
      y: ((e.clientY - rect.top) / rect.height) * canvasRef.current.height,
    };
  }

  function startDrawing(e) {
    drawingRef.current = true;
    const ctx = canvasRef.current.getContext('2d');
    const p = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
  }

  function draw(e) {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    const p = getPoint(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }

  function endDrawing() {
    drawingRef.current = false;
  }

  function clearCanvas() {
    const ctx = canvasRef.current.getContext('2d');
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
  }

  return (
    <div className="border border-slate-200 rounded-lg p-2 bg-slate-50">
      <p className="text-xs font-medium text-slate-600 mb-2">Draw Custom Icon</p>
      <div className="flex items-center gap-2 mb-2">
        <input type="color" value={lineColor} onChange={(e) => setLineColor(e.target.value)} className="w-8 h-8 rounded border border-slate-300" />
        <input type="range" min={1} max={8} value={lineWidth} onChange={(e) => setLineWidth(Number(e.target.value))} className="flex-1" />
      </div>
      <canvas
        ref={canvasRef}
        width={80}
        height={80}
        onPointerDown={startDrawing}
        onPointerMove={draw}
        onPointerUp={endDrawing}
        onPointerLeave={endDrawing}
        className="w-full h-28 border border-slate-300 rounded bg-white touch-none"
      />
      <div className="flex gap-2 mt-2">
        <button onClick={clearCanvas} className="flex-1 text-xs border border-slate-300 rounded py-1">Clear</button>
        <button onClick={() => onCreate(canvasRef.current.toDataURL('image/png'))} className="flex-1 text-xs bg-blue-600 text-white rounded py-1">Use Drawing</button>
      </div>
    </div>
  );
}

export default function IconPicker({ selected, customIconData, onSelect }) {
  const grouped = useMemo(() => {
    const out = {};
    for (const c of CATEGORIES) out[c] = [];
    for (const [k, v] of Object.entries(ICONS)) out[v.category].push([k, v]);
    return out;
  }, []);

  return (
    <div className="space-y-3">
      <div className="border border-slate-200 rounded-lg p-3 max-h-64 overflow-y-auto">
        {CATEGORIES.map((cat) => (
          <div key={cat} className="mb-3 last:mb-0">
            <p className="text-xs font-semibold text-slate-400 uppercase mb-1">{cat}</p>
            <div className="grid grid-cols-6 gap-1">
              {grouped[cat].map(([key, icon]) => (
                <button
                  key={key}
                  title={icon.label}
                  onClick={() => onSelect({ iconKey: key, customIconData: customIconData || '' })}
                  className={`p-1.5 rounded-lg flex items-center justify-center border ${selected === key ? 'border-blue-500 bg-blue-50' : 'border-transparent hover:bg-slate-100'}`}
                >
                  <svg viewBox="0 0 15 15" width="18" height="18" fill="currentColor" className="text-slate-700">
                    <path d={icon.path} />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <CustomIconPad onCreate={(dataUrl) => onSelect({ iconKey: 'custom', customIconData: dataUrl })} />

      {selected === 'custom' && customIconData && (
        <div className="border border-blue-200 bg-blue-50 rounded-lg p-2 text-xs text-slate-600">
          <p className="font-medium text-blue-700 mb-1">Using custom icon</p>
          <img src={customIconData} alt="Custom icon preview" className="w-10 h-10 border border-slate-300 rounded bg-white" />
        </div>
      )}
    </div>
  );
}

export function createDivIcon(color, iconKey, customIconData = '', opacity = 1, selected = false) {
  if (typeof window === 'undefined') return null;
  const L = require('leaflet');
  const icon = ICONS[iconKey];
  const svgPath = icon ? icon.path : ICONS.marker.path;
  const centerGlyph = iconKey === 'custom' && customIconData
    ? `<image href="${customIconData}" x="0" y="0" width="15" height="15" preserveAspectRatio="xMidYMid meet" />`
    : `<path d="${svgPath}"/>`;

  const html = `
    <div style="position:relative;width:32px;height:40px;opacity:${Math.max(0, Math.min(1, opacity))};filter:${selected ? 'drop-shadow(0 0 6px rgba(37,99,235,.75))' : 'none'};">
      <svg viewBox="0 0 32 40" width="32" height="40" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 1C9.4 1 4 6.4 4 13c0 8 12 26 12 26S28 21 28 13C28 6.4 22.6 1 16 1z" fill="${color}" stroke="${selected ? '#2563eb' : 'white'}" stroke-width="${selected ? 2 : 1.5}"/>
        <g transform="translate(8.5 5) scale(1)">
          <svg viewBox="0 0 15 15" width="15" height="15" fill="white">
            ${centerGlyph}
          </svg>
        </g>
      </svg>
    </div>
  `;
  return L.divIcon({ html, className: '', iconSize: [32, 40], iconAnchor: [16, 40], popupAnchor: [0, -40] });
}
