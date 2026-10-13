import React from 'react';

interface MilestoneTimelineProps {
  percentage: number; // 0-100
}

const MILESTONES = [
  { pct: 25, label: 'Starter', emoji: '🌱', message: 'เริ่มต้นดีแล้ว!' },
  { pct: 50, label: 'Halfway!', emoji: '⭐', message: 'ครึ่งทางแล้ว สู้ๆ!' },
  { pct: 75, label: 'Almost!', emoji: '🔥', message: 'เกือบถึงแล้ว!' },
  { pct: 100, label: 'Dream!', emoji: '🎉', message: 'สำเร็จแล้ว! 🥳' },
];

export const MilestoneTimeline: React.FC<MilestoneTimelineProps> = ({ percentage }) => {
  return (
    <div className="bg-slate-50 dark:bg-slate-800/40 rounded-2xl p-4 border border-slate-100 dark:border-slate-800">
      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4 flex items-center gap-1.5">
        🎯 <span>Saving Milestones</span>
      </h4>

      {/* Timeline visualization */}
      <div className="relative px-2">
        {/* Background track */}
        <div className="absolute top-5 left-6 right-6 h-1 bg-slate-200 dark:bg-slate-700 rounded-full" />

        {/* Filled track */}
        <div
          className="absolute top-5 left-6 h-1 bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-700"
          style={{ width: `calc(${Math.min(percentage, 100)}% * 0.88)` }}
        />

        {/* Milestone Nodes */}
        <div className="relative flex justify-between">
          {MILESTONES.map((m) => {
            const isCompleted = percentage >= m.pct;
            const isCurrent = percentage >= m.pct - 15 && percentage < m.pct;
            const isNext = !isCompleted && !isCurrent;

            return (
              <div key={m.pct} className="flex flex-col items-center z-10">
                {/* Node circle */}
                <div className={`relative w-10 h-10 rounded-full flex items-center justify-center text-base transition-all duration-300 ${
                  isCompleted
                    ? 'bg-gradient-to-br from-emerald-500 to-teal-400 text-white shadow-lg shadow-emerald-500/30 scale-100'
                    : isCurrent
                      ? 'bg-gradient-to-br from-amber-400 to-orange-400 text-white shadow-lg shadow-amber-500/30 scale-110 animate-pulse'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500'
                }`}>
                  {isCompleted ? (
                    <span className="text-sm">✓</span>
                  ) : isCurrent ? (
                    <span>{m.emoji}</span>
                  ) : (
                    <span className="text-xs">🔒</span>
                  )}

                  {/* Pulse ring for current */}
                  {isCurrent && (
                    <div className="absolute inset-0 rounded-full border-2 border-amber-400 animate-ping opacity-30" />
                  )}
                </div>

                {/* Label */}
                <span className={`text-[9px] font-bold mt-1.5 text-center ${
                  isCompleted
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : isCurrent
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-slate-400'
                }`}>
                  {m.pct}%
                </span>
                <span className={`text-[9px] font-semibold text-center ${
                  isCompleted || isCurrent ? 'text-slate-600 dark:text-slate-300' : 'text-slate-400'
                }`}>
                  {m.label}
                </span>

                {/* Achievement message tooltip */}
                {isCompleted && (
                  <span className="text-[8px] text-emerald-500 font-semibold mt-0.5">
                    {m.emoji}
                  </span>
                )}
                {isNext && (
                  <span className="text-[8px] text-slate-400 mt-0.5">
                    —
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
