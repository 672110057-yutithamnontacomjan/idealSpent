import React from 'react';
import { 
  X, 
  
  Calendar, 
  CheckCircle2, 
  TrendingUp, 
  Clock, 
  Wallet, 
  Edit, 
  Trash2, 
  
  Flame,
  Award
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { WishItem } from '../../types';
import { calculateRequiredSavings, calculateEstimatedDate, formatCurrency } from '../../utils/calculations';
import { MilestoneTimeline } from '../gamification/MilestoneTimeline';

interface GoalDetailModalProps {
  item: WishItem | null;
  onClose: () => void;
  onOpenDeposit: (item: WishItem) => void;
  onOpenEdit: (item: WishItem) => void;
}

export const GoalDetailModal: React.FC<GoalDetailModalProps> = ({
  item,
  onClose,
  onOpenDeposit,
  onOpenEdit,
}) => {
  const { user, deleteWishItem, t } = useApp();

  if (!item) return null;

  const stats = calculateRequiredSavings(item);
  const _estDate = calculateEstimatedDate(item, user?.monthlySavingsGoal || 15000);

  const handleDelete = () => {
    if (confirm(`คุณต้องการลบเป้าหมาย "${item.name}" ใช่หรือไม่?`)) {
      deleteWishItem(item.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div 
        className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cover Image & Quick Action Header */}
        <div className="relative h-56 sm:h-64 w-full bg-slate-800 overflow-hidden">
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover opacity-90 transition-transform duration-500 hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-black/30" />
          
          {/* Top Actions */}
          <div className="absolute top-4 inset-x-4 flex items-center justify-between z-10">
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md shadow-sm ${
              item.priority === 'high' ? 'bg-rose-500/80' : item.priority === 'medium' ? 'bg-amber-500/80' : 'bg-blue-500/80'
            }`}>
              {item.priority} Priority
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => { onClose(); onOpenEdit(item); }}
                className="w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center backdrop-blur-md transition-colors"
                title={t.edit}
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                onClick={handleDelete}
                className="w-9 h-9 rounded-full bg-rose-500/60 hover:bg-rose-600 text-white flex items-center justify-center backdrop-blur-md transition-colors"
                title={t.delete}
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center backdrop-blur-md transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Bottom Title Info */}
          <div className="absolute bottom-4 inset-x-6 z-10 text-white">
            <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1 block">
              {item.category}
            </span>
            <h2 className="text-2xl font-extrabold leading-tight drop-shadow-md">
              {item.name}
            </h2>
          </div>
        </div>

        {/* Content Details */}
        <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
          
          {/* Progress Card */}
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-5 border border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{t.savedAmount}</p>
                <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(item.savedAmount, user?.currency)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{t.itemPrice}</p>
                <p className="text-xl font-bold text-slate-800 dark:text-slate-200">
                  {formatCurrency(item.price, user?.currency)}
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5">
              <div className="w-full bg-slate-200 dark:bg-slate-700 h-3.5 rounded-full overflow-hidden p-0.5">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-blue-500 rounded-full transition-all duration-700"
                  style={{ width: `${stats.percentage}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 font-medium">
                <span>{stats.percentage}% {t.progress}</span>
                <span>{stats.isCompleted ? t.completed : `${t.remaining} ${formatCurrency(stats.remainingAmount, user?.currency)}`}</span>
              </div>
            </div>

            {/* Completed Banner if 100% */}
            {stats.isCompleted && (
              <div className="mt-2 p-3 bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 rounded-xl flex items-center gap-2 text-emerald-800 dark:text-emerald-200 text-xs font-bold">
                <Award className="w-5 h-5 text-emerald-600 shrink-0 animate-bounce" />
                <span>{t.congratulations}</span>
              </div>
            )}
          </div>

          {/* Gamification Milestone Timeline */}
          <MilestoneTimeline percentage={stats.percentage} />

          {/* Smart Financial Calculations Grid */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              <span>การคำนวณแผนการเงิน (System Calculations)</span>
            </h4>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1">
                  <Flame className="w-4 h-4 text-rose-500" />
                  <span>{t.requiredDaily}</span>
                </div>
                <p className="text-base font-extrabold text-slate-800 dark:text-slate-100">
                  {formatCurrency(stats.dailyRequired, user?.currency)} <span className="text-[10px] text-slate-400 font-normal">/ วัน</span>
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1">
                  <Calendar className="w-4 h-4 text-blue-500" />
                  <span>{t.requiredMonthly}</span>
                </div>
                <p className="text-base font-extrabold text-slate-800 dark:text-slate-100">
                  {formatCurrency(stats.monthlyRequired, user?.currency)} <span className="text-[10px] text-slate-400 font-normal">/ เดือน</span>
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1">
                  <Clock className="w-4 h-4 text-amber-500" />
                  <span>{t.daysRemaining}</span>
                </div>
                <p className="text-base font-extrabold text-slate-800 dark:text-slate-100">
                  {stats.daysRemaining} <span className="text-[10px] text-slate-400 font-normal">{t.days}</span>
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>{t.estimatedDate}</span>
                </div>
                <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100 truncate">
                  {item.targetDate}
                </p>
              </div>
            </div>
          </div>

          {/* Notes */}
          {item.notes && (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <h5 className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                {t.notes}
              </h5>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {item.notes}
              </p>
            </div>
          )}

          {/* Deposit History */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center justify-between">
              <span>ประวัติการเติมเงินเป้าหมาย ({item.deposits?.length || 0})</span>
            </h4>

            <div className="space-y-2">
              {!item.deposits || item.deposits.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 text-center">ยังไม่มีประวัติการเติมเงิน</p>
              ) : (
                item.deposits.map((dep) => (
                  <div
                    key={dep.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-800 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-800 dark:text-slate-200">
                        +{formatCurrency(dep.amount, user?.currency)}
                      </p>
                      <p className="text-[10px] text-slate-400">{dep.note || 'เงินออม'}</p>
                    </div>
                    <span className="text-[11px] text-slate-400">{dep.date}</span>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Footer Quick Deposit CTA */}
        <div className="p-5 bg-slate-50/80 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-800 flex gap-3">
          <button
            onClick={() => { onClose(); onOpenDeposit(item); }}
            className="w-full py-3.5 px-4 rounded-2xl font-bold text-sm bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg shadow-emerald-500/30 flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            <Wallet className="w-4 h-4" />
            <span>{t.depositToItem}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
