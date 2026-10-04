import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Sparkles, 
  Clock, 
  CheckCircle2, 
  TrendingUp, 
  Flame, 
  Target,
  ArrowUpDown
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { WishItem, Priority, Category } from '../../types';
import { calculateRequiredSavings, formatCurrency } from '../../utils/calculations';
import { SmartSplitModal } from './SmartSplitModal';

interface WishlistViewProps {
  onOpenAdd: () => void;
  onSelectDetail: (item: WishItem) => void;
  onOpenDeposit: (item: WishItem) => void;
}

export const WishlistView: React.FC<WishlistViewProps> = ({
  onOpenAdd,
  onSelectDetail,
  onOpenDeposit,
}) => {
  const { wishItems, user, t } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [isSmartSplitOpen, setIsSmartSplitOpen] = useState(false);

  const filteredItems = wishItems.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (item.notes && item.notes.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesPriority = selectedPriority === 'all' || item.priority === selectedPriority;
    const isComp = item.savedAmount >= item.price || item.isCompleted;
    const matchesStatus = statusFilter === 'all' || (statusFilter === 'completed' ? isComp : !isComp);

    return matchesSearch && matchesCategory && matchesPriority && matchesStatus;
  });

  const totalWishPrice = wishItems.reduce((acc, i) => acc + i.price, 0);
  const totalSaved = wishItems.reduce((acc, i) => acc + i.savedAmount, 0);
  const overallPercentage = totalWishPrice > 0 ? Math.round((totalSaved / totalWishPrice) * 100) : 0;

  return (
    <div className="space-y-6 pb-20 md:pb-8 animate-in fade-in duration-200">
      
      {/* Top Banner / Summary */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 text-white p-6 sm:p-8 shadow-xl shadow-emerald-600/20">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-emerald-100 text-xs font-semibold mb-3">
              <Target className="w-4 h-4" />
              <span>{t.wishlistOverview}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t.myWishlist}
            </h1>
            <p className="text-emerald-100 text-xs sm:text-sm mt-1 max-w-md">
              ตั้งเป้าหมาย สิ่งของที่อยากได้ และให้ระบบคำนวณการออมให้อย่างแม่นยำ
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/15 min-w-[240px]">
            <div className="flex items-center justify-between text-xs text-emerald-100 mb-1">
              <span>ภาพรวมความสำเร็จ</span>
              <span className="font-bold text-white text-sm">{overallPercentage}%</span>
            </div>
            <div className="w-full bg-black/20 h-2.5 rounded-full overflow-hidden mb-3">
              <div
                className="h-full bg-gradient-to-r from-emerald-300 to-teal-200 rounded-full transition-all duration-700"
                style={{ width: `${overallPercentage}%` }}
              />
            </div>
            <div className="flex justify-between text-xs">
              <div>
                <p className="text-emerald-200 text-[10px] uppercase">ออมแล้วรวม</p>
                <p className="font-bold">{formatCurrency(totalSaved, user?.currency)}</p>
              </div>
              <div className="text-right">
                <p className="text-emerald-200 text-[10px] uppercase">เป้าหมายรวม</p>
                <p className="font-bold">{formatCurrency(totalWishPrice, user?.currency)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls: Search, Filters, Add Button */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="ค้นหาสิ่งของที่อยากได้..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-emerald-500 outline-none shadow-sm"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Status filter */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200 dark:border-slate-700">
            {(['all', 'active', 'completed'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold capitalize transition-all ${
                  statusFilter === st
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                {st === 'all' ? t.all : st === 'active' ? t.inProgress : t.completed}
              </button>
            ))}
          </div>

          {/* Smart Split Button */}
          <button
            onClick={() => setIsSmartSplitOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white text-xs sm:text-sm font-extrabold shadow-md shadow-emerald-500/25 transition-all active:scale-95"
            title="กระจายเงินออมก้อนเดียวเข้าทุกเป้าหมาย"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Smart Split</span>
          </button>

          {/* Add Goal Button */}
          <button
            onClick={onOpenAdd}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-bold shadow-md shadow-emerald-500/25 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>{t.addNewWish}</span>
          </button>
        </div>
      </div>

      {/* Grid of Wish Items */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-16 px-4 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
          <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center mx-auto text-emerald-500 mb-3">
            <Sparkles className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
            ไม่พบรายการสิ่งที่อยากได้
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            ลองปรับเปลี่ยนคำค้นหา หรือกดปุ่ม "เพิ่มสิ่งที่อยากได้" เพื่อเริ่มตั้งเป้าหมายแรกของคุณ
          </p>
          <button
            onClick={onOpenAdd}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-500/30"
          >
            <Plus className="w-4 h-4" />
            <span>{t.addNewWish}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((item) => {
            const stats = calculateRequiredSavings(item);
            return (
              <div
                key={item.id}
                className="group bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm hover:shadow-xl hover:border-emerald-500/40 transition-all duration-300 overflow-hidden flex flex-col"
              >
                {/* Image Cover */}
                <div 
                  onClick={() => onSelectDetail(item)}
                  className="relative h-44 w-full overflow-hidden cursor-pointer bg-slate-100 dark:bg-slate-800"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
                  
                  {/* Badges */}
                  <div className="absolute top-3 inset-x-3 flex justify-between items-center z-10">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-black/50 text-white backdrop-blur-md">
                      {item.category}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-white backdrop-blur-md ${
                      item.priority === 'high' ? 'bg-rose-500' : item.priority === 'medium' ? 'bg-amber-500' : 'bg-blue-500'
                    }`}>
                      {item.priority}
                    </span>
                  </div>

                  {/* Price overlay */}
                  <div className="absolute bottom-3 inset-x-3 text-white flex justify-between items-end z-10">
                    <div>
                      <p className="text-[10px] uppercase font-semibold text-emerald-300">เป้าหมาย</p>
                      <p className="text-lg font-black">{formatCurrency(item.price, user?.currency)}</p>
                    </div>
                    {stats.isCompleted ? (
                      <span className="px-2.5 py-1 rounded-xl bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1 shadow-md">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>สำเร็จ</span>
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-emerald-300 bg-black/40 px-2 py-0.5 rounded-lg backdrop-blur-sm">
                        {stats.percentage}%
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 
                      onClick={() => onSelectDetail(item)}
                      className="font-extrabold text-base text-slate-800 dark:text-slate-100 hover:text-emerald-500 cursor-pointer line-clamp-1 mb-1 transition-colors"
                    >
                      {item.name}
                    </h3>
                    {item.notes && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mb-3">
                        {item.notes}
                      </p>
                    )}

                    {/* Progress Bar */}
                    <div className="space-y-1.5 mt-2">
                      <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden p-0.5">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                          style={{ width: `${stats.percentage}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <span>ออมแล้ว {formatCurrency(item.savedAmount, user?.currency)}</span>
                        <span>ขาดอีก {formatCurrency(stats.remainingAmount, user?.currency)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Calculations Preview Mini Grid */}
                  {!stats.isCompleted && (
                    <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-2xl text-[11px] border border-slate-100 dark:border-slate-800/80">
                      <div>
                        <span className="text-slate-400 flex items-center gap-1">
                          <Flame className="w-3 h-3 text-rose-500" />
                          {t.requiredDaily}
                        </span>
                        <p className="font-extrabold text-slate-800 dark:text-slate-200 mt-0.5">
                          {formatCurrency(stats.dailyRequired, user?.currency)}
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-amber-500" />
                          {t.daysRemaining}
                        </span>
                        <p className="font-extrabold text-slate-800 dark:text-slate-200 mt-0.5">
                          {stats.daysRemaining} {t.days}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => onSelectDetail(item)}
                      className="flex-1 py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors"
                    >
                      {t.viewDetail}
                    </button>
                    {!stats.isCompleted && (
                      <button
                        onClick={() => onOpenDeposit(item)}
                        className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition-all active:scale-95 flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{t.deposit}</span>
                      </button>
                    )}
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Smart Split Modal */}
      {isSmartSplitOpen && (
        <SmartSplitModal onClose={() => setIsSmartSplitOpen(false)} />
      )}

    </div>
  );
};
