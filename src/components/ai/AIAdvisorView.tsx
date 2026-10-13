import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  Sparkles, 
  Send, 
  Clock, 
  Sliders, 
  Calendar, 
  Zap, 
  Lightbulb,
  RefreshCw,
  Key,
  ExternalLink,
  X,
  CheckCircle2,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { generateAISuggestions, calculateRequiredSavings, formatCurrency } from '../../utils/calculations';
import { generateGeminiDynamicTips } from '../../lib/geminiService';
import { AISuggestion } from '../../types';

export const AIAdvisorView: React.FC = () => {
  const { 
    user, 
    wishItems, 
    transactions, 
    categoryBudgets,
    recurringExpenses,
    aiChatMessages, 
    sendAIChatMessage, 
    clearAIChat, 
    isAILoading,
    geminiApiKey,
    setGeminiKey,
    isGeminiActive,
    t 
  } = useApp();
  
  const [chatInput, setChatInput] = useState('');
  const [dailyCut, setDailyCut] = useState<number>(60);
  const activeWishItems = wishItems.filter(i => (i.savedAmount < i.price) && !i.isCompleted);
  const [selectedGoalId, setSelectedGoalId] = useState<string>(activeWishItems[0]?.id || '');
  
  // API Key Settings Modal
  const [showKeyModal, setShowKeyModal] = useState<boolean>(false);
  const [inputKey, setInputKey] = useState<string>(geminiApiKey || '');
  const [keySavedNotice, setKeySavedNotice] = useState<boolean>(false);

  // Dynamic Gemini Tips
  const [dynamicTips, setDynamicTips] = useState<AISuggestion[] | null>(null);
  const [isRefreshingTips, setIsRefreshingTips] = useState<boolean>(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiChatMessages, isAILoading]);

  // Sync inputKey when geminiApiKey changes
  useEffect(() => {
    setInputKey(geminiApiKey || '');
  }, [geminiApiKey]);

  // Fallback rule-based suggestions
  const defaultSuggestions = generateAISuggestions(wishItems, transactions, user || {
    id: '', name: '', email: '', avatar: '', monthlyIncome: 45000, monthlySavingsGoal: 15000,
    currency: 'THB', language: 'th', theme: 'light', notificationsEnabled: true, createdAt: ''
  });

  const displaySuggestions = dynamicTips && dynamicTips.length > 0 ? dynamicTips : defaultSuggestions;

  const handleRefreshTips = async () => {
    if (!isGeminiActive) return;
    setIsRefreshingTips(true);
    try {
      const tips = await generateGeminiDynamicTips({
        user,
        wishItems,
        transactions,
        categoryBudgets,
        recurringExpenses,
      });
      if (tips && tips.length > 0) {
        setDynamicTips(tips);
      }
    } finally {
      setIsRefreshingTips(false);
    }
  };

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    setGeminiKey(inputKey);
    setKeySavedNotice(true);
    setTimeout(() => {
      setKeySavedNotice(false);
      setShowKeyModal(false);
    }, 1200);
  };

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
    if (!chatInput.trim() || isAILoading) return;
    sendAIChatMessage(chatInput.trim());
    setChatInput('');
  };

  return (
    <div className="space-y-8 pb-20 md:pb-8 animate-in fade-in duration-200">
      
      {/* AI Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 via-indigo-600 to-purple-800 text-white p-6 sm:p-8 shadow-xl shadow-indigo-600/20">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-purple-200 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Powered by Google Gemini 3.8 Flash</span>
              </div>
              <button
                onClick={() => setShowKeyModal(true)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  isGeminiActive
                    ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-400/30 hover:bg-emerald-400/30'
                    : 'bg-amber-400/20 text-amber-200 border border-amber-400/30 hover:bg-amber-400/30 animate-pulse'
                }`}
              >
                <Key className="w-3 h-3" />
                <span>{isGeminiActive ? 'Gemini API Connected' : 'ตั้งค่า API Key'}</span>
              </button>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t.aiAdvisor}
            </h1>
            <p className="text-purple-100 text-xs sm:text-sm mt-1 max-w-lg leading-relaxed">
              {t.aiSubtitle} วิเคราะห์พอร์ตการเงินจริงของคุณผ่านโมเดล Gemini อัจฉริยะ ให้คำแนะนำแม่นยำและตอบโจทย์เป้าหมาย
            </p>
          </div>

          <div className="w-16 h-16 rounded-3xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shrink-0 shadow-lg">
            <Bot className="w-9 h-9 animate-bounce" />
          </div>
        </div>
      </div>

      {/* Section 1: AI Smart Recommendations Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-extrabold text-slate-800 dark:text-slate-100">
              {t.aiRecommendations}
            </h2>
          </div>
          {isGeminiActive && (
            <button
              onClick={handleRefreshTips}
              disabled={isRefreshingTips}
              className="text-xs font-bold text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingTips ? 'animate-spin' : ''}`} />
              <span>{isRefreshingTips ? 'กำลังวิเคราะห์...' : 'รีเฟรชคำแนะนำสด'}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displaySuggestions.map((sug) => (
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

      {/* Section 2: What-If Simulator */}
      <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-extrabold">{t.whatIfSimulator}</h2>
          </div>

          {activeWishItems.length > 0 && (
            <select
              value={selectedGoalId}
              onChange={(e) => setSelectedGoalId(e.target.value)}
              className="bg-slate-800/80 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white outline-none font-semibold"
            >
              {activeWishItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {selectedGoal && goalStats ? (
          <div className="space-y-6">
            <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-semibold text-slate-300">
                  {t.dailyCutAmount}: <span className="font-bold text-emerald-400">฿{dailyCut} / วัน</span>
                </span>
                <span className="text-xs font-extrabold text-indigo-300">
                  (฿{(dailyCut * 30).toLocaleString()} / เดือน)
                </span>
              </div>
              <input
                type="range"
                min="10"
                max="500"
                step="10"
                value={dailyCut}
                onChange={(e) => setDailyCut(parseInt(e.target.value))}
                className="w-full accent-emerald-400 h-2 bg-slate-700 rounded-lg cursor-pointer"
              />

              <div className="flex justify-between text-[10px] text-slate-400 font-semibold mt-1">
                <span>฿10 (ขนม)</span>
                <span>฿60 (กาแฟ/ชานม)</span>
                <span>฿150 (มื้อพิเศษ)</span>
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
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col h-[560px]">
        
        {/* Chat Header */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-violet-600 text-white flex items-center justify-center shadow-md shadow-violet-500/20">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">
                  WishPlan AI Financial Coach
                </h3>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  isGeminiActive 
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' 
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                }`}>
                  {isGeminiActive ? 'Gemini 3.8 Flash' : 'Offline Mode'}
                </span>
              </div>
              <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                พร้อมวิเคราะห์ข้อมูลการเงินของคุณแบบเรียลไทม์
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowKeyModal(true)}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 hover:text-violet-600 dark:text-slate-400 transition-colors flex items-center gap-1 text-xs font-semibold cursor-pointer"
              title="ตั้งค่า Google AI Studio API Key"
            >
              <Key className="w-4 h-4" />
              <span className="hidden sm:inline">API Key</span>
            </button>
            <button
              onClick={clearAIChat}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
              title="รีเซ็ตการสนทนา"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4">
          {aiChatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'ai' && (
                <div className="w-8 h-8 rounded-xl bg-violet-600 text-white flex items-center justify-center shrink-0 text-xs font-bold">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-medium shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200/50 dark:border-slate-700/50'
              }`}>
                <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>
                
                {/* Clickable Quick Prompts */}
                {msg.suggestions && msg.suggestions.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700 flex flex-wrap gap-1.5">
                    {msg.suggestions.map((sug, idx) => (
                      <button
                        key={idx}
                        onClick={() => sendAIChatMessage(sug)}
                        disabled={isAILoading}
                        className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-semibold border border-slate-200 dark:border-slate-600 hover:border-violet-500 hover:text-violet-600 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* AI Thinking / Loading Bubble */}
          {isAILoading && (
            <div className="flex gap-3 justify-start animate-in fade-in duration-200">
              <div className="w-8 h-8 rounded-xl bg-violet-600 text-white flex items-center justify-center shrink-0 text-xs font-bold animate-pulse">
                <Bot className="w-4 h-4" />
              </div>
              <div className="max-w-[85%] rounded-2xl p-3.5 bg-slate-100 dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700/50 flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-violet-500 animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-2 h-2 rounded-full bg-violet-500 animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-2 h-2 rounded-full bg-violet-500 animate-bounce" />
                </div>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Gemini กำลังวิเคราะห์ข้อมูลการเงินของคุณ...
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input */}
        <form onSubmit={handleSendChat} className="p-3 border-t border-slate-100 dark:border-slate-800 flex gap-2">
          <input
            type="text"
            placeholder={isAILoading ? 'AI กำลังประมวลผลคำตอบ...' : t.askPlaceholder}
            value={chatInput}
            disabled={isAILoading}
            onChange={(e) => setChatInput(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs sm:text-sm focus:ring-2 focus:ring-violet-500 outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isAILoading || !chatInput.trim()}
            className="px-4 py-2.5 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-violet-600/30 flex items-center gap-1.5 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <span>{t.send}</span>
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>

      {/* ── Google AI Studio API Key Configuration Modal ── */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-2xl relative">
            <button
              onClick={() => setShowKeyModal(false)}
              className="absolute top-5 right-5 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-violet-500/20">
                <Key className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                  Google AI Studio API Key
                </h3>
                <p className="text-xs text-slate-400">
                  เชื่อมต่อ Gemini 2.5 Flash เพื่อความฉลาดสูงสุด
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveKey} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  API Key
                </label>
                <input
                  type="password"
                  placeholder="AIzaSy..."
                  value={inputKey}
                  onChange={(e) => setInputKey(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-violet-500 outline-none font-mono"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-violet-50 dark:bg-violet-950/40 border border-violet-100 dark:border-violet-900/50 text-xs text-violet-800 dark:text-violet-300 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold">
                  <ShieldCheck className="w-4 h-4 text-violet-600 shrink-0" />
                  <span>วิธีรับ API Key ฟรีจาก Google AI Studio:</span>
                </div>
                <p className="text-[11px] leading-relaxed text-violet-700 dark:text-violet-300/80">
                  1. เข้าสู่ระบบที่{' '}
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="underline font-bold inline-flex items-center gap-0.5 hover:text-violet-900"
                  >
                    Google AI Studio <ExternalLink className="w-3 h-3 inline" />
                  </a>
                  <br />
                  2. คลิกปุ่ม <b>"Create API key"</b>
                  <br />
                  3. คัดลอก Key มาวางในช่องด้านบน หรือระบุในไฟล์ <code>.env</code> (<code>GEMINI_API_KEY</code>)
                </p>
              </div>

              {keySavedNotice && (
                <div className="p-3 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>บันทึก API Key เรียบร้อยแล้ว! ระบบเปิดใช้ Gemini ทันที</span>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setInputKey('');
                    setGeminiKey('');
                  }}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  ล้าง Key
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs shadow-md shadow-violet-600/30 transition-all active:scale-95 cursor-pointer"
                >
                  บันทึกและใช้งาน
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
