import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  
  
  PiggyBank, 
  Trash2, 
  
  
  Wallet,
  TrendingDown,
  TrendingUp,
  
  PieChart,
  RefreshCw,
  
  Pencil
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Transaction, Category } from '../../types';
import { formatCurrency } from '../../utils/calculations';
import { CategoryBudgetsCard } from './CategoryBudgetsCard';
import { RecurringExpensesCard } from './RecurringExpensesCard';
import { AddTransactionModal } from './AddTransactionModal';

interface FinanceTrackerViewProps {
  onOpenAddTransaction: () => void;
}

export const FinanceTrackerView: React.FC<FinanceTrackerViewProps> = ({ onOpenAddTransaction }) => {
  const { 
    transactions, 
    deleteTransaction, 
    user, 
    wishItems, 
    categoryBudgets, 
    recurringExpenses, 
    t 
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'transactions' | 'budgets' | 'subscriptions'>('transactions');
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, _setSelectedCategory] = useState<string>('all');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  // Default เดือนปัจจุบัน หรือเดือนล่าสุดที่มีประวัติรายการ
  const currentMonth = new Date().toISOString().substring(0, 7);
  const initialMonth = transactions.some(tx => tx.date.startsWith(currentMonth))
    ? currentMonth
    : (transactions[0]?.date.substring(0, 7) || currentMonth);
  const [selectedMonth, setSelectedMonth] = useState<string>(initialMonth);

  // รายการเฉพาะเดือนที่เลือก
  const monthlyTransactions = selectedMonth === 'all'
    ? transactions
    : transactions.filter(tx => tx.date.startsWith(selectedMonth));

  const filteredTransactions = monthlyTransactions.filter((tx) => {
    const matchesType = filterType === 'all' || tx.type === filterType;
    const matchesCategory = selectedCategory === 'all' || tx.category === selectedCategory;
    const matchesSearch = (tx.note && tx.note.toLowerCase().includes(searchQuery.toLowerCase())) ||
                          tx.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          tx.amount.toString().includes(searchQuery);

    return matchesType && matchesCategory && matchesSearch;
  });

  // เมตริกคำนวณจากเดือนที่เลือก
  const totalIncome = monthlyTransactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = monthlyTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const totalSavings = monthlyTransactions.filter(t => t.type === 'saving').reduce((s, t) => s + t.amount, 0);

  // ยอดเงินคงเหลือจริงในกระเป๋าทั้งหมด (Overall Available Balance)
  const allTimeIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const allTimeExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const allTimeSaving = transactions.filter(t => t.type === 'saving').reduce((s, t) => s + t.amount, 0);
  const overallBalance = allTimeIncome - allTimeExpense - allTimeSaving;

  // หาเดือนทั้งหมดที่มีข้อมูล สำหรับ dropdown
  const availableMonths = Array.from(
    new Set(transactions.map(tx => tx.date.substring(0, 7)))
  ).sort().reverse();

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

  return (
    <div className="space-y-6 pb-20 md:pb-8 animate-in fade-in duration-200">
      
      {/* Sub Navigation Switcher */}
      <div className="flex bg-slate-200/80 dark:bg-slate-800/80 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700/80 gap-1 sm:gap-1.5 backdrop-blur-md w-full">
        <button
          onClick={() => setActiveSubTab('transactions')}
          className={`flex-1 min-w-0 flex items-center justify-center gap-1 sm:gap-2 py-2 sm:py-2.5 px-1.5 sm:px-3 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
            activeSubTab === 'transactions'
              ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Wallet className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="truncate">{t.transactionHistory}</span>
          <span className="px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-bold shrink-0 hidden sm:inline">
            {transactions.length}
          </span>
        </button>

        <button
          onClick={() => setActiveSubTab('budgets')}
          className={`flex-1 min-w-0 flex items-center justify-center gap-1 sm:gap-2 py-2 sm:py-2.5 px-1.5 sm:px-3 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
            activeSubTab === 'budgets'
              ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <PieChart className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="truncate">{t.categoryBudgets}</span>
          <span className="px-1.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold shrink-0 hidden sm:inline">
            {categoryBudgets.length}
          </span>
        </button>

        <button
          onClick={() => setActiveSubTab('subscriptions')}
          className={`flex-1 min-w-0 flex items-center justify-center gap-1 sm:gap-2 py-2 sm:py-2.5 px-1.5 sm:px-3 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
            activeSubTab === 'subscriptions'
              ? 'bg-white dark:bg-slate-900 text-purple-600 dark:text-purple-400 shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <RefreshCw className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="truncate">{t.recurringTitle}</span>
          <span className="px-1.5 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 text-[10px] font-bold shrink-0 hidden sm:inline">
            {recurringExpenses.length}
          </span>
        </button>
      </div>

      {/* View 1: Transactions History & Overall Metrics */}
      {activeSubTab === 'transactions' && (
        <div className="space-y-6">
          {/* Top Banner with Financial Metrics */}
          <div className="rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 text-white p-6 sm:p-8 shadow-xl shadow-blue-600/20">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <div>
                <span className="text-xs font-semibold text-blue-200 uppercase tracking-wider">
                  {t.navFinance}
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
                  ระบบติดตามการเงิน (Financial Tracker)
                </h1>
              </div>
              <button
                onClick={onOpenAddTransaction}
                className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white text-indigo-700 hover:bg-blue-50 font-extrabold text-sm shadow-md transition-all active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>{t.recordTransaction}</span>
              </button>
            </div>

            {/* 4 Financial Stat Cards Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15">
                <div className="flex items-center gap-2 text-blue-200 text-xs font-semibold mb-1">
                  <Wallet className="w-4 h-4" />
                  <span>{t.currentBalance}</span>
                </div>
                <p className="text-xl sm:text-2xl font-black">{formatCurrency(overallBalance, user?.currency)}</p>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15">
                <div className="flex items-center gap-2 text-emerald-300 text-xs font-semibold mb-1">
                  <TrendingUp className="w-4 h-4" />
                  <span>{t.monthlyIncome}</span>
                </div>
                <p className="text-xl sm:text-2xl font-black text-emerald-200">+{formatCurrency(totalIncome, user?.currency)}</p>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15">
                <div className="flex items-center gap-2 text-rose-300 text-xs font-semibold mb-1">
                  <TrendingDown className="w-4 h-4" />
                  <span>{t.monthlyExpense}</span>
                </div>
                <p className="text-xl sm:text-2xl font-black text-rose-200">-{formatCurrency(totalExpense, user?.currency)}</p>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15">
                <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold mb-1">
                  <PiggyBank className="w-4 h-4" />
                  <span>{t.totalSavings}</span>
                </div>
                <p className="text-xl sm:text-2xl font-black text-amber-200">{formatCurrency(totalSavings, user?.currency)}</p>
              </div>
            </div>
          </div>

          {/* Filter and Search Bar */}
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="ค้นหาตามโน้ต หรือหมวดหมู่..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
              />
            </div>

            {/* Month Filter Dropdown */}
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-3 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs font-semibold focus:ring-2 focus:ring-blue-500 outline-none shadow-sm shrink-0"
            >
              <option value="all">📅 ทุกเดือน</option>
              {availableMonths.map(month => (
                <option key={month} value={month}>
                  {new Date(month + '-01').toLocaleDateString('th-TH', { year: 'numeric', month: 'long' })}
                </option>
              ))}
            </select>

            {/* Type Filter Buttons */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200 dark:border-slate-700 shrink-0">
                {[
                  { id: 'all', label: t.all },
                  { id: 'income', label: t.typeIncome },
                  { id: 'expense', label: t.typeExpense },
                  { id: 'saving', label: t.typeSaving },
                ].map((st) => (
                  <button
                    key={st.id}
                    onClick={() => setFilterType(st.id)}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                      filterType === st.id
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Transaction List */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-100">
                {t.transactionHistory} ({filteredTransactions.length})
              </h3>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredTransactions.length === 0 ? (
                <div className="text-center py-16 px-4">
                  <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{t.noTransactions}</p>
                  <button
                    onClick={onOpenAddTransaction}
                    className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-500 text-white text-xs font-bold shadow-md shadow-blue-500/20"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.recordTransaction}</span>
                  </button>
                </div>
              ) : (
                filteredTransactions.map((tx) => {
                  const linkedWish = tx.wishItemId ? wishItems.find(w => w.id === tx.wishItemId) : null;

                  return (
                    <div
                      key={tx.id}
                      className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors group"
                    >
                      {/* Left: Icon & Info */}
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xl shrink-0">
                          {getCategoryIcon(tx.category)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-extrabold text-sm text-slate-800 dark:text-slate-100">
                              {tx.category}
                            </span>
                            {linkedWish && (
                              <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300 text-[10px] font-bold truncate max-w-[140px]">
                                🎯 {linkedWish.name}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {tx.note || (tx.type === 'income' ? 'รายรับ' : tx.type === 'expense' ? 'รายจ่าย' : 'เงินออม')}
                          </p>
                          <span className="text-[10px] text-slate-400 font-medium">
                            {tx.date}
                          </span>
                        </div>
                      </div>

                      {/* Right: Amount, Edit & Delete buttons */}
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="text-right">
                          <p className={`text-base sm:text-lg font-black ${
                            tx.type === 'income'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : tx.type === 'expense'
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-blue-600 dark:text-blue-400'
                          }`}>
                            {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : '💰'}
                            {formatCurrency(tx.amount, user?.currency)}
                          </p>
                          <span className="text-[10px] uppercase font-bold text-slate-400">
                            {tx.type}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setEditingTransaction(tx)}
                            className="opacity-0 group-hover:opacity-100 p-2 rounded-xl text-slate-300 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-all"
                            title="แก้ไขรายการนี้"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteTransaction(tx.id)}
                            className="opacity-0 group-hover:opacity-100 p-2 rounded-xl text-slate-300 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-all"
                            title="ลบรายการนี้"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* View 2: Category Budgets */}
      {activeSubTab === 'budgets' && (
        <CategoryBudgetsCard />
      )}

      {/* View 3: Recurring Expenses & Subscriptions */}
      {activeSubTab === 'subscriptions' && (
        <RecurringExpensesCard />
      )}

      {/* Edit Transaction Modal */}
      {editingTransaction && (
        <AddTransactionModal
          transaction={editingTransaction}
          onClose={() => setEditingTransaction(null)}
        />
      )}

    </div>
  );
};
