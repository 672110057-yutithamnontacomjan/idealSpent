import React, { createContext, useContext, useMemo } from 'react';
import { useApp } from './AppContext';

// ── Types ──────────────────────────────────────────────────────
export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  color: string; // tailwind ring color
  unlockedAt?: string; // ISO date or undefined if locked
}

export interface LevelInfo {
  level: number;
  title: string;
  icon: string;
  minXP: number;
  maxXP: number;
}

export interface WeeklyChallenge {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  xpReward: number;
  daysLeft: number;
}

export interface GamificationState {
  // XP & Level
  totalXP: number;
  currentLevel: LevelInfo;
  nextLevel: LevelInfo | null;
  xpInCurrentLevel: number;
  xpToNextLevel: number;
  levelProgress: number; // 0-100

  // Streak
  streak: number;

  // Badges
  badges: Badge[];
  unlockedBadges: Badge[];
  lockedBadges: Badge[];

  // Weekly Challenge
  weeklyChallenge: WeeklyChallenge;

  // Quick Stats
  totalSaved: number;
  goalsCompleted: number;
}

// ── Level Definitions ──────────────────────────────────────────
const LEVELS: LevelInfo[] = [
  { level: 1, title: 'Dreamer', icon: '🐣', minXP: 0, maxXP: 1000 },
  { level: 2, title: 'Planner', icon: '📋', minXP: 1000, maxXP: 3000 },
  { level: 3, title: 'Saver', icon: '💚', minXP: 3000, maxXP: 7000 },
  { level: 4, title: 'Investor', icon: '📈', minXP: 7000, maxXP: 15000 },
  { level: 5, title: 'Wealth Pro', icon: '👑', minXP: 15000, maxXP: 999999 },
];

function getLevelForXP(xp: number): LevelInfo {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].minXP) return LEVELS[i];
  }
  return LEVELS[0];
}

// ── Badge Definitions ──────────────────────────────────────────
function computeBadges(
  transactions: { type: string; date: string; amount: number }[],
  goalsCompleted: number,
  totalSaved: number,
  streak: number,
  budgetClean: boolean,
  goalsBeforeDeadline: number,
): Badge[] {
  const badges: Badge[] = [];

  // 1. First Step — first transaction ever
  const firstTx = transactions.length > 0;
  badges.push({
    id: 'first-step',
    name: 'First Step',
    icon: '🐣',
    description: 'บันทึกธุรกรรมครั้งแรก',
    color: 'ring-emerald-400',
    unlockedAt: firstTx ? transactions[transactions.length - 1]?.date : undefined,
  });

  // 2. Saver Rookie — saved ≥ 1,000 total
  badges.push({
    id: 'saver-rookie',
    name: 'Saver Rookie',
    icon: '💰',
    description: 'ออมเงินครบ ฿1,000 รวม',
    color: 'ring-amber-400',
    unlockedAt: totalSaved >= 1000 ? 'unlocked' : undefined,
  });

  // 3. 7-Day Streak
  badges.push({
    id: '7-day-streak',
    name: '7-Day Streak',
    icon: '🔥',
    description: 'ออมเงินติดต่อกัน 7 วัน',
    color: 'ring-orange-400',
    unlockedAt: streak >= 7 ? 'unlocked' : undefined,
  });

  // 4. Dream Achiever — completed at least 1 goal
  badges.push({
    id: 'dream-achiever',
    name: 'Dream Achiever',
    icon: '🎯',
    description: 'สำเร็จ Wishlist รายการแรก',
    color: 'ring-purple-400',
    unlockedAt: goalsCompleted >= 1 ? 'unlocked' : undefined,
  });

  // 5. Iron Discipline — no budget overflow this month
  badges.push({
    id: 'iron-discipline',
    name: 'Iron Discipline',
    icon: '🧊',
    description: 'ไม่ทะลุ Budget ทุกหมวดในเดือนนี้',
    color: 'ring-cyan-400',
    unlockedAt: budgetClean ? 'unlocked' : undefined,
  });

  // 6. Speed Runner — completed goal before deadline
  badges.push({
    id: 'speed-runner',
    name: 'Speed Runner',
    icon: '🚀',
    description: 'ซื้อของได้เร็วกว่า Target Date',
    color: 'ring-pink-400',
    unlockedAt: goalsBeforeDeadline > 0 ? 'unlocked' : undefined,
  });

  // 7. Saving Master — saved ≥ 10,000
  badges.push({
    id: 'saving-master',
    name: 'Saving Master',
    icon: '🏆',
    description: 'ออมเงินครบ ฿10,000 รวม',
    color: 'ring-yellow-400',
    unlockedAt: totalSaved >= 10000 ? 'unlocked' : undefined,
  });

  // 8. 30-Day Streak
  badges.push({
    id: '30-day-streak',
    name: '30-Day Streak',
    icon: '⚡',
    description: 'ออมเงินติดต่อกัน 30 วัน',
    color: 'ring-violet-400',
    unlockedAt: streak >= 30 ? 'unlocked' : undefined,
  });

  // 9. Goal Collector — completed 3 goals
  badges.push({
    id: 'goal-collector',
    name: 'Goal Collector',
    icon: '🎖️',
    description: 'สำเร็จ Wishlist ครบ 3 รายการ',
    color: 'ring-indigo-400',
    unlockedAt: goalsCompleted >= 3 ? 'unlocked' : undefined,
  });

  // 10. Wealth Builder — saved ≥ 50,000
  badges.push({
    id: 'wealth-builder',
    name: 'Wealth Builder',
    icon: '💎',
    description: 'ออมเงินครบ ฿50,000 รวม',
    color: 'ring-teal-400',
    unlockedAt: totalSaved >= 50000 ? 'unlocked' : undefined,
  });

  return badges;
}

