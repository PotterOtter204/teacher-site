'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getStudent, getStudentMaps, createMap, deleteMap } from '../lib/firestore';

const CODE_REGEX = /^[A-Z]{3}[0-9]{3}$/;

export default function HomePage() {
  const router = useRouter();
  const [phase, setPhase] = useState('loading'); // loading | entry | home
  const [code, setCode] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [codeError, setCodeError] = useState('');
  const [student, setStudent] = useState(null);
  const [maps, setMaps] = useState([]);
  const [mapsLoading, setMapsLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('studentCode');
    if (stored) {
      validateCode(stored, true);
    } else {
      setPhase('entry');
    }
  }, []);

  async function validateCode(c, silent = false) {
    try {
      const s = await getStudent(c);
      if (s) {
        localStorage.setItem('studentCode', c);
        setCode(c);
        setStudent(s);
        setPhase('home');
        loadMaps(c);
      } else {
        if (silent) {
          localStorage.removeItem('studentCode');
          setPhase('entry');
        } else {
          setCodeError('Code not found. Ask your teacher for your code.');
        }
      }
    } catch {
      if (silent) {
        setPhase('entry');
      } else {
        setCodeError('Error checking code. Try again.');
      }
    }
  }

  async function loadMaps(c) {
    setMapsLoading(true);
    try {
      const m = await getStudentMaps(c);
      setMaps(m);
    } finally {
      setMapsLoading(false);
    }
  }

  function handleCodeSubmit(e) {
    e.preventDefault();
    const trimmed = codeInput.trim().toUpperCase();
    if (!CODE_REGEX.test(trimmed)) {
      setCodeError('Code must be 3 letters followed by 3 numbers (e.g. MAP738)');
      return;
    }
    setCodeError('');
    validateCode(trimmed);
  }

  async function handleNewMap() {
    if (maps.length >= 10) return;
    const mapId = await createMap(code);
    router.push(`/map/${mapId}`);
  }

  async function handleDeleteMap(mapId) {
    await deleteMap(mapId);
    setMaps((prev) => prev.filter((m) => m.id !== mapId));
    setDeleteConfirm(null);
  }

  function handleSignOut() {
    localStorage.removeItem('studentCode');
    setPhase('entry');
    setCodeInput('');
    setStudent(null);
  }

  if (phase === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-slate-500 text-lg">Loading…</div>
      </div>
    );
  }

  if (phase === 'entry') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="bg-white rounded-2xl shadow-lg p-10 w-full max-w-md">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">GeoMapApp</h1>
          <p className="text-slate-500 mb-8">Enter your student code to continue</p>
          <form onSubmit={handleCodeSubmit} className="space-y-4">
            <div>
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                placeholder="e.g. MAP738"
                maxLength={6}
                className="w-full border border-slate-300 rounded-lg px-4 py-3 text-xl font-mono text-center tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {codeError && (
                <p className="text-red-500 text-sm mt-2">{codeError}</p>
              )}
            </div>
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors"
            >
              Continue
            </button>
          </form>
          <div className="mt-6 pt-6 border-t border-slate-200 text-center">
            <p className="text-slate-400 text-sm mb-3">or</p>
            <button
              onClick={() => router.push('/practice/canada-geo-v1')}
              className="text-blue-600 hover:text-blue-700 font-medium text-sm transition-colors"
            >
              Practice Canada Geography Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  const atLimit = maps.length >= 10;
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">GeoMapApp</h1>
        <button
          onClick={handleSignOut}
          className="text-slate-500 hover:text-slate-700 text-sm"
        >
          Sign out
        </button>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-semibold text-slate-800 mb-6">
          Hi, {student?.displayName || code}
        </h2>

        <div className="flex gap-3 mb-8">
          <div className="relative group">
            <button
              onClick={handleNewMap}
              disabled={atLimit}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold px-5 py-2.5 rounded-lg transition-colors"
            >
              + New Map
            </button>
            {atLimit && (
              <div className="absolute bottom-full left-0 mb-2 w-64 bg-slate-800 text-white text-xs rounded-lg px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                You&apos;ve reached the 10 map limit. Delete a map to create a new one.
              </div>
            )}
          </div>
          <button
            onClick={() => router.push('/quiz/canada-geo-v1')}
            className="bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-2.5 rounded-lg transition-colors"
          >
            Canada Geography Quiz
          </button>
          <button
            onClick={() => router.push('/practice/canada-geo-v1')}
            className="border border-green-300 text-green-700 hover:bg-green-50 font-semibold px-5 py-2.5 rounded-lg transition-colors"
          >
            Practice Quiz
          </button>
        </div>

        <h3 className="text-lg font-semibold text-slate-700 mb-4">
          My Maps ({maps.length}/10)
        </h3>
        {mapsLoading ? (
          <p className="text-slate-500">Loading maps…</p>
        ) : maps.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center text-slate-400">
            No maps yet. Click &ldquo;+ New Map&rdquo; to get started.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {maps.map((m) => (
              <div
                key={m.id}
                className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex flex-col gap-3"
              >
                <div>
                  <h4 className="font-semibold text-slate-800 truncate">{m.name}</h4>
                  <p className="text-sm text-slate-400">
                    {m.updatedAt?.seconds
                      ? new Date(m.updatedAt.seconds * 1000).toLocaleDateString()
                      : 'Recently'}
                  </p>
                </div>
                <div className="flex gap-2 mt-auto">
                  <button
                    onClick={() => router.push(`/map/${m.id}`)}
                    className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-medium py-1.5 rounded-lg text-sm transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteConfirm(m)}
                    className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 font-medium py-1.5 rounded-lg text-sm transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full mx-4">
            <h3 className="text-lg font-semibold text-slate-800 mb-2">Delete map?</h3>
            <p className="text-slate-600 mb-6">
              &ldquo;{deleteConfirm.name}&rdquo; will be permanently deleted.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 border border-slate-300 text-slate-700 py-2 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteMap(deleteConfirm.id)}
                className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
