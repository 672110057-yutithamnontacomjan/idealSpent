import React, { useState } from 'react';
import { X, Calendar, DollarSign, Tag, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Category, RecurringExpense } from '../../types';

interface AddEditRecurringModalProps {
  item: RecurringExpense | null;
  onClose: () => void;
}

export const AddEditRecurringModal: React.FC<AddEditRecurringModalProps> = ({ item, onClose }) => {
  const { addRecurringExpense, updateRecurringExpense, user, t } = useApp();

  const [name, setName] = useState(item?.name || '');
  const [amount, setAmount] = useState(item?.amount.toString() || '');
  const [category, setCategory] = useState<Category>(item?.category || 'Entertainment');
  const [billingDay, setBillingDay] = useState<number>(item?.billingDay || 1);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>(item?.billingCycle || 'monthly');
  const [notes, setNotes] = useState(item?.notes || '');

  const categories: Category[] = [
    'Entertainment', 'Bills', 'Food', 'Health', 'Shopping', 'Home', 'Education', 'Other'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(amount);
    if (!name.trim() || isNaN(amountNum) || amountNum <= 0) return;

    if (item) {
      updateRecurringExpense(item.id, {
        name: name.trim(),
        amount: amountNum,
        category,
        billingDay,
        billingCycle,
        notes: notes.trim(),
      });
    } else {
      addRecurringExpense({
        name: name.trim(),
        amount: amountNum,
        category,
        billingDay,
        billingCycle,
        isActive: true,
        notes: notes.trim(),
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 w-full max-w-md border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5">
        
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-100">
                {item ? t.editSubscription : t.addSubscription}
              </h3>
              <p className="text-[11px] text-slate-400">
                บันทึกค่าสมาชิกและรายจ่ายประจำเดือน
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Subscription Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              {t.subscriptionName} *
            </label>
            <input
              type="text"
              placeholder="เช่น Netflix, Spotify, ค่าเน็ตบ้าน, สมาชิกฟิตเนส"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              required
              autoFocus
            />
          </div>

          {/* Amount & Cycle */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                {t.amount} ({user?.currency || 'THB'}) *
              </label>
              <input
                type="number"
                step="0.01"
                min="1"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                {t.billingDay} (1-31)
              </label>
              <input
                type="number"
                min="1"
                max="31"
                value={billingDay}
                onChange={(e) => setBillingDay(parseInt(e.target.value) || 1)}
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                required
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              {t.category}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              {t.notes}
            </label>
            <input
              type="text"
              placeholder="โน้ตเพิ่มเติม เช่น แชร์กับใคร, รหัสแพ็กเกจ"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-2 justify-end pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/25 active:scale-95"
            >
              {item ? t.save : t.add}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
