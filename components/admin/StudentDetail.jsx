'use client';

import { useState, useEffect } from 'react';
import { getStudentMaps } from '../../lib/firestore';

export default function StudentDetail({ student, onClose }) {
  const [maps, setMaps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStudentMaps(student.code).then((m) => {
      setMaps(m);
      setLoading(false);
    });
  }, [student.code]);

  const quizResults = student.quizResults || [];
  const latestQuiz = quizResults.find((r) => r.quizId === 'canada-geo-v1');

  return (
    <div className="fixed inset-0 bg-black/40 flex items-end sm:items-center justify-center z-50">
      <div className="bg-white w-full sm:max-w-lg sm:rounded-2xl shadow-xl p-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-800">{student.displayName}</h2>
            <p className="text-sm text-slate-500 font-mono">{student.code}</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        <section className="mb-6">
          <h3 className="font-semibold text-slate-700 mb-3">Quiz Results</h3>
          {quizResults.length === 0 ? (
            <p className="text-slate-400 text-sm">No quiz attempts yet.</p>
          ) : (
            <div className="space-y-2">
              {quizResults.map((r) => (
                <div key={r.quizId} className="flex justify-between items-center bg-slate-50 rounded-lg px-4 py-3">
                  <div>
                    <p className="font-medium text-slate-800 text-sm">Canada Geography</p>
                    <p className="text-xs text-slate-400">
                      {r.completedAt ? new Date(r.completedAt).toLocaleDateString() : ''}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-800">{r.score}/{r.total}</p>
                    <p className="text-xs text-slate-500">
                      {r.total > 0 ? Math.round((r.score / r.total) * 100) : 0}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <h3 className="font-semibold text-slate-700 mb-3">Maps ({maps.length})</h3>
          {loading ? (
            <p className="text-slate-400 text-sm">Loading…</p>
          ) : maps.length === 0 ? (
            <p className="text-slate-400 text-sm">No maps created yet.</p>
          ) : (
            <div className="space-y-2">
              {maps.map((m) => (
                <div key={m.id} className="flex justify-between items-center bg-slate-50 rounded-lg px-4 py-3">
                  <p className="font-medium text-slate-800 text-sm">{m.name}</p>
                  <p className="text-xs text-slate-400">
                    {m.updatedAt?.seconds
                      ? new Date(m.updatedAt.seconds * 1000).toLocaleDateString()
                      : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
