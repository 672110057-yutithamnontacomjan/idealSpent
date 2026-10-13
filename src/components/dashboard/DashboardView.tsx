import React from 'react';
import { 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  PiggyBank, 
  Sparkles, 
  
  Plus, 
  Target, 
  
  
  
  ChevronRight,
  Bot,
  BarChart3
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid,
  Legend
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { WishItem } from '../../types';
import { calculateRequiredSavings, generateAISuggestions, formatCurrency } from '../../utils/calculations';
import { GamificationCard } from '../gamification/GamificationCard';

interface DashboardViewProps {
  onOpenAddWish: () => void;
  onOpenAddTransaction: () => void;
  onSelectWishDetail: (item: WishItem) => void;
  onOpenDeposit: (item: WishItem) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  Food: '#f59e0b',
  Travel: '#06b6d4',
  Shopping: '#ec4899',
  Entertainment: '#8b5cf6',
  Bills: '#64748b',
  Health: '#ef4444',
  Salary: '#10b981',
  Investment: '#3b82f6',
  Electronics: '#6366f1',
  Vehicle: '#f97316',
  Home: '#14b8a6',
  Education: '#84cc16',
  Other: '#94a3b8',
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  onOpenAddWish,
  onOpenAddTransaction,
  onSelectWishDetail,
  onOpenDeposit,
}) => {
  const { user, wishItems, transactions, setActiveTab, t } = useApp();

  // Financial Metrics
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const totalSaving = transactions.filter(t => t.type === 'saving').reduce((s, t) => s + t.amount, 0);
  const totalSavings = wishItems.reduce((s, i) => s + i.savedAmount, 0);
  // Current Balance = รายรับ - รายจ่าย - เงินออม (เงินออมถูกตัดออกจากกระเป๋าจริง)
  const balance = totalIncome - totalExpense - totalSaving;

  // Active & Near Completion Goals
  const activeGoals = wishItems.filter(i => (i.savedAmount < i.price) && !i.isCompleted);
  const _completedGoals = wishItems.filter(i => (i.savedAmount >= i.price) || i.isCompleted);
  
  // Sort near completion by percentage descending
  const nearCompletionGoals = [...activeGoals].sort((a, b) => {
    return (b.savedAmount / b.price) - (a.savedAmount / a.price);
  }).slice(0, 3);

  // AI Suggestions
  const aiSuggestions = generateAISuggestions(wishItems, transactions, user || {
    id: '', name: '', email: '', avatar: '', monthlyIncome: 45000, monthlySavingsGoal: 15000,
    currency: 'THB', language: 'th', theme: 'light', notificationsEnabled: true, createdAt: ''
  });
  const topAI = aiSuggestions[0];

  // Expense by Category Chart Data
  const expenseByCategory: Record<string, number> = {};
  transactions.filter(t => t.type === 'expense').forEach(t => {
    expenseByCategory[t.category] = (expenseByCategory[t.category] || 0) + t.amount;
  });

  const pieChartData = Object.keys(expenseByCategory).map(cat => ({
    name: cat,
    value: expenseByCategory[cat],
    color: CATEGORY_COLORS[cat] || '#94a3b8',
  }));

  // Cashflow Comparison Bar Chart Data (Dynamic)
  const cashflowData = React.useMemo(() => {
    if (transactions.length === 0) return [];
    const monthly: Record<string, { income: number; expense: number; savings: number }> = {};
    
    transactions.forEach(t => {
      const m = t.date.substring(0, 7); // YYYY-MM
      if (!monthly[m]) monthly[m] = { income: 0, expense: 0, savings: 0 };
      if (t.type === 'income') monthly[m].income += t.amount;
      if (t.type === 'expense') monthly[m].expense += t.amount;
      if (t.type === 'saving') monthly[m].savings += t.amount;
    });

    return Object.keys(monthly).sort().map(k => ({
      month: k,
      income: monthly[k].income,
      expense: monthly[k].expense,
      savings: monthly[k].savings
    })).slice(-3);
  }, [transactions]);

  return (
    <div className="space-y-6 pb-20 md:pb-8 animate-in fade-in duration-200">
      
      {/* Top Banner / Welcome card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-600 text-white p-5 sm:p-8 shadow-xl shadow-emerald-600/20 w-full">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-emerald-100 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>ยินดีต้อนรับสู่ WishPlan</span>
            </div>
            <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight truncate">
              สวัสดี, {user?.name || 'ผู้ใช้งาน'} 👋
            </h1>
            <p className="text-emerald-100 text-xs sm:text-sm mt-1 max-w-lg leading-relaxed">
              เป้าหมายในฝันของคุณกำลังเข้าใกล้ขึ้นทุกวัน วางแผนออมเงินและให้ AI ช่วยดูแลอย่างชาญฉลาด
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3 w-full sm:w-auto shrink-0">
            <button
              onClick={onOpenAddWish}
              className="flex items-center justify-center gap-1.5 px-3 py-3 sm:px-4 sm:py-3 rounded-2xl bg-white text-emerald-700 hover:bg-emerald-50 font-bold text-xs sm:text-sm shadow-lg shadow-black/10 transition-all active:scale-95 min-w-0"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.addNewWish}</span>
            </button>
            <button
              onClick={onOpenAddTransaction}
              className="flex items-center justify-center gap-1.5 px-3 py-3 sm:px-4 sm:py-3 rounded-2xl bg-black/20 hover:bg-black/30 text-white font-bold text-xs sm:text-sm border border-white/20 backdrop-blur-sm transition-all active:scale-95 min-w-0 text-center"
            >
              <Wallet className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.recordTransaction}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Key Financial Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        
        {/* Balance */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-500 flex items-center justify-center mb-2.5 sm:mb-3">
            <Wallet className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <p className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">{t.currentBalance}</p>
          <p className="text-lg sm:text-2xl font-black text-slate-800 dark:text-slate-100 mt-0.5 truncate">
            {formatCurrency(balance, user?.currency)}
          </p>
        </div>

        {/* Monthly Income */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-500 flex items-center justify-center mb-2.5 sm:mb-3">
            <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <p className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">{t.monthlyIncome}</p>
          <p className="text-lg sm:text-2xl font-black text-blue-600 dark:text-blue-400 mt-0.5 truncate">
            +{formatCurrency(totalIncome, user?.currency)}
          </p>
        </div>

        {/* Monthly Expense */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-500 flex items-center justify-center mb-2.5 sm:mb-3">
            <TrendingDown className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <p className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">{t.monthlyExpense}</p>
          <p className="text-lg sm:text-2xl font-black text-rose-600 dark:text-rose-400 mt-0.5 truncate">
            -{formatCurrency(totalExpense, user?.currency)}
          </p>
        </div>

        {/* Total Goal Savings */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-500 flex items-center justify-center mb-2.5 sm:mb-3">
            <PiggyBank className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <p className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">{t.totalSavings}</p>
          <p className="text-lg sm:text-2xl font-black text-purple-600 dark:text-purple-400 mt-0.5 truncate">
            {formatCurrency(totalSavings, user?.currency)}
          </p>
        </div>

      </div>

      {/* AI Recommendation Alert Card */}
      {topAI && (
        <div 
          onClick={() => setActiveTab('ai')}
          className="group cursor-pointer rounded-3xl bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-700 text-white p-5 sm:p-6 shadow-xl shadow-indigo-600/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all hover:scale-[1.01]"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-white shrink-0 backdrop-blur-md">
              <Bot className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-200 uppercase tracking-wider mb-1">
                <span>⚡ Smart AI Financial Tip</span>
              </div>
              <h3 className="font-extrabold text-base sm:text-lg">{topAI.title}</h3>
              <p className="text-xs sm:text-sm text-purple-100 mt-1 leading-relaxed max-w-2xl">
                {topAI.description}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-xs font-bold bg-white text-indigo-700 px-4 py-2.5 rounded-2xl shrink-0 group-hover:bg-purple-50 transition-colors">
            <span>ดู AI แนะนำ</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </div>
      )}

      {/* Gamification Hub: Level, Streak, Badges & Weekly Challenge */}
      <GamificationCard />

      {/* Level 1 Feature Highlights: Budgets, Subscriptions & Smart Split */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div 
          onClick={() => setActiveTab('finance')}
          className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-indigo-400 dark:hover:border-indigo-600 transition-all cursor-pointer flex items-center gap-3.5 group"
        >
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-lg shrink-0 group-hover:scale-105 transition-transform">
            🎯
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="font-extrabold text-xs text-slate-800 dark:text-slate-100 truncate">
              {t.categoryBudgets}
            </h4>
            <p className="text-[11px] text-slate-400 truncate">
              คุมงบไม่ให้เกิน & กวาดเงินเหลือ
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
        </div>

        <div 
          onClick={() => setActiveTab('finance')}
          className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-purple-400 dark:hover:border-purple-600 transition-all cursor-pointer flex items-center gap-3.5 group"
        >
          <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center text-lg shrink-0 group-hover:scale-105 transition-transform">
            🔄
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="font-extrabold text-xs text-slate-800 dark:text-slate-100 truncate">
              {t.recurringTitle}
            </h4>
            <p className="text-[11px] text-slate-400 truncate">
              เตือนวันตัดรอบบิล & Subscriptions
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600 transition-colors" />
        </div>

        <div 
          onClick={() => setActiveTab('wishlist')}
          className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-emerald-400 dark:hover:border-emerald-600 transition-all cursor-pointer flex items-center gap-3.5 group"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-lg shrink-0 group-hover:scale-105 transition-transform">
            ⚡
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="font-extrabold text-xs text-slate-800 dark:text-slate-100 truncate">
              {t.smartSplit}
            </h4>
            <p className="text-[11px] text-slate-400 truncate">
              กระจายเงินก้อนเข้าทุกเป้าหมาย
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition-colors" />
        </div>
      </div>

      {/* Goals Near Completion Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-500" />
            <h2 className="text-lg font-extrabold text-slate-800 dark:text-slate-100">
              {t.nearCompletion}
            </h2>
          </div>
          <button
            onClick={() => setActiveTab('wishlist')}
            className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
          >
            <span>{t.viewAll} ({wishItems.length})</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {nearCompletionGoals.length === 0 ? (
            <div className="col-span-3 text-center py-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-slate-400 text-xs">
              ยังไม่มีเป้าหมายที่กำลังเก็บเงิน กดปุ่ม "เพิ่มสิ่งที่อยากได้" เพื่อเริ่มเลย!
            </div>
          ) : (
            nearCompletionGoals.map((item) => {
              const stats = calculateRequiredSavings(item);
              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex gap-3.5">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-slate-100 dark:border-slate-800"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        {item.category}
                      </span>
                      <h3 
                        onClick={() => onSelectWishDetail(item)}
                        className="font-extrabold text-sm text-slate-800 dark:text-slate-100 truncate cursor-pointer hover:text-emerald-500"
                      >
                        {item.name}
                      </h3>
                      <p className="text-xs font-black text-slate-900 dark:text-slate-200 mt-1">
                        {formatCurrency(item.savedAmount, user?.currency)} <span className="text-[10px] font-normal text-slate-400">/ {formatCurrency(item.price, user?.currency)}</span>
                      </p>
                    </div>
                  </div>

                  {/* Progress */}
                  <div className="space-y-1">
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                        style={{ width: `${stats.percentage}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
                      <span>{stats.percentage}% สำเร็จ</span>
                      <span>เหลืออีก {stats.daysRemaining} วัน</span>
                    </div>
                  </div>

                  {/* Quick Action Button */}
                  <button
                    onClick={() => onOpenDeposit(item)}
                    className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-500 hover:text-white dark:hover:bg-emerald-500 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all active:scale-95 flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.depositToItem}</span>
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Visual Charts Grid: Expense Donut + Cashflow Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Cashflow Overview */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-100">
              {t.cashflowOverview}
            </h3>
            <span className="text-xs text-slate-400 font-medium">3 เดือนย้อนหลัง</span>
          </div>

          {cashflowData.length === 0 ? (
            <div className="h-64 w-full flex flex-col items-center justify-center text-slate-400">
              <BarChart3 className="w-10 h-10 mb-2 opacity-20" />
              <p className="text-xs">ยังไม่มีข้อมูลกระแสเงินสด</p>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cashflowData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip 
                    formatter={(value: any) => [formatCurrency(Number(value) || 0, user?.currency), '']} 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="income" name="รายรับ" fill="#10b981" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expense" name="รายจ่าย" fill="#f43f5e" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="savings" name="เงินออม" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Chart 2: Category Expense Breakdown */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-100">
              {t.expenseBreakdown}
            </h3>
            <span className="text-xs text-slate-400 font-medium">สัดส่วนค่าใช้จ่าย</span>
          </div>

          {pieChartData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-slate-400 text-xs">
              ยังไม่มีข้อมูลรายจ่ายในระบบ
            </div>
          ) : (
            <div className="h-64 w-full flex items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: any) => [formatCurrency(Number(value) || 0, user?.currency), '']}
                    contentStyle={{ borderRadius: '12px', border: 'none' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
