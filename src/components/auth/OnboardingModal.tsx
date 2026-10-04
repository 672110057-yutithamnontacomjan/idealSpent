import React, { useState } from 'react';
import { Target, Wallet, ArrowRight, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const OnboardingModal: React.FC = () => {
  const { updateUser, user } = useApp();
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [monthlySavingsGoal, setMonthlySavingsGoal] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const income = Number(monthlyIncome);
    const savingsGoal = Number(monthlySavingsGoal);

    if (!income || income <= 0) {
      setError('กรุณาระบุรายได้ประจำเดือนให้ถูกต้อง');
      return;
    }
    if (!savingsGoal || savingsGoal <= 0) {
      setError('กรุณาระบุเป้าหมายการออมต่อเดือนให้ถูกต้อง');
      return;
    }
    if (savingsGoal > income) {
      setError('เป้าหมายการออมต่อเดือนไม่ควรมากกว่ารายได้');
      return;
    }

    setIsLoading(true);
    try {
      await updateUser({
        monthlyIncome: income,
        monthlySavingsGoal: savingsGoal,
      });
    } catch (err) {
      setError('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-white dark:bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 p-8 text-white text-center relative">
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center mx-auto mb-4 shadow-lg ring-1 ring-white/30">
            <Sparkles className="w-8 h-8 animate-pulse text-emerald-200" />
          </div>
          <h1 className="text-2xl font-black tracking-tight mb-2">ยินดีต้อนรับคุณ {user?.name?.split(' ')[0]}!</h1>
          <p className="text-sm text-emerald-100 font-medium">
            เริ่มต้นวางแผนการเงินของคุณง่ายๆ ด้วยการตั้งเป้าหมายแรก
          </p>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8">
          {error && (
            <div className="mb-6 p-3.5 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 rounded-2xl text-rose-600 dark:text-rose-300 text-sm flex items-center gap-2.5">
              <span className="font-medium">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Income Field */}
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                รายได้โดยประมาณต่อเดือน (บาท)
              </label>
              <div className="relative">
                <Wallet className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="number"
                  required
                  placeholder="เช่น 45000"
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-lg font-medium focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all"
                />
              </div>
            </div>

            {/* Savings Goal Field */}
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                เป้าหมายที่ต้องการออมต่อเดือน (บาท)
              </label>
              <div className="relative">
                <Target className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="number"
                  required
                  placeholder="เช่น 15000"
                  value={monthlySavingsGoal}
                  onChange={(e) => setMonthlySavingsGoal(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-lg font-medium focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all"
                />
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                คำแนะนำ: ตามหลัก 50/30/20 ควรแบ่งออมอย่างน้อย 20% ของรายได้ ({(Number(monthlyIncome || 0) * 0.2).toLocaleString()} บาท)
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer mt-4"
            >
              {isLoading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  เริ่มต้นใช้งานแอป <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
