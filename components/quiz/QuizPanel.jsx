'use client';

export default function QuizPanel({ currentItem, stats }) {
  const { completed, total, correct } = stats;

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[500] bg-white/95 backdrop-blur rounded-2xl shadow-xl px-6 py-4 flex items-center gap-6 max-w-xl w-full mx-4">
      <div className="flex-1">
        <p className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-0.5">Click on:</p>
        <p className="text-xl font-bold text-slate-800">
          {currentItem?.name || '…'}
        </p>
      </div>
      <div className="text-right shrink-0">
        <p className="text-sm font-semibold text-slate-700">{completed} / {total} located</p>
        <p className="text-xs text-slate-400">{correct} correct this session</p>
      </div>
    </div>
  );
}
