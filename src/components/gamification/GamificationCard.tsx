import React from 'react';
import { useGamification } from '../../context/GamificationContext';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/calculations';

export const GamificationCard: React.FC = () => {
  const { user } = useApp();
  const g = useGamification();

  const challengeProgress = g.weeklyChallenge.target > 0
    ? Math.min(100, Math.round((g.weeklyChallenge.current / g.weeklyChallenge.target) * 100))
    : 0;
  const challengeRemaining = Math.max(0, g.weeklyChallenge.target - g.weeklyChallenge.current);
  const challengeIsGood = g.weeklyChallenge.current <= g.weeklyChallenge.target;

  return (
    <div className="space-y-4">

      {/* ── User Level & Streak Banner ── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 dark:from-slate-800 dark:via-slate-900 dark:to-slate-950 p-5 border border-slate-700/50 shadow-lg">
        {/* Decorative glow */}
        <div className="absolute -top-20 -right-20 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl" />

        <div className="relative z-10">
          {/* Top row: Avatar + Name + Streak */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-xl shadow-lg shadow-emerald-500/20">
                  {g.currentLevel.icon}
                </div>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-900 border-2 border-emerald-400 flex items-center justify-center text-[8px] font-black text-emerald-400">
                  {g.currentLevel.level}
                </div>
              </div>
              <div>
                <p className="text-sm font-extrabold text-white truncate max-w-[140px]">
                  {user?.name || 'User'}
                </p>
                <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30">
                  <span className="text-[10px] font-bold text-emerald-400">
                    Lv.{g.currentLevel.level} {g.currentLevel.title}
                  </span>
                </div>
              </div>
            </div>

            {/* Streak counter */}
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-1">
                <span className="text-2xl">🔥</span>
                <span className="text-2xl font-black text-amber-400">{g.streak}</span>
              </div>
              <span className="text-[10px] font-semibold text-amber-400/70">Day Streak</span>
            </div>
          </div>

          {/* XP Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[10px]">
              <span className="font-bold text-emerald-400">{g.totalXP.toLocaleString()} XP</span>
              <span className="text-slate-400">
                {g.nextLevel ? `${g.nextLevel.minXP.toLocaleString()} XP to Lv.${g.nextLevel.level}` : 'MAX LEVEL'}
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-700/80 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 transition-all duration-700 relative"
                style={{ width: `${g.levelProgress}%` }}
              >
                <div className="absolute inset-0 bg-white/20 animate-pulse rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Achievement Badges ── */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            🏅 Achievements
          </h3>
          <span className="text-[11px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
            {g.unlockedBadges.length}/{g.badges.length}
          </span>
        </div>

        <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1" style={{ scrollbarWidth: 'none' }}>
          {g.badges.map((badge) => {
            const isUnlocked = !!badge.unlockedAt;
            return (
              <div
                key={badge.id}
                className="flex flex-col items-center shrink-0 group"
                title={badge.description}
              >
                <div className={`relative w-14 h-14 rounded-2xl flex items-center justify-center text-2xl transition-all ${
                  isUnlocked
                    ? `bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-700 ring-2 ${badge.color} shadow-lg group-hover:scale-110`
                    : 'bg-slate-100 dark:bg-slate-800 opacity-40 grayscale'
                }`}>
                  {isUnlocked ? badge.icon : '🔒'}
                  {isUnlocked && (
                    <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center">
                      <span className="text-[8px] text-white font-bold">✓</span>
                    </div>
                  )}
                </div>
                <span className={`text-[9px] font-bold mt-1.5 text-center leading-tight max-w-[60px] ${
                  isUnlocked ? 'text-slate-600 dark:text-slate-300' : 'text-slate-400'
                }`}>
                  {badge.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Weekly Challenge ── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-amber-950/40 dark:via-orange-950/30 dark:to-yellow-950/20 border border-amber-200/60 dark:border-amber-800/40 p-5 shadow-sm">
        <div className="absolute top-3 right-3">
          <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 bg-amber-200/80 dark:bg-amber-900/60 px-2.5 py-1 rounded-full">
            ⏰ {g.weeklyChallenge.daysLeft} วันเหลือ
          </span>
        </div>

        <div className="flex items-start gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400/20 flex items-center justify-center text-xl shrink-0">
            ⚡
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              Weekly Challenge
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
              {g.weeklyChallenge.description}
            </p>
          </div>
        </div>

        {/* Challenge Progress */}
        <div className="space-y-1.5">
          <div className="w-full h-2.5 rounded-full bg-amber-200/50 dark:bg-amber-900/30 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                challengeIsGood
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                  : 'bg-gradient-to-r from-rose-500 to-pink-500'
              }`}
              style={{ width: `${challengeProgress}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px]">
            <span className={`font-bold ${challengeIsGood ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              ใช้ไป {formatCurrency(g.weeklyChallenge.current, user?.currency)}
            </span>
            <span className="text-slate-500">
              เหลืออีก {formatCurrency(challengeRemaining, user?.currency)}
            </span>
          </div>
        </div>

        {/* XP Reward */}
        <div className="mt-3 flex items-center gap-2">
          <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/40 px-2.5 py-1 rounded-full">
            🎁 +{g.weeklyChallenge.xpReward} XP
          </span>
          {challengeIsGood && challengeProgress > 0 && (
            <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
              ✨ กำลังไปได้ดี!
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
