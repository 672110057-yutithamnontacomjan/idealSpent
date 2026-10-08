import React, { useState } from 'react';
import { Lock, LogOut, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface PinUnlockModalProps {
  onUnlock: () => void;
}

export const PinUnlockModal: React.FC<PinUnlockModalProps> = ({ onUnlock }) => {
  const { user, logout } = useApp();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const savedPin = user?.pin || localStorage.getItem(`wishplan_pin_${user?.id}`);

  const handlePinInput = (num: string) => {
    setError('');
    if (pin.length < 6) {
      const newPin = pin + num;
      setPin(newPin);
      
      if (newPin.length === 6) {
        if (newPin === savedPin) {
          setTimeout(() => onUnlock(), 200);
        } else {
          setError('PIN ไม่ถูกต้อง');
          setTimeout(() => setPin(''), 500);
        }
      }
    }
  };

  const handleDelete = () => {
    setError('');
    setPin(prev => prev.slice(0, -1));
  };

  return (
    <div className="min-h-screen py-8 flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950">
      <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-8 text-center">
        
        <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center mx-auto mb-6 text-emerald-600 dark:text-emerald-400">
          <Lock className="w-8 h-8" />
        </div>
        
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
          ใส่รหัส PIN เพื่อเข้าใช้งาน
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">
          ยินดีต้อนรับกลับ, {user?.name?.split(' ')[0] || 'ผู้ใช้งาน'}
        </p>

        {error && (
          <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 rounded-xl text-sm flex items-center justify-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex justify-center gap-4 mb-10">
          {[...Array(6)].map((_, i) => (
            <div 
              key={i}
              className={`w-4 h-4 rounded-full transition-all ${
                i < pin.length 
                  ? 'bg-emerald-600 dark:bg-emerald-400 scale-110' 
                  : 'bg-slate-200 dark:bg-slate-700'
              }`}
            />
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4 max-w-[280px] mx-auto mb-8">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              onClick={() => handlePinInput(num.toString())}
              className="w-16 h-16 rounded-full bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-2xl font-semibold flex items-center justify-center transition-colors mx-auto active:scale-95"
            >
              {num}
            </button>
          ))}
          <div />
          <button
            onClick={() => handlePinInput('0')}
            className="w-16 h-16 rounded-full bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-2xl font-semibold flex items-center justify-center transition-colors mx-auto active:scale-95"
          >
            0
          </button>
          <button
            onClick={handleDelete}
            className="w-16 h-16 rounded-full text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 font-semibold flex items-center justify-center transition-colors mx-auto active:scale-95"
          >
            ลบ
          </button>
        </div>

        <button
          onClick={logout}
          className="text-sm font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors flex items-center justify-center gap-1.5 mx-auto"
        >
          <LogOut className="w-4 h-4" />
          ออกจากระบบ / เข้าสู่ระบบด้วยบัญชีอื่น
        </button>

      </div>
    </div>
  );
};
