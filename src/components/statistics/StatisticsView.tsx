import React from 'react';
import { 
  BarChart3, 
  FileText, 
  FileSpreadsheet, 
  Award, 
  TrendingUp, 
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { exportToPDF, exportToExcel } from '../../utils/exportReports';
import { formatCurrency } from '../../utils/calculations';

export const StatisticsView: React.FC = () => {
  const { user, wishItems, transactions, t } = useApp();

  const completedGoals = wishItems.filter(i => (i.savedAmount >= i.price) || i.isCompleted);
  const totalCompletedValue = completedGoals.reduce((acc, i) => acc + i.price, 0);

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalSaved = wishItems.reduce((s, i) => s + i.savedAmount, 0);

  // Savings growth trajectory data — Monthly cumulative ตามจริง
  const savingsTrendData = React.useMemo(() => {
    // รวม saving transactions และ deposits จาก wishItems
    const savingEvents: { date: string; amount: number }[] = [];

    // จาก transactions ประเภท saving
    transactions
      .filter(t => t.type === 'saving')
      .forEach(t => savingEvents.push({ date: t.date, amount: t.amount }));

    // จาก deposits ใน wishItems (กันซ้ำ กรณีไม่มี transaction ตรง)
    wishItems.forEach(item => {
      (item.deposits || []).forEach(d => {
        const alreadyCounted = transactions.some(
          t => t.type === 'saving' && t.wishItemId === item.id && t.date === d.date && t.amount === d.amount
        );
        if (!alreadyCounted) {
          savingEvents.push({ date: d.date, amount: d.amount });
        }
      });
    });

    if (savingEvents.length === 0) return [];

    // จัดกลุ่มตามเดือน YYYY-MM
    const byMonth: Record<string, number> = {};
    savingEvents.forEach(ev => {
      const month = ev.date.substring(0, 7);
      byMonth[month] = (byMonth[month] || 0) + ev.amount;
    });

    // เรียงตามเดือน แล้วสะสม cumulative
    const months = Object.keys(byMonth).sort();
    let cumulative = 0;
    return months.map(month => {
      cumulative += byMonth[month];
      return {
        date: month,
        savings: cumulative,
        target: wishItems.reduce((s, i) => s + i.price, 0),
      };
    });
  }, [transactions, wishItems]);

  // Category spending data
  const categoryExpenses: Record<string, number> = {};
  transactions.filter(t => t.type === 'expense').forEach(t => {
    categoryExpenses[t.category] = (categoryExpenses[t.category] || 0) + t.amount;
  });

  const categoryBarData = Object.keys(categoryExpenses).map(cat => ({
    category: cat,
    amount: categoryExpenses[cat],
  })).sort((a, b) => b.amount - a.amount);

  const handleExportPDF = () => {
    if (!user) return;
    exportToPDF(user, wishItems, transactions);
  };

  const handleExportExcel = () => {
    if (!user) return;
    exportToExcel(user, wishItems, transactions);
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8 animate-in fade-in duration-200">
      
      {/* Top Banner & Export Actions */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">
              {t.navStats}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
              {t.statisticsAndReports}
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-lg">
              วิเคราะห์แนวโน้มการออม ความสำเร็จของเป้าหมาย และส่งออกรายงานสำหรับการทำบัญชี
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleExportPDF}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md shadow-rose-600/30 transition-all active:scale-95 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>{t.exportPDF}</span>
            </button>

            <button
              onClick={handleExportExcel}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/30 transition-all active:scale-95 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>{t.exportExcel}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-500 flex items-center justify-center shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold">{t.completedGoalsWall}</p>
            <p className="text-2xl font-black text-slate-800 dark:text-slate-100">
              {completedGoals.length} <span className="text-xs font-normal text-slate-400">รายการ ({formatCurrency(totalCompletedValue, user?.currency)})</span>
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-500 flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold">{t.monthlySavingsRate}</p>
            <p className="text-2xl font-black text-blue-600 dark:text-blue-400">
              {totalIncome > 0 ? Math.round((totalSaved / totalIncome) * 100) : 33}%
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-500 flex items-center justify-center shrink-0">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold">{t.highestExpenseCategory}</p>
            <p className="text-xl font-black text-slate-800 dark:text-slate-100 truncate">
              {categoryBarData[0]?.category || 'อาหาร & เครื่องดื่ม'}
            </p>
          </div>
        </div>

      </div>

      {/* Chart 1: Savings Growth Area Chart */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-500" />
            <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-100">
              {t.savingsGrowth}
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-medium">เปรียบเทียบเงินออมจริง vs เป้าหมาย</span>
        </div>

        {savingsTrendData.length === 0 ? (
          <div className="h-72 w-full flex flex-col items-center justify-center text-slate-400">
            <TrendingUp className="w-10 h-10 mb-2 opacity-20" />
            <p className="text-xs">ยังไม่มีข้อมูลการออม</p>
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={savingsTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorTarget" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip 
                  formatter={(value: any) => [formatCurrency(Number(value) || 0, user?.currency), '']} 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Area type="monotone" dataKey="savings" name="เงินออมสะสม" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorSavings)" />
                <Area type="monotone" dataKey="target" name="มูลค่าเป้าหมายรวม" stroke="#3b82f6" strokeWidth={2} strokeDasharray="4 4" fillOpacity={1} fill="url(#colorTarget)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Chart 2: Category Expense Ranking */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-100">
          อันดับรายจ่ายตามหมวดหมู่ (Expense Ranking)
        </h3>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryBarData} layout="vertical" margin={{ top: 5, right: 20, left: 30, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis dataKey="category" type="category" tick={{ fontSize: 11 }} width={80} />
              <Tooltip formatter={(v: any) => [formatCurrency(Number(v) || 0, user?.currency), 'ยอดจ่าย']} />
              <Bar dataKey="amount" fill="#6366f1" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Section: Completed Goals Hall of Fame */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-500" />
          <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-100">
            {t.completedGoalsWall}
          </h3>
        </div>

        {completedGoals.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6">ยังไม่มีเป้าหมายที่สำเร็จ สะสมเงินเข้าเป้าหมายเพื่อปลดล็อกเหรียญเกียรติยศ!</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {completedGoals.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-transparent border border-emerald-500/30 flex items-center gap-3.5"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-14 h-14 rounded-xl object-cover border border-emerald-400/40 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <span className="text-[9px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    สำเร็จแล้ว 🎉
                  </span>
                  <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 truncate">
                    {item.name}
                  </h4>
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-300 mt-0.5">
                    {formatCurrency(item.price, user?.currency)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
