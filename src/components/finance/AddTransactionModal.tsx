import React, { useState } from 'react';
import { X, PlusCircle, ArrowDownLeft, ArrowUpRight, ScanLine, Loader2, Pencil, PiggyBank } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Transaction, TransactionType, Category } from '../../types';
import { extractSlipData } from '../../utils/slipOcr';
import { formatCurrency } from '../../utils/calculations';

interface AddTransactionModalProps {
  onClose: () => void;
  transaction?: Transaction; // ถ้ามี = edit mode
}

const CATEGORIES: Category[] = [
  'Food',
  'Travel',
  'Shopping',
  'Entertainment',
  'Bills',
  'Health',
  'Salary',
  'Investment',
  'Electronics',
  'Home',
  'Other',
];

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({ onClose, transaction }) => {
  const { addTransaction, editTransaction, depositToWishItem, user, wishItems, transactions, t } = useApp();
  const isEditMode = !!transaction;

  const [type, setType] = useState<TransactionType>(transaction?.type || 'expense');
  const [amount, setAmount] = useState<number | ''>(transaction?.amount || '');
  const [category, setCategory] = useState<Category>(transaction?.category || 'Food');
  const [date, setDate] = useState<string>(transaction?.date || new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState<string>(transaction?.note || '');
  const [wishItemId, setWishItemId] = useState<string>(transaction?.wishItemId || '');
  const [isScanning, setIsScanning] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setIsScanning(true);
      try {
        const result = await extractSlipData(file);
        if (result.success) {
          if (result.amount) {
            setAmount(result.amount);
          }
          if (result.note) {
            setNote(prev => prev ? `${prev} | ${result.note}` : (result.note || ''));
          }
          // Default to expense when scanning a slip
          setType('expense');
        } else {
          alert('ไม่สามารถอ่านข้อมูลจากสลิปได้ กรุณากรอกข้อมูลเอง');
        }
      } catch (err) {
        console.error(err);
        alert('เกิดข้อผิดพลาดในการอ่านสลิป');
      } finally {
        setIsScanning(false);
        e.target.value = '';
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = typeof amount === 'number' ? amount : parseFloat(amount);
    if (!num || num <= 0) return;

    if (type === 'saving') {
      const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
      const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
      const totalSaving = transactions.filter(t => t.type === 'saving').reduce((sum, t) => sum + t.amount, 0);
      const effectiveIncome = Math.max(totalIncome, transactions.length === 0 ? (user?.monthlyIncome || 0) : totalIncome);
      const availableBalance = Math.max(0, effectiveIncome - totalExpense - totalSaving);

      if (num > availableBalance) {
        alert(`ยอดเงินคงเหลือไม่เพียงพอสำหรับการออม (คงเหลือ ${formatCurrency(availableBalance, user?.currency)})`);
        return;
      }

      if (!isEditMode && wishItemId) {
        depositToWishItem(wishItemId, num, note.trim() || undefined);
        onClose();
        return;
      }
    }

    if (isEditMode && transaction) {
      editTransaction(transaction.id, {
        amount: num,
        type,
        category,
        date,
        note: note.trim(),
        wishItemId: type === 'saving' && wishItemId ? wishItemId : undefined,
      });
    } else {
      addTransaction({
        amount: num,
        type,
        category,
        date,
        note: note.trim(),
        wishItemId: type === 'saving' && wishItemId ? wishItemId : undefined,
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
              {isEditMode ? <Pencil className="w-5 h-5" /> : <PlusCircle className="w-5 h-5" />}
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              {isEditMode ? 'แก้ไขรายการ' : t.recordTransaction}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Slip Scanner */}
          <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-2xl border border-emerald-100 dark:border-emerald-800/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-800/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                {isScanning ? <Loader2 className="w-5 h-5 animate-spin" /> : <ScanLine className="w-5 h-5" />}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100">สแกนจากสลิปโอนเงิน</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">ดึงจำนวนเงินอัตโนมัติด้วย AI OCR</p>
              </div>
            </div>
            <label className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${isScanning ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-md active:scale-95'}`}>
              {isScanning ? 'กำลังสแกน...' : 'เลือกรูปภาพ'}
              <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} disabled={isScanning} />
            </label>
          </div>

          {/* Type Selector (Expense, Income, Saving) */}
          <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => { setType('expense'); setCategory('Food'); }}
              className={`py-2 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                type === 'expense'
                  ? 'bg-rose-500 text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>{t.typeExpense}</span>
            </button>

            <button
              type="button"
              onClick={() => { setType('income'); setCategory('Salary'); }}
              className={`py-2 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                type === 'income'
                  ? 'bg-emerald-500 text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <ArrowDownLeft className="w-3.5 h-3.5" />
              <span>{t.typeIncome}</span>
            </button>

            <button
              type="button"
              onClick={() => { setType('saving'); setCategory('Other'); }}
              className={`py-2 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                type === 'saving'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <PiggyBank className="w-3.5 h-3.5" />
              <span>{t.deposit || 'ออมเงิน'}</span>
            </button>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              {t.amount} ({user?.currency || 'THB'}) *
            </label>
            <input
              type="number"
              required
              min="0.1"
              step="any"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value === '' ? '' : parseFloat(e.target.value))}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xl font-black focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          {/* Category & Date Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                {t.category}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-semibold focus:ring-2 focus:ring-emerald-500 outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                {t.date}
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-semibold focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          {/* If Saving: Select Linked Wish Item */}
          {type === 'saving' && wishItems.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-1.5">
                เชื่อมโยงกับเป้าหมายที่อยากได้ (ทางเลือก)
              </label>
              <select
                value={wishItemId}
                onChange={(e) => setWishItemId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/30 text-slate-900 dark:text-slate-100 text-xs font-semibold focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="">-- ไม่ระบุเป้าหมาย (ออมทั่วไป) --</option>
                {wishItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.savedAmount.toLocaleString()} / {item.price.toLocaleString()})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              {t.notes}
            </label>
            <input
              type="text"
              placeholder="บันทึกช่วยจำ..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          {/* Actions */}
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
              className="flex-1 py-3 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg shadow-emerald-500/30 transition-all active:scale-95"
            >
              {isEditMode ? 'บันทึกการแก้ไข' : t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
