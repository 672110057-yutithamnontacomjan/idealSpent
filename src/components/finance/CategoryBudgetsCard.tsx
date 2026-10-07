import React, { useState } from 'react';
import { 
  PieChart, 
  Plus, 
  Edit3, 
  AlertTriangle, 
  Sparkles, 
  CheckCircle2, 
  X,
  ArrowRight,
  TrendingDown
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Category, CategoryBudget } from '../../types';
import { formatCurrency } from '../../utils/calculations';

interface CategoryBudgetsCardProps {
  onOpenDepositToWishlist?: () => void;
}

export const CategoryBudgetsCard: React.FC<CategoryBudgetsCardProps> = () => {
  const { categoryBudgets, updateCategoryBudget, transactions, user, wishItems, depositToWishItem, t } = useApp();
  
  const [editingBudget, setEditingBudget] = useState<{ category: Category; limit: number } | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newCategory, setNewCategory] = useState<Category>('Food');
  const [newLimit, setNewLimit] = useState<string>('5000');
  const [isSweepOpen, setIsSweepOpen] = useState(false);
  const [sweepTargetWishId, setSweepTargetWishId] = useState<string>('');

  // Calculate current month's expenses per category
  const currentMonth = new Date().toISOString().substring(0, 7);
  const currentMonthExpenses = transactions.filter(
    tx => tx.type === 'expense' && (tx.date || '').startsWith(currentMonth)
  );

  const getSpentForCategory = (cat: Category) => {
    return currentMonthExpenses
      .filter(tx => tx.category === cat)
      .reduce((sum, tx) => sum + tx.amount, 0);
  };

  const totalBudgeted = categoryBudgets.reduce((sum, b) => sum + b.monthlyLimit, 0);
  const totalSpentInBudgetedCategories = categoryBudgets.reduce(
    (sum, b) => sum + getSpentForCategory(b.category), 0
  );
  const totalSurplus = Math.max(0, totalBudgeted - totalSpentInBudgetedCategories);
  const overallPercentage = totalBudgeted > 0 
    ? Math.round((totalSpentInBudgetedCategories / totalBudgeted) * 100) 
    : 0;

  const activeWishItems = wishItems.filter(w => !w.isCompleted && w.savedAmount < w.price);

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBudget) return;
    updateCategoryBudget(editingBudget.category, editingBudget.limit);
    setEditingBudget(null);
  };

  const handleAddNew = (e: React.FormEvent) => {
    e.preventDefault();
    const limitNum = parseFloat(newLimit) || 0;
    if (limitNum > 0) {
      updateCategoryBudget(newCategory, limitNum);
      setIsAddingNew(false);
      setNewLimit('5000');
    }
  };

  const handleExecuteSweep = () => {
    if (!sweepTargetWishId || totalSurplus <= 0) return;

    const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const totalSaving = transactions.filter(t => t.type === 'saving').reduce((sum, t) => sum + t.amount, 0);
    const availableBalance = totalIncome - totalExpense - totalSaving;

    if (totalSurplus > availableBalance) {
      alert(`ยอดเงินคงเหลือไม่เพียงพอ (คงเหลือ ${formatCurrency(availableBalance, user?.currency)})`);
      return;
    }

    depositToWishItem(sweepTargetWishId, totalSurplus, 'ย้ายเงินเหลือจากงบประมาณประจำเดือน');
    setIsSweepOpen(false);
  };

  const getCategoryIcon = (cat: Category) => {
    switch (cat) {
      case 'Food': return '🍜';
      case 'Travel': return '✈️';
      case 'Shopping': return '🛍️';
      case 'Entertainment': return '🎬';
      case 'Bills': return '💡';
      case 'Health': return '💊';
      case 'Salary': return '💼';
      case 'Investment': return '📈';
      case 'Electronics': return '💻';
      case 'Vehicle': return '🚗';
      case 'Home': return '🏠';
      case 'Education': return '📚';
      default: return '🏷️';
    }
  };

  const allCategories: Category[] = [
    'Food', 'Shopping', 'Bills', 'Travel', 'Entertainment', 'Health', 'Home', 'Electronics', 'Education', 'Vehicle', 'Other'
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Top Banner: Budget Health & Surplus Sweep */}
      <div className="rounded-3xl bg-gradient-to-br from-indigo-700 via-purple-700 to-pink-700 text-white p-6 sm:p-8 shadow-xl shadow-indigo-600/20">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold text-purple-100">
              <PieChart className="w-4 h-4" />
              <span>{t.categoryBudgets}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              การบริหารงบประมาณรายหมวดหมู่
            </h2>
            <p className="text-purple-100 text-xs sm:text-sm max-w-md">
              กำหนดลิมิตการใช้จ่ายเพื่อป้องกันการใช้เงินเกินตัว และย้ายเงินส่วนที่เหลือไปสมทบเป้าหมายในฝัน
            </p>
          </div>

          {/* Quick Metrics Card */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/15 min-w-[260px] w-full md:w-auto">
            <div className="flex justify-between items-center text-xs text-purple-100 mb-1">
              <span>งบประมาณเดือนนี้</span>
              <span className={`font-black text-sm ${overallPercentage > 100 ? 'text-rose-300' : 'text-white'}`}>
                {overallPercentage}%
              </span>
            </div>
            
            <div className="w-full bg-black/25 h-3 rounded-full overflow-hidden mb-3">
              <div 
                className={`h-full transition-all duration-700 rounded-full ${
                  overallPercentage >= 100 
                    ? 'bg-rose-400 animate-pulse' 
                    : overallPercentage >= 80 
                    ? 'bg-amber-400' 
                    : 'bg-emerald-400'
                }`}
                style={{ width: `${Math.min(overallPercentage, 100)}%` }}
              />
            </div>

            <div className="flex justify-between text-xs">
              <div>
                <p className="text-purple-200 text-[10px] uppercase">{t.spentVsBudget}</p>
                <p className="font-bold">{formatCurrency(totalSpentInBudgetedCategories, user?.currency)}</p>
              </div>
              <div className="text-right">
                <p className="text-purple-200 text-[10px] uppercase">{t.totalBudgeted}</p>
                <p className="font-bold">{formatCurrency(totalBudgeted, user?.currency)}</p>
              </div>
            </div>

            {totalSurplus > 0 && activeWishItems.length > 0 && (
              <button
                onClick={() => {
                  setSweepTargetWishId(activeWishItems[0]?.id || '');
                  setIsSweepOpen(true);
                }}
                className="mt-3.5 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white text-indigo-700 hover:bg-purple-50 text-xs font-black shadow-md transition-all active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>{t.sweepSavings} (+{formatCurrency(totalSurplus, user?.currency)})</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Action Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-extrabold text-slate-800 dark:text-slate-100">
            งบประมาณแยกตามหมวดหมู่ ({categoryBudgets.length})
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            แตะที่การ์ดเพื่อปรับเปลี่ยนวงเงินงบประมาณ
          </p>
        </div>

        <button
          onClick={() => setIsAddingNew(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/25 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>{t.setBudget}</span>
        </button>
      </div>

      {/* Grid of Category Budgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categoryBudgets.map((budget) => {
          const spent = getSpentForCategory(budget.category);
          const percent = budget.monthlyLimit > 0 ? Math.round((spent / budget.monthlyLimit) * 100) : 0;
          const remaining = budget.monthlyLimit - spent;
          const isOver = percent >= 100;
          const isNear = percent >= 80 && percent < 100;

          return (
            <div
              key={budget.category}
              className={`p-5 rounded-3xl bg-white dark:bg-slate-900 border transition-all duration-200 shadow-sm relative overflow-hidden group hover:shadow-md ${
                isOver 
                  ? 'border-rose-300 dark:border-rose-900/60 bg-rose-50/20' 
                  : isNear 
                  ? 'border-amber-300 dark:border-amber-900/60' 
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              {/* Category Icon & Edit Button */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xl shrink-0">
                    {getCategoryIcon(budget.category)}
                  </span>
                  <div>
                    <h4 className="font-extrabold text-slate-900 dark:text-slate-100 text-base">
                      {budget.category}
                    </h4>
                    <p className="text-xs text-slate-400">
                      งบ: {formatCurrency(budget.monthlyLimit, user?.currency)}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setEditingBudget({ category: budget.category, limit: budget.monthlyLimit })}
                  className="opacity-0 group-hover:opacity-100 p-2 rounded-xl text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-800 transition-all"
                  title="แก้ไขงบประมาณ"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>

              {/* Status Alert Badge */}
              {isOver && (
                <div className="mb-3 px-2.5 py-1 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-1.5 animate-pulse">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.overBudgetWarning} (+{formatCurrency(spent - budget.monthlyLimit, user?.currency)})</span>
                </div>
              )}

              {isNear && (
                <div className="mb-3 px-2.5 py-1 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-xs font-bold flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.nearBudgetWarning}</span>
                </div>
              )}

              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-500 dark:text-slate-400">
                    {formatCurrency(spent, user?.currency)}
                  </span>
                  <span className={isOver ? 'text-rose-600 font-bold' : isNear ? 'text-amber-600 font-bold' : 'text-slate-700 dark:text-slate-300'}>
                    {percent}%
                  </span>
                </div>
                
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${
                      isOver ? 'bg-rose-500' : isNear ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(percent, 100)}%` }}
                  />
                </div>

                <div className="flex justify-between items-center text-[11px] pt-1">
                  <span className="text-slate-400">
                    {remaining >= 0 ? `${t.remainingBudget}:` : 'เกินงบ:'}
                  </span>
                  <span className={`font-bold ${remaining >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    {remaining >= 0 ? formatCurrency(remaining, user?.currency) : formatCurrency(Math.abs(remaining), user?.currency)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Budget Modal */}
      {editingBudget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 w-full max-w-sm border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-base text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <span>{getCategoryIcon(editingBudget.category)}</span>
                <span>ปรับงบหมวด {editingBudget.category}</span>
              </h4>
              <button 
                onClick={() => setEditingBudget(null)}
                className="p-1 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  {t.monthlyBudgetLimit} ({user?.currency || 'THB'})
                </label>
                <input
                  type="number"
                  min="0"
                  step="100"
                  value={editingBudget.limit}
                  onChange={(e) => setEditingBudget({ ...editingBudget, limit: parseFloat(e.target.value) || 0 })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                  autoFocus
                  required
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setEditingBudget(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add New Category Budget Modal */}
      {isAddingNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 w-full max-w-sm border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-base text-slate-800 dark:text-slate-100">
                {t.setBudget}
              </h4>
              <button 
                onClick={() => setIsAddingNew(false)}
                className="p-1 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddNew} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  {t.category}
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as Category)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  {allCategories.map(cat => (
                    <option key={cat} value={cat}>
                      {getCategoryIcon(cat)} {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  {t.monthlyBudgetLimit} ({user?.currency || 'THB'})
                </label>
                <input
                  type="number"
                  min="100"
                  step="100"
                  value={newLimit}
                  onChange={(e) => setNewLimit(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                  required
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20"
                >
                  {t.add}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sweep Surplus Modal */}
      {isSweepOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 w-full max-w-md border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-base text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <span>{t.sweepSavings}</span>
              </h4>
              <button 
                onClick={() => setIsSweepOpen(false)}
                className="p-1 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.sweepSavingsDesc}
            </p>

            <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50">
              <span className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">ยอดเงินเหลือที่สามารถกวาดเข้าออมได้:</span>
              <p className="text-2xl font-black text-indigo-700 dark:text-indigo-300 mt-0.5">
                +{formatCurrency(totalSurplus, user?.currency)}
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                เลือกเป้าหมาย Wishlist ที่จะรับเงิน
              </label>
              <select
                value={sweepTargetWishId}
                onChange={(e) => setSweepTargetWishId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                {activeWishItems.map(item => (
                  <option key={item.id} value={item.id}>
                    🎯 {item.name} (ขาดอีก {formatCurrency(item.price - item.savedAmount, user?.currency)})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2 justify-end pt-3">
              <button
                type="button"
                onClick={() => setIsSweepOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {t.cancel}
              </button>
              <button
                onClick={handleExecuteSweep}
                className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs font-black shadow-md shadow-indigo-600/25 active:scale-95"
              >
                ยืนยันการโอนเงินเข้าออม
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
