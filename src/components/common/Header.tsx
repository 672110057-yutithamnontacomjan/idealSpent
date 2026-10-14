import React, { useState } from 'react';
import { 
  Bell, 
  Moon, 
  Sun, 
  Globe, 
  Smartphone, 
  Monitor, 
  PlusCircle, 
  Sparkles,
  User as UserIcon,
  LogOut,
  Palette
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NotificationModal } from './NotificationModal';
import { AccentTheme } from '../../types';

interface HeaderProps {
  onOpenAddWish: () => void;
  onOpenAddTransaction: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenAddWish, onOpenAddTransaction }) => {
  const { 
    user, 
    notifications, 
    theme, 
    setTheme, 
    accentTheme,
    setAccentTheme,
    language, 
    setLanguage, 
    deviceMode, 
    setDeviceMode,
    setActiveTab,
    logout,
    t 
  } = useApp();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showQuickMenu, setShowQuickMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="sticky top-0 z-30 w-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-1 sm:gap-2">
        
        {/* Brand & Logo */}
        <div 
          onClick={() => setActiveTab('dashboard')} 
          className="flex items-center gap-1.5 sm:gap-2.5 cursor-pointer group shrink-0 min-w-0"
        >
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform shrink-0">
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 animate-pulse" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1 sm:gap-1.5">
              <span className="font-extrabold text-lg sm:text-xl tracking-tight bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-600 dark:from-emerald-400 dark:via-teal-400 dark:to-blue-400 bg-clip-text text-transparent truncate">
                WishPlan
              </span>
              <span className="text-[9px] sm:text-[10px] uppercase font-bold tracking-wider px-1 sm:px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 shrink-0">
                PRO
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block truncate">
              {t.appTagline}
            </p>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          
          {/* Quick Action Button */}
          <div className="relative">
            <button
              onClick={() => setShowQuickMenu(!showQuickMenu)}
              className="flex items-center justify-center p-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-medium text-xs sm:text-sm shadow-sm shadow-emerald-500/30 transition-all active:scale-95"
              title={t.quickAdd}
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline ml-1">{t.quickAdd}</span>
            </button>

            {showQuickMenu && (
              <div 
                className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 py-2 z-50 animate-in fade-in zoom-in-95 duration-150"
                onClick={() => setShowQuickMenu(false)}
              >
                <button
                  onClick={onOpenAddWish}
                  className="w-full px-4 py-2.5 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center gap-2"
                >
                  <span className="text-base">🎯</span>
                  <span>{t.addNewWish}</span>
                </button>
                <button
                  onClick={onOpenAddTransaction}
                  className="w-full px-4 py-2.5 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-2"
                >
                  <span className="text-base">💸</span>
                  <span>{t.recordTransaction}</span>
                </button>
                <button
                  onClick={() => setActiveTab('wishlist')}
                  className="w-full px-4 py-2.5 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-teal-950/50 hover:text-teal-600 dark:hover:text-teal-400 flex items-center gap-2 border-t border-slate-100 dark:border-slate-700/60"
                >
                  <span className="text-base">⚡</span>
                  <span>{t.smartSplit}</span>
                </button>
              </div>
            )}
          </div>

          {/* Device Frame Switcher */}
          <button
            onClick={() => setDeviceMode(deviceMode === 'mobile' ? 'responsive' : 'mobile')}
            title={deviceMode === 'mobile' ? 'สลับเป็นมุมมอง Responsive Web' : 'สลับเป็นกรอบมือถือ Mobile App'}
            className="p-1.5 sm:p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors hidden md:flex items-center gap-1 text-xs font-medium border border-slate-200 dark:border-slate-700"
          >
            {deviceMode === 'mobile' ? (
              <>
                <Monitor className="w-4 h-4 text-emerald-500" />
                <span>Web View</span>
              </>
            ) : (
              <>
                <Smartphone className="w-4 h-4 text-emerald-500" />
                <span>App View</span>
              </>
            )}
          </button>

          {/* Language Switcher */}
          <button
            onClick={() => setLanguage(language === 'th' ? 'en' : 'th')}
            title="Switch Language / สลับภาษา"
            className="p-1.5 sm:p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1 text-xs font-bold"
          >
            <Globe className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="hidden sm:inline">{language.toUpperCase()}</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            title="Toggle Dark/Light Mode"
            className="p-1.5 sm:p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-500" />}
          </button>

          {/* Quick Accent Theme Cycler */}
          <button
            onClick={() => {
              const themes: AccentTheme[] = ['emerald', 'teal', 'indigo', 'rose', 'amber'];
              const nextIndex = (themes.indexOf(accentTheme) + 1) % themes.length;
              setAccentTheme(themes[nextIndex]);
            }}
            title={`ธีมสีปัจจุบัน: ${accentTheme} (คลิกเพื่อสลับธีมสีด่วน)`}
            className="p-1.5 sm:p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all shrink-0 relative group"
          >
            <Palette className="w-4 h-4 text-emerald-500 group-hover:rotate-12 transition-transform" />
            <span 
              className="absolute bottom-1 right-1 w-2 h-2 rounded-full border border-white dark:border-slate-900 shadow-sm"
              style={{ backgroundColor: 'var(--primary)' }}
            />
          </button>

          {/* Notification Center */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-1.5 sm:p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative shrink-0"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-bounce">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <NotificationModal onClose={() => setShowNotifications(false)} />
            )}
          </div>

          {/* User Profile Avatar */}
          {user ? (
            <div className="relative shrink-0">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 p-0.5 sm:p-1 rounded-full hover:ring-2 hover:ring-emerald-500 transition-all shrink-0"
              >
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border border-emerald-400 shadow-sm shrink-0"
                />
              </button>

              {showUserMenu && (
                <div 
                  className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 py-2 z-50"
                  onClick={() => setShowUserMenu(false)}
                >
                  <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-700">
                    <p className="font-semibold text-sm text-slate-800 dark:text-slate-100 truncate">{user.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                  </div>
                  <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-700/60">
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Palette className="w-3 h-3 text-emerald-500" />
                      <span>{t.accentColor}</span>
                    </p>
                    <div className="flex items-center justify-between gap-1">
                      {[
                        { id: 'emerald' as AccentTheme, color: '#10b981', title: t.themeEmerald },
                        { id: 'teal' as AccentTheme, color: '#14b8a6', title: t.themeTeal },
                        { id: 'indigo' as AccentTheme, color: '#6366f1', title: t.themeIndigo },
                        { id: 'rose' as AccentTheme, color: '#f43f5e', title: t.themeRose },
                        { id: 'amber' as AccentTheme, color: '#f59e0b', title: t.themeAmber },
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setAccentTheme(item.id);
                          }}
                          title={item.title}
                          className={`w-6 h-6 rounded-full transition-all flex items-center justify-center cursor-pointer ${
                            accentTheme === item.id ? 'ring-2 ring-offset-2 ring-emerald-500 scale-110 shadow-sm' : 'hover:scale-105 opacity-80 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: item.color }}
                        >
                          {accentTheme === item.id && (
                            <span className="w-1.5 h-1.5 rounded-full bg-white" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveTab('profile')}
                    className="w-full px-4 py-2 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-2"
                  >
                    <UserIcon className="w-4 h-4 text-slate-400" />
                    <span>{t.profileSettings}</span>
                  </button>
                  <button
                    onClick={logout}
                    className="w-full px-4 py-2 text-left text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4 text-rose-500" />
                    <span>{t.logout}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => setActiveTab('profile')}
              className="px-3 py-1.5 rounded-xl border border-emerald-500 text-emerald-600 dark:text-emerald-400 text-sm font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-950/50"
            >
              {t.login}
            </button>
          )}

        </div>
      </div>
    </header>
  );
};
