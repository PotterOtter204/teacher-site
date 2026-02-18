'use client';

import { useRouter } from 'next/navigation';

export default function QuizEndScreen({ stats, onTryAgain }) {
  const router = useRouter();
  const { completed, total, correct } = stats;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="absolute inset-0 bg-white/95 backdrop-blur flex items-center justify-center z-[600]">
      <div className="text-center px-8 max-w-md">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-3xl font-bold text-slate-800 mb-2">Quiz Complete!</h2>
        <p className="text-slate-600 mb-2">
          You correctly placed <strong>{completed}/{total}</strong> locations
        </p>
        <p className="text-2xl font-bold text-blue-600 mb-8">{pct}%</p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={onTryAgain}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
          >
            Try Again
          </button>
          <button
            onClick={() => router.push('/')}
            className="border border-slate-300 text-slate-700 font-semibold px-6 py-3 rounded-xl hover:bg-slate-50 transition-colors"
          >
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
