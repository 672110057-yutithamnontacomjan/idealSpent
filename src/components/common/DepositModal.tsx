import React, { useState } from 'react';
import { X, Sparkles, Wallet, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { WishItem } from '../../types';
import { formatCurrency } from '../../utils/calculations';

interface DepositModalProps {
  item: WishItem | null;
  onClose: () => void;
}

export const DepositModal: React.FC<DepositModalProps> = ({ item, onClose }) => {
  const { depositToWishItem, user, t, transactions } = useApp();
  const [amount, setAmount] = useState<number | ''>('');
  const [note, setNote] = useState<string>('');

  if (!item) return null;

  const remaining = Math.max(item.price - item.savedAmount, 0);

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const totalSaving = transactions.filter(t => t.type === 'saving').reduce((sum, t) => sum + t.amount, 0);
  const effectiveIncome = Math.max(totalIncome, transactions.length === 0 ? (user?.monthlyIncome || 0) : totalIncome);
  const availableBalance = Math.max(0, effectiveIncome - totalExpense - totalSaving);

  const handleQuickAdd = (value: number) => {
    setAmount((prev) => ((typeof prev === 'number' ? prev : 0) + value));
  };

  const handleSetExact = (value: number) => {
    setAmount(value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = typeof amount === 'number' ? amount : parseFloat(amount);
    if (!num || num <= 0) return;

    if (num > availableBalance) {
      alert(`ยอดเงินคงเหลือในกระเป๋าไม่เพียงพอ (คงเหลือ ${formatCurrency(availableBalance, user?.currency)}) กรุณาระบุจำนวนเงินใหม่อีกครั้ง`);
      return;
    }

    depositToWishItem(item.id, num, note);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden transform transition-all animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/20 hover:bg-black/30 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 mb-2 text-emerald-100 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>{t.depositToItem}</span>
          </div>
          <h3 className="text-xl font-extrabold truncate">{item.name}</h3>
          
          <div className="mt-3 flex items-center justify-between text-xs bg-white/10 rounded-xl p-2.5 backdrop-blur-sm">
            <div>
              <p className="text-emerald-100">{t.savedAmount}</p>
              <p className="font-bold text-sm">{formatCurrency(item.savedAmount, user?.currency)}</p>
            </div>
            <ArrowRight className="w-4 h-4 text-emerald-200" />
            <div className="text-right">
              <p className="text-emerald-100">{t.remaining}</p>
              <p className="font-bold text-sm text-amber-200">{formatCurrency(remaining, user?.currency)}</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                จำนวนเงินที่ต้องการออม ({user?.currency || 'THB'})
              </label>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                คงเหลือในกระเป๋า: <strong className="text-emerald-600 dark:text-emerald-400 font-extrabold">{formatCurrency(availableBalance, user?.currency)}</strong>
              </span>
            </div>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-lg">
                ฿
              </span>
              <input
                type="number"
                required
                min="1"
                step="any"
                placeholder="ระบุจำนวนเงิน..."
                value={amount}
                onChange={(e) => setAmount(e.target.value === '' ? '' : parseFloat(e.target.value))}
                className="w-full pl-10 pr-4 py-3 text-lg font-bold rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
              />
            </div>
          </div>

          {/* Quick Amount Chips */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                เลือกจำนวนเงินด่วน:
              </p>
              {remaining > 0 && remaining <= availableBalance && (
                <button
                  type="button"
                  onClick={() => handleSetExact(remaining)}
                  className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  ออมให้ครบเป้าหมาย (+฿{remaining.toLocaleString()})
                </button>
              )}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[500, 1000, 2000, 5000].map((val) => (
                <button
                  type="button"
                  key={val}
                  onClick={() => handleQuickAdd(val)}
                  className="py-1.5 px-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950 text-slate-700 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 border border-slate-200 dark:border-slate-700 transition-colors"
                >
                  +{val.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          {/* Note */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              {t.notes} (ทางเลือก)
            </label>
            <input
              type="text"
              placeholder="เช่น เงินออมพิเศษ, โบนัส, ลดกาแฟ..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-xl font-semibold text-sm border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="flex-1 py-3 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg shadow-emerald-500/30 flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <Wallet className="w-4 h-4" />
              <span>{t.deposit}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
