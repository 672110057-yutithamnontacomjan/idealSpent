import React, { useState } from 'react';
import { Lock, ShieldCheck, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface PinSetupModalProps {
  onComplete: () => void;
}

export const PinSetupModal: React.FC<PinSetupModalProps> = ({ onComplete }) => {
  const { user, t, updateUser } = useApp();
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [step, setStep] = useState<1 | 2>(1);
  const [error, setError] = useState('');

  const handlePinInput = (num: string) => {
    setError('');
    if (step === 1) {
      if (pin.length < 6) {
        const newPin = pin + num;
        setPin(newPin);
        if (newPin.length === 6) {
          setTimeout(() => setStep(2), 200);
        }
      }
    } else {
      if (confirmPin.length < 6) {
        const newConfirmPin = confirmPin + num;
        setConfirmPin(newConfirmPin);
        if (newConfirmPin.length === 6) {
          if (pin === newConfirmPin) {
            // Save PIN
            updateUser({ pin });
            if (user?.id) {
              localStorage.setItem(`wishplan_pin_${user.id}`, pin);
            }
            setTimeout(() => onComplete(), 300);
          } else {
            setError('PIN ไม่ตรงกัน กรุณาลองใหม่');
            setTimeout(() => {
              setConfirmPin('');
              setStep(1);
              setPin('');
            }, 1000);
          }
        }
      }
    }
  };

  const handleDelete = () => {
    setError('');
    if (step === 1) {
      setPin(prev => prev.slice(0, -1));
    } else {
      setConfirmPin(prev => prev.slice(0, -1));
    }
  };

  const currentPin = step === 1 ? pin : confirmPin;

  return (
    <div className="min-h-screen py-8 flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950">
      <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-8 text-center">
        
        <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center mx-auto mb-6 text-emerald-600 dark:text-emerald-400">
          {step === 1 ? <Lock className="w-8 h-8" /> : <ShieldCheck className="w-8 h-8" />}
        </div>
        
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
          {step === 1 ? 'ตั้งรหัส PIN (6 หลัก)' : 'ยืนยันรหัส PIN อีกครั้ง'}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">
          เพื่อความปลอดภัยในการเข้าใช้งานครั้งต่อไป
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
                i < currentPin.length 
                  ? 'bg-emerald-600 dark:bg-emerald-400 scale-110' 
                  : 'bg-slate-200 dark:bg-slate-700'
              }`}
            />
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4 max-w-[280px] mx-auto">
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

      </div>
    </div>
  );
};