// ── Streak Calculator ──────────────────────────────────────────
function computeStreak(savingDates: string[]): number {
  if (savingDates.length === 0) return 0;

  // Get unique dates sorted descending
  const unique = [...new Set(savingDates)].sort((a, b) => b.localeCompare(a));
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString().split('T')[0];
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  // Must have saved today or yesterday to have an active streak
  if (unique[0] !== todayStr && unique[0] !== yesterdayStr) return 0;

  let streak = 1;
  let current = new Date(unique[0]);
  current.setHours(0, 0, 0, 0);

  for (let i = 1; i < unique.length; i++) {
    const prev = new Date(current);
    prev.setDate(prev.getDate() - 1);
    const prevStr = prev.toISOString().split('T')[0];

    if (unique[i] === prevStr) {
      streak++;
      current = prev;
    } else {
      break;
    }
  }
  return streak;
}

// ── Weekly Challenge Generator ─────────────────────────────────
function computeWeeklyChallenge(
  transactions: { type: string; date: string; amount: number; category?: string }[],
): WeeklyChallenge {
  // Find the start of current week (Monday)
  const now = new Date();
  const day = now.getDay();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - (day === 0 ? 6 : day - 1));
  startOfWeek.setHours(0, 0, 0, 0);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  endOfWeek.setHours(23, 59, 59, 999);

  const daysLeft = Math.max(0, Math.ceil((endOfWeek.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));

  const weekStr = startOfWeek.toISOString().split('T')[0];

  // This week's food spending
  const thisWeekFood = transactions
    .filter(t =>
      t.type === 'expense' &&
      (t.category === 'Food') &&
      t.date >= weekStr &&
      t.date <= endOfWeek.toISOString().split('T')[0]
    )
    .reduce((s, t) => s + t.amount, 0);

  return {
    id: `challenge-${weekStr}`,
    title: '🍜 ลดค่าอาหารสัปดาห์นี้',
    description: 'ใช้จ่ายค่าอาหารให้ต่ำกว่า ฿1,500 สัปดาห์นี้',
    target: 1500,
    current: thisWeekFood,
    xpReward: 150,
    daysLeft,
  };
}

// ── Context ────────────────────────────────────────────────────
const GamificationContext = createContext<GamificationState | undefined>(undefined);

export const GamificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { wishItems, transactions, categoryBudgets } = useApp();

  const state = useMemo<GamificationState>(() => {
    // Total saved across all goals
    const totalSaved = wishItems.reduce((s, i) => s + i.savedAmount, 0);
    const goalsCompleted = wishItems.filter(i => i.isCompleted || i.savedAmount >= i.price).length;

    // Goals completed before deadline
    const goalsBeforeDeadline = wishItems.filter(i => {
      if (!i.isCompleted && i.savedAmount < i.price) return false;
      if (i.completedAt && i.targetDate) {
        return i.completedAt <= i.targetDate;
      }
      return false;
    }).length;

    // Saving dates for streak
    const savingDates = transactions
      .filter(t => t.type === 'saving')
      .map(t => t.date);
    const streak = computeStreak(savingDates);

    // Budget discipline check — no budget overflow in current month
    const currentMonth = new Date().toISOString().substring(0, 7);
    let budgetClean = true;
    if (categoryBudgets.length > 0) {
      for (const budget of categoryBudgets) {
        if (budget.monthlyLimit <= 0) continue;
        const spent = transactions
          .filter(t => t.type === 'expense' && t.category === budget.category && t.date.startsWith(currentMonth))
          .reduce((s, t) => s + t.amount, 0);
        if (spent > budget.monthlyLimit) {
          budgetClean = false;
          break;
        }
      }
    }

    // XP Calculation:
    // 10 XP per saving transaction
    // 50 XP per completed goal
    // 5 XP per day of streak
    // 1 XP per ฿100 saved
    const savingTxCount = transactions.filter(t => t.type === 'saving').length;
    const totalXP = Math.floor(
      (savingTxCount * 10) +
      (goalsCompleted * 50) +
      (streak * 5) +
      (totalSaved / 100)
    );

    const currentLevel = getLevelForXP(totalXP);
    const nextLevelIndex = LEVELS.findIndex(l => l.level === currentLevel.level) + 1;
    const nextLevel = nextLevelIndex < LEVELS.length ? LEVELS[nextLevelIndex] : null;
    const xpInCurrentLevel = totalXP - currentLevel.minXP;
    const xpToNextLevel = nextLevel ? nextLevel.minXP - currentLevel.minXP : 1;
    const levelProgress = Math.min(100, Math.round((xpInCurrentLevel / xpToNextLevel) * 100));

    // Badges
    const badges = computeBadges(
      transactions as any,
      goalsCompleted,
      totalSaved,
      streak,
      budgetClean,
      goalsBeforeDeadline
    );
    const unlockedBadges = badges.filter(b => b.unlockedAt);
    const lockedBadges = badges.filter(b => !b.unlockedAt);

    // Weekly Challenge
    const weeklyChallenge = computeWeeklyChallenge(transactions as any);

    return {
      totalXP,
      currentLevel,
      nextLevel,
      xpInCurrentLevel,
      xpToNextLevel,
      levelProgress,
      streak,
      badges,
      unlockedBadges,
      lockedBadges,
      weeklyChallenge,
      totalSaved,
      goalsCompleted,
    };
  }, [wishItems, transactions, categoryBudgets]);

  return (
    <GamificationContext.Provider value={state}>
      {children}
    </GamificationContext.Provider>
  );
};

export const useGamification = () => {
  const context = useContext(GamificationContext);
  if (!context) throw new Error('useGamification must be used within GamificationProvider');
  return context;
};
