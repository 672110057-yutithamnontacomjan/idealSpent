import React, { useState } from 'react';
import { 
  Bot, 
  Sparkles, 
  Send, 
  Flame, 
  TrendingDown, 
  Clock, 
  Sliders, 
  ArrowRight, 
  Calendar, 
  Zap, 
  Lightbulb,
  MessageSquareQuote,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { WishItem } from '../../types';
import { generateAISuggestions, calculateRequiredSavings, formatCurrency } from '../../utils/calculations';

export const AIAdvisorView: React.FC = () => {
  const { user, wishItems, transactions, aiChatMessages, sendAIChatMessage, clearAIChat, t } = useApp();
  
  const [chatInput, setChatInput] = useState('');
  const [dailyCut, setDailyCut] = useState<number>(60);
  const activeWishItems = wishItems.filter(i => (i.savedAmount < i.price) && !i.isCompleted);
  const [selectedGoalId, setSelectedGoalId] = useState<string>(activeWishItems[0]?.id || '');

  const suggestions = generateAISuggestions(wishItems, transactions, user || {
    id: '', name: '', email: '', avatar: '', monthlyIncome: 45000, monthlySavingsGoal: 15000,
    currency: 'THB', language: 'th', theme: 'light', notificationsEnabled: true, createdAt: ''
  });

  const selectedGoal = wishItems.find(i => i.id === selectedGoalId) || activeWishItems[0];
  const goalStats = selectedGoal ? calculateRequiredSavings(selectedGoal) : null;

  // Calculate What-If Simulator
  let simulatedDays = 0;
  let daysSaved = 0;
  let newEstimatedDate = '';

  if (selectedGoal && goalStats) {
    const remaining = goalStats.remainingAmount;
    const currentDays = Math.max(goalStats.daysRemaining, 1);
    const currentDailyRate = remaining / currentDays;
    const newDailyRate = currentDailyRate + dailyCut;
    simulatedDays = Math.max(Math.ceil(remaining / newDailyRate), 1);
    daysSaved = Math.max(currentDays - simulatedDays, 0);

    const est = new Date();
    est.setDate(est.getDate() + simulatedDays);
    newEstimatedDate = est.toISOString().split('T')[0];
  }

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendAIChatMessage(chatInput.trim());
    setChatInput('');
  };

  return (
    <div className="space-y-8 pb-20 md:pb-8 animate-in fade-in duration-200">
      
      {/* AI Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 via-indigo-600 to-purple-800 text-white p-6 sm:p-8 shadow-xl shadow-indigo-600/20">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-purple-200 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Intelligence Engine v2.0</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t.aiAdvisor}
            </h1>
            <p className="text-purple-100 text-xs sm:text-sm mt-1 max-w-lg">
              {t.aiSubtitle} คำนวณความน่าจะเป็น วิเคราะห์พฤติกรรม และช่วยให้คุณบรรลุเป้าหมายได้เร็วที่สุด
            </p>
          </div>

          <div className="w-16 h-16 rounded-3xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shrink-0 shadow-lg">
            <Bot className="w-9 h-9 animate-bounce" />
          </div>
        </div>
      </div>

      {/* Section 1: AI Smart Recommendations Grid */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb className="w-5 h-5 text-amber-500" />
          <h2 className="text-lg font-extrabold text-slate-800 dark:text-slate-100">
            {t.aiRecommendations}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {suggestions.map((sug) => (
            <div
              key={sug.id}
              className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:border-violet-500/50 transition-all group"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                    sug.type === 'saving_opportunity'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : sug.type === 'warning'
                      ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                      : sug.type === 'milestone'
                      ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
                      : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                  }`}>
                    {sug.type.replace('_', ' ')}
                  </span>
                  {sug.potentialDaysSaved && (
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5" />
                      <span>เร็วขึ้น {sug.potentialDaysSaved} วัน</span>
                    </span>
                  )}
                </div>

                <h3 className="font-extrabold text-sm sm:text-base text-slate-800 dark:text-slate-100 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                  {sug.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {sug.description}
                </p>
              </div>

              {sug.potentialAmountSaved && (
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400">ประหยัดเพิ่มได้</span>
                  <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                    +{formatCurrency(sug.potentialAmountSaved, user?.currency)}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Section 2: Interactive "What-If" Spending Cut Simulator */}
      <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-indigo-900/50 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black">{t.whatIfSimulator}</h2>
              <p className="text-xs text-indigo-200">ปรับลดค่าใช้จ่ายจุกจิกเพื่อดูว่าจะได้ของเร็วขึ้นกี่วัน</p>
            </div>
          </div>

          {/* Goal Selector */}
          {activeWishItems.length > 0 && (
            <select
              value={selectedGoalId}
              onChange={(e) => setSelectedGoalId(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-xs font-bold text-white focus:ring-2 focus:ring-indigo-400 outline-none"
            >
              {activeWishItems.map((item) => (
                <option key={item.id} value={item.id} className="text-slate-900">
                  {item.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {selectedGoal && goalStats ? (
          <div className="space-y-6">
            
            {/* Slider Controls */}
            <div className="space-y-3 bg-white/5 p-5 rounded-2xl border border-white/10">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-indigo-200">{t.dailyCutAmount}</span>
                <span className="text-lg font-black text-emerald-400">
                  ฿{dailyCut} <span className="text-xs font-normal text-indigo-200">/ วัน</span> (฿{(dailyCut * 30).toLocaleString()} / เดือน)
                </span>
              </div>

              <input
                type="range"
                min="10"
                max="300"
                step="10"
                value={dailyCut}
                onChange={(e) => setDailyCut(parseInt(e.target.value))}
                className="w-full accent-emerald-400 h-2 bg-slate-700 rounded-lg cursor-pointer"
              />

              <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
                <span>฿10 (ลูกอม/ขนม)</span>
                <span>฿60 (กาแฟ/ชานม)</span>
                <span>฿150 (บุฟเฟต์/มื้อพิเศษ)</span>
                <span>฿300 (ช้อปปิ้งออนไลน์)</span>
              </div>
            </div>

            {/* Results Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              <div className="bg-emerald-500/15 border border-emerald-500/30 rounded-2xl p-4 text-center">
                <div className="flex items-center justify-center gap-1 text-emerald-300 text-xs font-bold mb-1">
                  <Zap className="w-4 h-4" />
                  <span>{t.willSaveEarlier}</span>
                </div>
                <p className="text-3xl font-black text-emerald-400">
                  {daysSaved} <span className="text-sm font-semibold">{t.days}</span>
                </p>
                <p className="text-[10px] text-emerald-200 mt-1">ประหยัดเวลาได้เกือบ {Math.round(daysSaved / 30 * 10) / 10} เดือน</p>
              </div>

              <div className="bg-indigo-500/15 border border-indigo-500/30 rounded-2xl p-4 text-center">
                <div className="flex items-center justify-center gap-1 text-indigo-300 text-xs font-bold mb-1">
                  <Clock className="w-4 h-4" />
                  <span>เวลาที่เหลือใหม่</span>
                </div>
                <p className="text-3xl font-black text-indigo-200">
                  {simulatedDays} <span className="text-sm font-semibold">{t.days}</span>
                </p>
                <p className="text-[10px] text-indigo-200 mt-1">จากเดิม {goalStats.daysRemaining} วัน</p>
              </div>

              <div className="bg-purple-500/15 border border-purple-500/30 rounded-2xl p-4 text-center">
                <div className="flex items-center justify-center gap-1 text-purple-300 text-xs font-bold mb-1">
                  <Calendar className="w-4 h-4" />
                  <span>วันที่คาดว่าจะซื้อได้ใหม่</span>
                </div>
                <p className="text-lg font-black text-purple-200 mt-1">
                  {newEstimatedDate}
                </p>
                <p className="text-[10px] text-purple-200 mt-1">เป้าหมายเดิม: {selectedGoal.targetDate}</p>
              </div>

            </div>

          </div>
        ) : (
          <p className="text-xs text-indigo-300 text-center py-4">โปรดเพิ่มเป้าหมายใน Wishlist ก่อนเพื่อเริ่มการจำลอง</p>
        )}
      </div>

      {/* Section 3: AI Financial Coach Chatbot */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col h-[500px]">
        
        {/* Chat Header */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-violet-500 text-white flex items-center justify-center shadow-md shadow-violet-500/20">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">
                WishPlan AI Financial Coach
              </h3>
              <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Online พร้อมให้คำปรึกษา
              </span>
            </div>
          </div>

          <button
            onClick={clearAIChat}
            className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 transition-colors"
            title="รีเซ็ตการสนทนา"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4">
          {aiChatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'ai' && (
                <div className="w-8 h-8 rounded-xl bg-violet-500 text-white flex items-center justify-center shrink-0 text-xs font-bold">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div className={`max-w-[80%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-medium shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200/50 dark:border-slate-700/50'
              }`}>
                <p className="whitespace-pre-line">{msg.text}</p>
                
                {/* Clickable Quick Prompts */}
                {msg.suggestions && msg.suggestions.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700 flex flex-wrap gap-1.5">
                    {msg.suggestions.map((sug, idx) => (
                      <button
                        key={idx}
                        onClick={() => sendAIChatMessage(sug)}
                        className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-semibold border border-slate-200 dark:border-slate-600 hover:border-violet-500 hover:text-violet-600 transition-colors"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Chat Input */}
        <form onSubmit={handleSendChat} className="p-3 border-t border-slate-100 dark:border-slate-800 flex gap-2">
          <input
            type="text"
            placeholder={t.askPlaceholder}
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs sm:text-sm focus:ring-2 focus:ring-violet-500 outline-none"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-violet-600/30 flex items-center gap-1.5 transition-all active:scale-95"
          >
            <span>{t.send}</span>
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>

    </div>
  );
};
