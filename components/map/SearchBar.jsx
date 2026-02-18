'use client';

import { useState } from 'react';
import { geocodeQuery } from '../../lib/geocode';

export default function SearchBar({ mapRef, onAddPoint }) {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSearch(e) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const r = await geocodeQuery(query);
      if (!r) {
        setError('No results found.');
        return;
      }
      setResult(r);
      mapRef.current?.flyTo([r.lat, r.lng], 10, { duration: 1.5 });
    } catch {
      setError('Search failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative">
      <form onSubmit={handleSearch} className="flex gap-1">
        <div className="relative">
          <svg className="w-4 h-4 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search places..."
            className="border border-slate-300 rounded-lg pl-8 pr-3 py-1.5 text-sm w-48 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm hover:bg-slate-50 disabled:opacity-60 transition-colors"
        >
          {loading ? (
            <svg className="animate-spin w-4 h-4 text-slate-500" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : (
            <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          )}
        </button>
      </form>

      {error && (
        <div className="absolute top-10 left-0 bg-white border border-slate-200 rounded-lg shadow-lg p-3 text-sm text-red-500 z-10 w-56">
          {error}
        </div>
      )}

      {result && (
        <div className="absolute top-10 left-0 bg-white border border-slate-200 rounded-xl shadow-lg p-4 z-10 w-72">
          <h3 className="font-semibold text-slate-800 text-sm mb-1">{result.shortName}</h3>
          <p className="text-xs text-slate-400 mb-3 line-clamp-2">{result.name}</p>
          <div className="flex gap-2">
            <button
              onClick={() => {
                onAddPoint(result);
                setResult(null);
              }}
              className="flex-1 bg-blue-600 text-white text-xs py-1.5 rounded-lg hover:bg-blue-700"
            >
              Add Point
            </button>
            <button
              onClick={() => setResult(null)}
              className="px-3 text-slate-500 text-xs border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
