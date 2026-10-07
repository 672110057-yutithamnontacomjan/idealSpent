import React, { useState } from 'react';
import { 
  Sparkles, 
  X, 
  Flame, 
  Clock, 
  Scale, 
  Target, 
  CheckCircle2, 
  ArrowRight,
  TrendingUp,
  Percent
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Priority, WishItem } from '../../types';
import { formatCurrency } from '../../utils/calculations';

interface SmartSplitModalProps {
  onClose: () => void;
}

export const SmartSplitModal: React.FC<SmartSplitModalProps> = ({ onClose }) => {
  const { wishItems, smartDepositSplit, user, t, transactions } = useApp();

  const [amountStr, setAmountStr] = useState<string>('5000');
  const [strategy, setStrategy] = useState<'priority' | 'urgency' | 'equal'>('priority');
  const [note, setNote] = useState<string>('');

  const activeWishItems = wishItems.filter(i => !i.isCompleted && i.savedAmount < i.price);
  const totalAmount = parseFloat(amountStr) || 0;

  // Calculate live allocations preview
  const previewAllocations: { item: WishItem; allocated: number; newSaved: number; newPercent: number; willComplete: boolean }[] = [];

  if (activeWishItems.length > 0 && totalAmount > 0) {
    const weights: { [id: string]: number } = {};
    if (strategy === 'priority') {
      const priorityWeight: Record<Priority, number> = { high: 5, medium: 3, low: 2 };
      activeWishItems.forEach(i => {
        weights[i.id] = priorityWeight[i.priority] || 2;
      });
    } else if (strategy === 'urgency') {
      const now = new Date();
      activeWishItems.forEach(i => {
        const days = Math.max(1, Math.ceil((new Date(i.targetDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
        weights[i.id] = Math.max(1, Math.round(1000 / Math.min(days, 365)));
      });
    } else {
      activeWishItems.forEach(i => {
        weights[i.id] = 1;
      });
    }

    const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
    let remaining = totalAmount;

    activeWishItems.forEach((item, index) => {
      let share = index === activeWishItems.length - 1
        ? remaining
        : Math.round((weights[item.id] / totalWeight) * totalAmount);
      
      share = Math.min(share, remaining);
      remaining -= share;

      const newSaved = item.savedAmount + share;
      const newPercent = Math.min(100, Math.round((newSaved / item.price) * 100));
      const willComplete = newSaved >= item.price;

      previewAllocations.push({
        item,
        allocated: share,
        newSaved,
        newPercent,
        willComplete,
      });
    });
  }

  const handleQuickAdd = (add: number) => {
    const current = parseFloat(amountStr) || 0;
    setAmountStr((current + add).toString());
  };

  const handleExecute = (e: React.FormEvent) => {
    e.preventDefault();
    if (totalAmount <= 0 || activeWishItems.length === 0) return;

    const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const totalSaving = transactions.filter(t => t.type === 'saving').reduce((sum, t) => sum + t.amount, 0);
    const availableBalance = totalIncome - totalExpense - totalSaving;

    if (totalAmount > availableBalance) {
      alert(`ยอดเงินคงเหลือไม่เพียงพอ (คงเหลือ ${formatCurrency(availableBalance, user?.currency)})`);
      return;
    }

    smartDepositSplit(totalAmount, strategy, note.trim() || undefined);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 w-full max-w-2xl border border-slate-200 dark:border-slate-800 shadow-2xl space-y-6 my-8">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center font-bold shadow-md shadow-emerald-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <span>{t.smartSplit}</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-black uppercase">
                  Level 1 Pro
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.smartSplitDesc}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {activeWishItems.length === 0 ? (
          <div className="text-center py-12 px-4 space-y-3">
            <Target className="w-12 h-12 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
              ไม่มีเป้าหมายที่กำลังเก็บเงินอยู่
            </p>
            <p className="text-xs text-slate-400 max-w-xs mx-auto">
              คุณได้เก็บเงินครบทุกเป้าหมายแล้ว! กรุณาเพิ่มสิ่งที่อยากได้ใหม่ก่อนใช้ Smart Split
            </p>
          </div>
        ) : (
          <form onSubmit={handleExecute} className="space-y-6">
            
            {/* Amount Input & Quick Chips */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                {t.splitAmount} ({user?.currency || 'THB'}) *
              </label>
              
              <div className="relative">
                <input
                  type="number"
                  step="100"
                  min="100"
                  placeholder="เช่น 5,000"
                  value={amountStr}
                  onChange={(e) => setAmountStr(e.target.value)}
                  className="w-full pl-5 pr-14 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xl font-black focus:ring-2 focus:ring-emerald-500 outline-none shadow-sm"
                  required
                  autoFocus
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-extrabold text-slate-400">
                  {user?.currency || 'THB'}
                </span>
              </div>

              {/* Quick Add Chips */}
              <div className="flex flex-wrap gap-2 pt-1">
                {[500, 1000, 3000, 5000, 10000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => handleQuickAdd(amt)}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 hover:text-emerald-600 text-xs font-bold transition-all active:scale-95"
                  >
                    +{amt.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            {/* Strategy Selection */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                {t.splitStrategy}
              </label>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Priority */}
                <button
                  type="button"
                  onClick={() => setStrategy('priority')}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    strategy === 'priority'
                      ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100 ring-2 ring-emerald-500/20 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Flame className="w-4 h-4 text-rose-500" />
                    <span className="font-extrabold text-xs">ตาม Priority</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    เป้าหมาย High 50%, Med 30%, Low 20%
                  </p>
                </button>

                {/* Urgency */}
                <button
                  type="button"
                  onClick={() => setStrategy('urgency')}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    strategy === 'urgency'
                      ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100 ring-2 ring-emerald-500/20 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Clock className="w-4 h-4 text-amber-500" />
                    <span className="font-extrabold text-xs">ตามความเร่งด่วน</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    เป้าหมายที่ใกล้ครบกำหนดจะได้รับเงินมากกว่า
                  </p>
                </button>

                {/* Equal */}
                <button
                  type="button"
                  onClick={() => setStrategy('equal')}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    strategy === 'equal'
                      ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100 ring-2 ring-emerald-500/20 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Scale className="w-4 h-4 text-blue-500" />
                    <span className="font-extrabold text-xs">หารเท่ากัน</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    กระจายเท่ากันทุกรายการที่ยังไม่สำเร็จ
                  </p>
                </button>
              </div>
            </div>

            {/* Note */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                บันทึกที่มาของเงิน (ไม่บังคับ)
              </label>
              <input
                type="text"
                placeholder="เช่น โบนัสประจำปี, รายได้เสริมฟรีแลนซ์, เงินปันผล"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            {/* Live Distribution Preview */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  <span>ตัวอย่างผลการกระจายเงิน ({previewAllocations.length} รายการ)</span>
                </span>
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                  รวม: +{formatCurrency(totalAmount, user?.currency)}
                </span>
              </div>

              <div className="max-h-56 overflow-y-auto space-y-2 pr-1 divide-y divide-slate-100 dark:divide-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800 p-2">
                {previewAllocations.map(({ item, allocated, newPercent, willComplete }) => {
                  const currentPercent = Math.round((item.savedAmount / item.price) * 100);

                  return (
                    <div key={item.id} className="pt-2 first:pt-0 flex items-center justify-between gap-3 text-xs">
                      
                      {/* Left: Thumbnail & Name */}
                      <div className="flex items-center gap-2.5 min-w-0">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-8 h-8 rounded-xl object-cover shrink-0"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                            🎯
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-extrabold text-slate-800 dark:text-slate-100 truncate">
                            {item.name}
                          </p>
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                            <span className="capitalize">{item.priority}</span>
                            <span>•</span>
                            <span>{currentPercent}% ➔ {newPercent}%</span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Allocation Amount & Badge */}
                      <div className="text-right shrink-0 flex items-center gap-2">
                        {willComplete && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-[10px] font-black animate-bounce">
                            🎉 สำเร็จ!
                          </span>
                        )}
                        <div>
                          <p className="font-black text-emerald-600 dark:text-emerald-400">
                            +{formatCurrency(allocated, user?.currency)}
                          </p>
                          <span className="text-[10px] text-slate-400">
                            เป้า: {formatCurrency(item.price, user?.currency)}
                          </span>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-2xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {t.cancel}
              </button>
              
              <button
                type="submit"
                disabled={totalAmount <= 0}
                className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 hover:from-emerald-600 hover:to-cyan-700 text-white text-xs font-black shadow-lg shadow-emerald-500/25 transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>{t.executeSplit} (+{formatCurrency(totalAmount, user?.currency)})</span>
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};
