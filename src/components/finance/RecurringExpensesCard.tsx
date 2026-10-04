import React, { useState } from 'react';
import { 
  RefreshCw, 
  Plus, 
  CheckCircle2, 
  Calendar, 
  Clock, 
  Trash2, 
  Edit3, 
  PauseCircle, 
  PlayCircle,
  CreditCard,
  DollarSign
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RecurringExpense, Category } from '../../types';
import { formatCurrency } from '../../utils/calculations';
import { AddEditRecurringModal } from './AddEditRecurringModal';

export const RecurringExpensesCard: React.FC = () => {
  const { 
    recurringExpenses, 
    updateRecurringExpense, 
    deleteRecurringExpense, 
    payRecurringExpense, 
    user, 
    t 
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<RecurringExpense | null>(null);

  const activeExpenses = recurringExpenses.filter(r => r.isActive);
  const totalMonthly = activeExpenses.reduce((sum, r) => sum + r.amount, 0);

  const getDaysUntilBilling = (billingDay: number) => {
    const today = new Date();
    const currentDay = today.getDate();
    if (billingDay >= currentDay) {
      return billingDay - currentDay;
    } else {
      const daysInCurrentMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
      return (daysInCurrentMonth - currentDay) + billingDay;
    }
  };

  const getCategoryIcon = (cat: Category) => {
    switch (cat) {
      case 'Entertainment': return '🎬';
      case 'Bills': return '💡';
      case 'Food': return '🍜';
      case 'Health': return '💊';
      case 'Shopping': return '🛍️';
      case 'Home': return '🏠';
      default: return '🔄';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Top Banner: Subscriptions Summary */}
      <div className="rounded-3xl bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-800 text-white p-6 sm:p-8 shadow-xl shadow-purple-600/20">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold text-purple-100">
              <RefreshCw className="w-4 h-4" />
              <span>{t.recurringTitle}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              รายจ่ายประจำ & ค่าบริการสมาชิก
            </h2>
            <p className="text-purple-100 text-xs sm:text-sm max-w-md">
              ติดตาม Fixed Cost และ Subscriptions รายเดือน พร้อมระบบแจ้งเตือนวันตัดรอบบิล
            </p>
          </div>

          {/* Quick Metrics Card */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/15 min-w-[240px] w-full md:w-auto">
            <span className="text-xs text-purple-200 uppercase tracking-wider font-semibold">
              {t.monthlySubscriptions}
            </span>
            <p className="text-2xl sm:text-3xl font-black mt-1">
              {formatCurrency(totalMonthly, user?.currency)}
              <span className="text-xs font-normal text-purple-200"> / เดือน</span>
            </p>
            <div className="mt-2 flex items-center justify-between text-xs text-purple-200 pt-2 border-t border-white/10">
              <span>ใช้งานอยู่: {activeExpenses.length} รายการ</span>
              <span>พักไว้: {recurringExpenses.length - activeExpenses.length} รายการ</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-extrabold text-slate-800 dark:text-slate-100">
            รายการบริการทั้งหมด ({recurringExpenses.length})
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            แตะปุ่ม "จ่ายแล้ว" เพื่อบันทึกเป็นรายจ่ายประจำวันในคลิกเดียว
          </p>
        </div>

        <button
          onClick={() => {
            setEditingItem(null);
            setIsModalOpen(true);
          }}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-md shadow-purple-600/25 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>{t.addSubscription}</span>
        </button>
      </div>

      {/* Grid of Subscriptions */}
      {recurringExpenses.length === 0 ? (
        <div className="text-center py-16 px-4 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
          <RefreshCw className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3 animate-spin duration-1000" />
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">ยังไม่มีรายการรายจ่ายประจำ</p>
          <p className="text-xs text-slate-400 mt-1">เพิ่ม Netflix, Spotify หรือค่าน้ำค่าไฟเพื่อติดตามยอดรายเดือน</p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="mt-4 px-4 py-2 rounded-2xl bg-purple-600 text-white text-xs font-bold shadow-md"
          >
            + เพิ่มรายการแรก
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recurringExpenses.map((expense) => {
            const daysLeft = getDaysUntilBilling(expense.billingDay);
            const isDueSoon = expense.isActive && daysLeft <= 3;

            return (
              <div
                key={expense.id}
                className={`p-5 rounded-3xl bg-white dark:bg-slate-900 border transition-all duration-200 shadow-sm relative group hover:shadow-md ${
                  !expense.isActive 
                    ? 'opacity-60 border-slate-200 dark:border-slate-800' 
                    : isDueSoon 
                    ? 'border-amber-300 dark:border-amber-900/60 bg-amber-50/20' 
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  
                  {/* Left: Icon & Info */}
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-2xl shrink-0">
                      {getCategoryIcon(expense.category)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-extrabold text-slate-900 dark:text-slate-100 text-base truncate">
                          {expense.name}
                        </h4>
                        {!expense.isActive && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-400 text-[10px] font-bold">
                            {t.statusPaused}
                          </span>
                        )}
                      </div>
                      
                      <p className="text-xs text-slate-400 mt-0.5">
                        {expense.category} • ตัดรอบทุกวันที่ {expense.billingDay} ของเดือน
                      </p>
                      
                      {expense.notes && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 italic mt-0.5 truncate">
                          "{expense.notes}"
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right: Amount */}
                  <div className="text-right shrink-0">
                    <p className="text-lg font-black text-slate-900 dark:text-slate-100">
                      {formatCurrency(expense.amount, user?.currency)}
                    </p>
                    <span className="text-[10px] uppercase font-bold text-slate-400">
                      / เดือน
                    </span>
                  </div>
                </div>

                {/* Footer Controls: Due Countdown & Action Buttons */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  
                  {/* Countdown Badge */}
                  <div className="flex items-center gap-1.5">
                    {expense.isActive ? (
                      <span className={`px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                        daysLeft === 0 
                          ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300' 
                          : isDueSoon 
                          ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300' 
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}>
                        <Clock className="w-3.5 h-3.5" />
                        <span>
                          {daysLeft === 0 ? 'ตัดรอบวันนี้!' : `อีก ${daysLeft} วัน`}
                        </span>
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400 font-medium">หยุดชั่วคราว</span>
                    )}

                    {expense.lastPaidDate && (
                      <span className="text-[10px] text-slate-400 hidden sm:inline">
                        (จ่ายล่าสุด: {expense.lastPaidDate})
                      </span>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-1.5">
                    {/* Toggle Active / Pause */}
                    <button
                      onClick={() => updateRecurringExpense(expense.id, { isActive: !expense.isActive })}
                      className="p-1.5 rounded-xl text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      title={expense.isActive ? 'พักรายการนี้ไว้' : 'เปิดใช้งานอีกครั้ง'}
                    >
                      {expense.isActive ? (
                        <PauseCircle className="w-4 h-4" />
                      ) : (
                        <PlayCircle className="w-4 h-4 text-emerald-500" />
                      )}
                    </button>

                    {/* Edit */}
                    <button
                      onClick={() => {
                        setEditingItem(expense);
                        setIsModalOpen(true);
                      }}
                      className="p-1.5 rounded-xl text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      title="แก้ไข"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => deleteRecurringExpense(expense.id)}
                      className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                      title="ลบ"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    {/* Pay Now Button */}
                    {expense.isActive && (
                      <button
                        onClick={() => payRecurringExpense(expense.id)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-all active:scale-95 ml-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{t.payNow}</span>
                      </button>
                    )}
                  </div>

                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <AddEditRecurringModal
          item={editingItem}
          onClose={() => {
            setIsModalOpen(false);
            setEditingItem(null);
          }}
        />
      )}

    </div>
  );
};
