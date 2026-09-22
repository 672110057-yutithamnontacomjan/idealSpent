import React from 'react';
import { CheckCircle2, AlertTriangle, Info, BellRing, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface NotificationModalProps {
  onClose: () => void;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({ onClose }) => {
  const { notifications, markNotificationAsRead, clearNotifications } = useApp();

  return (
    <div 
      className="absolute right-0 mt-3 w-80 sm:w-96 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 py-3 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
    >
      <div className="px-4 pb-3 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BellRing className="w-4 h-4 text-emerald-500" />
          <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">
            การแจ้งเตือน ({notifications.length})
          </h3>
        </div>
        <div className="flex items-center gap-1">
          {notifications.length > 0 && (
            <button
              onClick={clearNotifications}
              title="ล้างการแจ้งเตือนทั้งหมด"
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-rose-500 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700/50">
        {notifications.length === 0 ? (
          <div className="p-8 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-700/60 flex items-center justify-center mx-auto text-slate-400 mb-2">
              <CheckCircle2 className="w-6 h-6 text-emerald-500" />
            </div>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">ไม่มีการแจ้งเตือนใหม่</p>
            <p className="text-xs text-slate-400 mt-0.5">คุณอัปเดตทุกอย่างเรียบร้อยแล้ว!</p>
          </div>
        ) : (
          notifications.map((notif) => {
            const getIcon = () => {
              switch (notif.type) {
                case 'success':
                  return <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />;
                case 'warning':
                  return <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />;
                default:
                  return <Info className="w-5 h-5 text-blue-500 shrink-0" />;
              }
            };

            return (
              <div
                key={notif.id}
                onClick={() => markNotificationAsRead(notif.id)}
                className={`p-3.5 transition-colors cursor-pointer flex gap-3 items-start ${
                  notif.read
                    ? 'bg-transparent opacity-75'
                    : 'bg-emerald-50/50 dark:bg-emerald-950/20'
                } hover:bg-slate-50 dark:hover:bg-slate-700/40`}
              >
                {getIcon()}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                      {notif.title}
                    </p>
                    <span className="text-[10px] text-slate-400 shrink-0">{notif.date}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {notif.message}
                  </p>
                </div>
                {!notif.read && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
