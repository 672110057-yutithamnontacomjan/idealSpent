import React from 'react';
import { Wifi, Battery, Signal } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface DeviceFrameProps {
  children: React.ReactNode;
}

export const DeviceFrame: React.FC<DeviceFrameProps> = ({ children }) => {
  const { deviceMode } = useApp();

  const isRealMobile = typeof window !== 'undefined' && (
    !!(window as any).ReactNativeWebView ||
    window.location.search.includes('app=true') ||
    window.innerWidth <= 640 ||
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
  );

  if (deviceMode === 'responsive' || isRealMobile) {
    return (
      <div className="w-full max-w-full min-h-screen overflow-x-hidden">
        {children}
      </div>
    );
  }

  // Mobile App Phone Mockup Frame
  return (
    <div className="min-h-screen py-6 px-4 bg-slate-200 dark:bg-slate-950 flex flex-col items-center justify-center transition-colors">
      <div className="w-full max-w-[420px] bg-white dark:bg-slate-900 rounded-[48px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)] border-[8px] border-slate-800 dark:border-slate-800 overflow-hidden relative flex flex-col h-[890px]">
        
        {/* Dynamic Island / Status Bar */}
        <div className="h-9 w-full bg-slate-900 text-white flex items-center justify-between px-6 pt-1 text-[11px] font-bold shrink-0 z-50 select-none">
          <span>9:41</span>
          {/* Dynamic Island Pill */}
          <div className="w-24 h-4 bg-black rounded-full" />
          <div className="flex items-center gap-1.5 text-slate-300">
            <Signal className="w-3 h-3" />
            <Wifi className="w-3 h-3" />
            <Battery className="w-3.5 h-3.5 text-emerald-400" />
          </div>
        </div>

        {/* Inner Screen Scrollable Content without visible scrollbar */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden relative [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {children}
        </div>

        {/* Home Indicator Bar */}
        <div className="h-5 w-full bg-transparent flex items-center justify-center absolute bottom-1 inset-x-0 z-50 pointer-events-none">
          <div className="w-32 h-1 bg-slate-400 dark:bg-slate-600 rounded-full" />
        </div>
      </div>
    </div>
  );
};
