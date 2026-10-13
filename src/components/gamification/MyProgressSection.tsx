import React from 'react';
import { useGamification } from '../../context/GamificationContext';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/calculations';

export const MyProgressSection: React.FC = () => {
  const { user } = useApp();
  const g = useGamification();

  // Level roadmap data
  const LEVELS = [
    { level: 1, title: 'Dreamer', icon: '🐣' },
    { level: 2, title: 'Planner', icon: '📋' },
    { level: 3, title: 'Saver', icon: '💚' },
    { level: 4, title: 'Investor', icon: '📈' },
    { level: 5, title: 'Wealth Pro', icon: '👑' },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">

      {/* Section Title */}
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
        <span className="text-xl">🎮</span>
        <h2 className="text-base font-extrabold text-slate-800 dark:text-slate-100">
          My Progress
        </h2>
      </div>

      {/* ── Level Hero ── */}
      <div className="flex flex-col items-center text-center">
        {/* Avatar with gradient ring */}
        <div className="relative mb-3">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 via-teal-400 to-purple-500 p-[3px]">
            <div className="w-full h-full rounded-full bg-white dark:bg-slate-900 flex items-center justify-center overflow-hidden">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover rounded-full" />
              ) : (
                <span className="text-3xl font-black text-slate-300">
                  {(user?.name || 'U')[0].toUpperCase()}
                </span>
              )}
            </div>
          </div>
          {/* Level badge */}
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-[10px] font-bold text-white shadow-lg whitespace-nowrap">
            ⭐ Lv.{g.currentLevel.level} · {g.currentLevel.title}
          </div>
        </div>

        {/* XP Info */}
        <p className="mt-4 text-2xl font-black text-emerald-600 dark:text-emerald-400">
          {g.totalXP.toLocaleString()} XP
        </p>
        <p className="text-xs text-slate-400 font-medium">
          {g.nextLevel
            ? `/ ${g.nextLevel.minXP.toLocaleString()} XP สู่ Level ${g.nextLevel.level}`
            : 'MAX LEVEL 🏆'}
        </p>

        {/* XP Bar */}
        <div className="w-full max-w-xs mt-3">
          <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 transition-all duration-700 relative"
              style={{ width: `${g.levelProgress}%` }}
            >
              <div className="absolute right-0 top-0 w-3 h-3 rounded-full bg-white shadow-sm" />
            </div>
          </div>
          <p className="text-[10px] text-slate-400 text-right mt-1">{g.levelProgress}%</p>
        </div>
      </div>

      {/* ── Stats Row ── */}
      <div className="grid grid-cols-3 gap-3">
        <div className="text-center p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/50 dark:border-amber-800/30">
          <span className="text-xl block mb-1">🔥</span>
          <p className="text-xl font-black text-amber-600 dark:text-amber-400">{g.streak}</p>
          <p className="text-[10px] font-semibold text-slate-500">Day Streak</p>
        </div>

        <div className="text-center p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/50 dark:border-emerald-800/30">
          <span className="text-xl block mb-1">🎯</span>
          <p className="text-xl font-black text-emerald-600 dark:text-emerald-400">{g.goalsCompleted}</p>
          <p className="text-[10px] font-semibold text-slate-500">Goals Done</p>
        </div>

        <div className="text-center p-3 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200/50 dark:border-purple-800/30">
          <span className="text-xl block mb-1">💰</span>
          <p className="text-lg font-black text-purple-600 dark:text-purple-400 truncate">
            {formatCurrency(g.totalSaved, user?.currency)}
          </p>
          <p className="text-[10px] font-semibold text-slate-500">Total Saved</p>
        </div>
      </div>

      {/* ── Level Journey Roadmap ── */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-1.5">
          🗺️ <span>Level Journey</span>
        </h3>

        <div className="relative flex items-center justify-between px-2">
          {/* Track line */}
          <div className="absolute top-5 left-8 right-8 h-0.5 bg-slate-200 dark:bg-slate-700" />

          {LEVELS.map((lvl, idx) => {
            const isCurrent = g.currentLevel.level === lvl.level;
            const isCompleted = g.currentLevel.level > lvl.level;
            const isLocked = g.currentLevel.level < lvl.level;

            return (
              <div key={lvl.level} className="flex flex-col items-center z-10 relative">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-base transition-all ${
                  isCurrent
                    ? 'bg-gradient-to-br from-emerald-400 to-teal-500 shadow-lg shadow-emerald-500/30 scale-110 ring-2 ring-emerald-400/50'
                    : isCompleted
                      ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600'
                      : 'bg-slate-100 dark:bg-slate-800 border-2 border-dashed border-slate-300 dark:border-slate-600'
                }`}>
                  {isLocked ? '🔒' : lvl.icon}
                </div>
                <span className={`text-[9px] font-bold mt-1 ${
                  isCurrent ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                }`}>
                  Lv.{lvl.level}
                </span>
                <span className={`text-[8px] font-semibold ${
                  isCurrent ? 'text-emerald-600 dark:text-emerald-400' : isCompleted ? 'text-slate-500' : 'text-slate-400'
                }`}>
                  {lvl.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Recent Badges (2x2 grid) ── */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-1.5">
          🏅 <span>Badges ({g.unlockedBadges.length}/{g.badges.length})</span>
        </h3>

        <div className="grid grid-cols-2 gap-2">
          {g.badges.slice(0, 6).map((badge) => {
            const isUnlocked = !!badge.unlockedAt;
            return (
              <div
                key={badge.id}
                className={`flex items-center gap-2.5 p-3 rounded-xl border transition-all ${
                  isUnlocked
                    ? 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800 opacity-50'
                }`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0 ${
                  isUnlocked
                    ? `ring-2 ${badge.color} bg-slate-50 dark:bg-slate-700`
                    : 'bg-slate-100 dark:bg-slate-700 grayscale'
                }`}>
                  {isUnlocked ? badge.icon : '🔒'}
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`text-[11px] font-bold truncate ${
                    isUnlocked ? 'text-slate-800 dark:text-slate-100' : 'text-slate-400'
                  }`}>
                    {badge.name}
                  </p>
                  <p className="text-[9px] text-slate-400 truncate">
                    {badge.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
