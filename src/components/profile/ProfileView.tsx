import React, { useState } from 'react';
import { 
  Moon, 
  Sun, 
  Download, 
  Upload, 
  RotateCcw, 
  LogOut, 
  CheckCircle2, 
  ShieldCheck,
  Palette,
  Check
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { User, AccentTheme } from '../../types';
import { MyProgressSection } from '../gamification/MyProgressSection';

export const ProfileView: React.FC = () => {
  const { 
    user, 
    updateUser, 
    theme, 
    setTheme, 
    accentTheme,
    setAccentTheme,
    language, 
    setLanguage, 
    logout, 
    exportDataJSON, 
    importDataJSON, 
    resetToDefaultData, 
    t 
  } = useApp();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [monthlyIncome, setMonthlyIncome] = useState<number | ''>(user?.monthlyIncome || '');
  const [monthlySavingsGoal, setMonthlySavingsGoal] = useState<number | ''>(user?.monthlySavingsGoal || '');
  const [currency, setCurrency] = useState<User['currency']>(user?.currency || 'THB');
  const [notificationsEnabled, setNotificationsEnabled] = useState(user?.notificationsEnabled ?? true);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    updateUser({
      name: name.trim(),
      email: email.trim(),
      monthlyIncome: typeof monthlyIncome === 'number' ? monthlyIncome : parseFloat(monthlyIncome) || 0,
      monthlySavingsGoal: typeof monthlySavingsGoal === 'number' ? monthlySavingsGoal : parseFloat(monthlySavingsGoal) || 0,
      currency,
      notificationsEnabled,
      accentTheme,
    });

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result;
        if (typeof text === 'string') {
          const success = importDataJSON(text);
          if (success) {
            alert('นำเข้าข้อมูลสำเร็จแล้ว!');
          } else {
            alert('เกิดข้อผิดพลาดในการนำเข้าไฟล์ JSON');
          }
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20 md:pb-8 animate-in fade-in duration-200">
      
      {/* Profile Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center gap-6">
        <img
          src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'}
          alt={user?.name}
          className="w-24 h-24 rounded-3xl object-cover ring-4 ring-emerald-500/20 shadow-md"
        />
        <div className="text-center sm:text-left flex-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 text-xs font-bold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>WishPlan Verified Account</span>
          </div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100">
            {user?.name || 'ผู้ใช้งาน'}
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">{user?.email}</p>
        </div>
      </div>

      {/* Gamification: My Progress, Level Roadmap & Badges */}
      <MyProgressSection />

      {/* Profile & Financial Settings Form */}
      <form onSubmit={handleSaveProfile} className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <h2 className="text-base font-extrabold text-slate-800 dark:text-slate-100">
            {t.profileSettings}
          </h2>
          {saveSuccess && (
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>บันทึกข้อมูลเรียบร้อยแล้ว</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              {t.fullName}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              {t.email}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              รายได้ประจำเดือน (Monthly Income)
            </label>
            <input
              type="number"
              min="0"
              value={monthlyIncome}
              onChange={(e) => setMonthlyIncome(e.target.value === '' ? '' : parseFloat(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-emerald-500 outline-none font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              {t.monthlySavingsTarget}
            </label>
            <input
              type="number"
              min="0"
              value={monthlySavingsGoal}
              onChange={(e) => setMonthlySavingsGoal(e.target.value === '' ? '' : parseFloat(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-emerald-500 outline-none font-semibold"
            />
          </div>
        </div>

        {/* Currency & Preferences */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              {t.preferredCurrency}
            </label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as User['currency'])}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              <option value="THB">฿ THB (บาทไทย)</option>
              <option value="USD">$ USD (ดอลลาร์สหรัฐ)</option>
              <option value="EUR">€ EUR (ยูโร)</option>
              <option value="JPY">¥ JPY (เยนญี่ปุ่น)</option>
              <option value="GBP">£ GBP (ปอนด์อังกฤษ)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              {t.language}
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as 'th' | 'en')}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm font-semibold focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              <option value="th">🇹🇭 ภาษาไทย (TH)</option>
              <option value="en">🇺🇸 English (EN)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              โหมดธีมหน้าจอ
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1 border ${
                  theme === 'light' ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1 border ${
                  theme === 'dark' ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Dark</span>
              </button>
            </div>
          </div>

        </div>

        {/* Accent Color Palette Selector */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Palette className="w-3.5 h-3.5" />
              </div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                {t.accentColor}
              </label>
            </div>
            <span className="text-[11px] text-slate-400 font-medium">
              ปรับสีสันและอารมณ์ของทั้งแอป
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {[
              { id: 'emerald' as AccentTheme, name: t.themeEmerald, color: '#10b981', desc: 'มินิมอล สดชื่น พรีเมียม' },
              { id: 'teal' as AccentTheme, name: t.themeTeal, color: '#14b8a6', desc: 'ฟ้าอมเขียว ทะเลใส สบายตา' },
              { id: 'indigo' as AccentTheme, name: t.themeIndigo, color: '#6366f1', desc: 'ม่วงคราม หรูหรา สุขุม' },
              { id: 'rose' as AccentTheme, name: t.themeRose, color: '#f43f5e', desc: 'ชมพูกุหลาบ อบอุ่น มีสไตล์' },
              { id: 'amber' as AccentTheme, name: t.themeAmber, color: '#f59e0b', desc: 'ส้มทองอำพัน มั่งคั่ง สดใส' },
            ].map((opt) => {
              const isSelected = accentTheme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAccentTheme(opt.id)}
                  className={`relative p-3 rounded-2xl border text-left flex flex-col gap-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/40 shadow-sm ring-2 ring-emerald-500/20'
                      : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="w-5 h-5 rounded-full shadow-inner flex items-center justify-center text-white"
                      style={{ backgroundColor: opt.color }}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                    {isSelected && (
                      <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full bg-emerald-500 text-white">
                        ใช้งาน
                      </span>
                    )}
                  </div>
                  <div>
                    <p className={`text-xs font-bold leading-tight ${isSelected ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-800 dark:text-slate-200'}`}>
                      {opt.name}
                    </p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 font-medium leading-tight">
                      {opt.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Notifications Checkbox */}
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <input
            type="checkbox"
            id="notifToggle"
            checked={notificationsEnabled}
            onChange={(e) => setNotificationsEnabled(e.target.checked)}
            className="w-5 h-5 rounded-lg accent-emerald-500 cursor-pointer"
          />
          <label htmlFor="notifToggle" className="text-xs text-slate-700 dark:text-slate-300 font-medium cursor-pointer">
            เปิดการแจ้งเตือนเป้าหมายสำคัญ, อัปเดตเงินออมประจำวัน และคำแนะนำอัจฉริยะ
          </label>
        </div>

        <button
          type="submit"
          className="w-full py-3 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all active:scale-95"
        >
          {t.save}
        </button>
      </form>

      {/* Data Backup, Restore & Reset */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100">
          {t.dataBackup}
        </h3>
        <p className="text-xs text-slate-400">
          คุณสามารถสำรองข้อมูลทั้งหมดในแอป (Wishlist, Transactions, Settings) เป็นไฟล์ JSON หรือนำข้อมูลจากเครื่องอื่นมากู้คืนได้
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <button
            onClick={exportDataJSON}
            className="py-3 px-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-600 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>{t.exportData}</span>
          </button>

          <label className="py-3 px-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-blue-600 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer text-center">
            <Upload className="w-4 h-4" />
            <span>{t.importData}</span>
            <input type="file" accept=".json" onChange={handleImportFile} className="hidden" />
          </label>

          <button
            onClick={() => {
              if (confirm('คุณต้องการรีเซ็ตข้อมูลทั้งหมดกลับเป็นค่าเริ่มต้นตัวอย่างใช่หรือไม่?')) {
                resetToDefaultData();
              }
            }}
            className="py-3 px-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t.resetData}</span>
          </button>
        </div>
      </div>

      {/* Logout button */}
      <div className="text-center pt-2">
        <button
          onClick={logout}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-bold text-sm transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>{t.logout}</span>
        </button>
      </div>

    </div>
  );
};
