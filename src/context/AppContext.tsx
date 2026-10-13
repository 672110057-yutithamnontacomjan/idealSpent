/* eslint-disable react/purity */
/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { 
  User, 
  WishItem, 
  Transaction, 
  AppNotification, 
  AIChatMessage, 
  Priority, 
  Category, 
  CategoryBudget, 
  RecurringExpense 
} from '../types';
import { translations } from '../utils/translations';
import { supabase, isSupabaseConfigured, configureSupabase } from '../lib/supabase';
import { supabaseService } from '../lib/supabaseService';

interface AppContextType {
  user: User | null;
  isAuthenticated: boolean;
  wishItems: WishItem[];
  transactions: Transaction[];
  notifications: AppNotification[];
  aiChatMessages: AIChatMessage[];
  deviceMode: 'mobile' | 'responsive';
  activeTab: string;
  language: 'th' | 'en';
  theme: 'light' | 'dark';
  t: typeof translations.th;
  
  isSupabaseConnected: boolean;

  // Level 1: Category Budgets & Recurring Subscriptions
  categoryBudgets: CategoryBudget[];
  recurringExpenses: RecurringExpense[];
  updateCategoryBudget: (category: Category, monthlyLimit: number) => void;
  addRecurringExpense: (expense: Omit<RecurringExpense, 'id'>) => void;
  updateRecurringExpense: (id: string, expense: Partial<RecurringExpense>) => void;
  deleteRecurringExpense: (id: string) => void;
  payRecurringExpense: (id: string) => void;
  smartDepositSplit: (amount: number, strategy: 'priority' | 'urgency' | 'equal', note?: string) => { distributedCount: number; completedCount: number };
  
  // Actions
  setDeviceMode: (mode: 'mobile' | 'responsive') => void;
  setActiveTab: (tab: string) => void;
  setLanguage: (lang: 'th' | 'en') => void;
  setTheme: (theme: 'light' | 'dark') => void;
  configureSupabaseConnection: (url: string, anonKey: string) => boolean;
  
  // Auth
  login: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  demoLogin: () => void;
  register: (name: string, email: string, password?: string, monthlyIncome?: number, monthlySavingsGoal?: number) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (email: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
  
  // Wishlist
  addWishItem: (item: Omit<WishItem, 'id' | 'userId' | 'createdAt' | 'savedAmount'> & { initialDeposit?: number }) => void;
  editWishItem: (id: string, item: Partial<WishItem>) => void;
  deleteWishItem: (id: string) => void;
  depositToWishItem: (id: string, amount: number, note?: string) => void;
  
  // Finance
  addTransaction: (tx: Omit<Transaction, 'id' | 'userId'>) => void;
  editTransaction: (id: string, tx: Partial<Omit<Transaction, 'id' | 'userId'>>) => void;
  deleteTransaction: (id: string) => void;
  
  // Notifications
  markNotificationAsRead: (id: string) => void;
  clearNotifications: () => void;
  addNotification: (notif: Omit<AppNotification, 'id' | 'date' | 'read'>) => void;
  
  // AI Chat
  sendAIChatMessage: (message: string) => void;
  clearAIChat: () => void;
  
  // Data Backup
  exportDataJSON: () => void;
  importDataJSON: (jsonStr: string) => boolean;
  resetToDefaultData: () => void;
}

const DEFAULT_USER: User = {
  id: 'user-01',
  name: 'สมชาย มุ่งมั่นออม',
  email: 'somchai.wish@example.com',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  monthlyIncome: 45000,
  monthlySavingsGoal: 15000,
  currency: 'THB',
  language: 'th',
  theme: 'light',
  notificationsEnabled: true,
  createdAt: '2026-01-01',
};

const DEFAULT_WISH_ITEMS: WishItem[] = [
  {
    id: 'wish-1',
    userId: 'user-01',
    name: 'iPhone 18 Pro (512GB)',
    category: 'Electronics',
    price: 45900,
    savedAmount: 32000,
    targetDate: '2026-11-30',
    priority: 'high',
    image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&auto=format&fit=crop&q=80',
    notes: 'สี Titanium Desert เพื่อใช้งานทำงานและถ่ายคอนเทนต์',
    createdAt: '2026-02-01',
    deposits: [
      { id: 'dep-1', amount: 12000, date: '2026-02-05', note: 'เงินออมต้นเดือน' },
      { id: 'dep-2', amount: 10000, date: '2026-03-05', note: 'โบนัสพิเศษ' },
      { id: 'dep-3', amount: 10000, date: '2026-04-05', note: 'เงินเก็บจากฟรีแลนซ์' },
    ],
  },
  {
    id: 'wish-2',
    userId: 'user-01',
    name: 'Custom Gaming PC (RTX 5080)',
    category: 'Electronics',
    price: 35000,
    savedAmount: 18000,
    targetDate: '2026-12-25',
    priority: 'medium',
    image: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600&auto=format&fit=crop&q=80',
    notes: 'สำหรับเล่นเกมและตัดต่อวิดีโอ 4K',
    createdAt: '2026-02-15',
    deposits: [
      { id: 'dep-4', amount: 10000, date: '2026-02-28', note: 'เงินออม' },
      { id: 'dep-5', amount: 8000, date: '2026-03-30', note: 'แบ่งจากเงินเดือน' },
    ],
  },
  {
    id: 'wish-3',
    userId: 'user-01',
    name: 'Sony Alpha A7 IV Camera',
    category: 'Electronics',
    price: 28000,
    savedAmount: 28000,
    targetDate: '2026-05-15',
    priority: 'medium',
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop&q=80',
    notes: 'กล้อง Full Frame สำหรับทริปถ่ายภาพ',
    createdAt: '2026-01-10',
    isCompleted: true,
    completedAt: '2026-05-10',
    deposits: [
      { id: 'dep-6', amount: 14000, date: '2026-03-15', note: 'งวดแรก' },
      { id: 'dep-7', amount: 14000, date: '2026-05-10', note: 'ครบเป้าหมาย 🎉' },
    ],
  },
  {
    id: 'wish-4',
    userId: 'user-01',
    name: 'ทริปเที่ยวญี่ปุ่น โตเกียว-ฟูจิ 7 วัน',
    category: 'Travel',
    price: 55000,
    savedAmount: 15000,
    targetDate: '2027-01-15',
    priority: 'low',
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600&auto=format&fit=crop&q=80',
    notes: 'ค่าตั๋วเครื่องบิน โรงแรม และบัตรท่องเที่ยว',
    createdAt: '2026-03-01',
    deposits: [
      { id: 'dep-8', amount: 15000, date: '2026-03-20', note: 'ค่ามัดจำตั๋ว' },
    ],
  },
  {
    id: 'wish-5',
    userId: 'user-01',
    name: 'iPad Pro 13" (M4) + Apple Pencil Pro',
    category: 'Electronics',
    price: 39900,
    savedAmount: 25000,
    targetDate: '2026-10-15',
    priority: 'high',
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&auto=format&fit=crop&q=80',
    notes: 'จอ Ultra Retina XDR สำหรับวาดภาพและเขียนงาน',
    createdAt: '2026-02-20',
    deposits: [
      { id: 'dep-9', amount: 15000, date: '2026-02-25', note: 'งวดแรก' },
      { id: 'dep-10', amount: 10000, date: '2026-03-25', note: 'แบ่งจากเงินเดือน' },
    ],
  },
  {
    id: 'wish-6',
    userId: 'user-01',
    name: 'เก้าอี้เพื่อสุขภาพ Herman Miller Aeron',
    category: 'Home',
    price: 32000,
    savedAmount: 32000,
    targetDate: '2026-04-30',
    priority: 'medium',
    image: 'https://images.unsplash.com/photo-1580481077197-734ed1c40a55?w=600&auto=format&fit=crop&q=80',
    notes: 'เก้าอี้ Ergonomic เพื่อสุขภาพหลังสำหรับนั่งทำงานนานๆ',
    createdAt: '2026-01-05',
    isCompleted: true,
    completedAt: '2026-04-28',
    deposits: [
      { id: 'dep-11', amount: 16000, date: '2026-02-15', note: 'งวดแรก' },
      { id: 'dep-12', amount: 16000, date: '2026-04-28', note: 'ครบเป้าหมาย 🎉' },
    ],
  },
  {
    id: 'wish-7',
    userId: 'user-01',
    name: 'จักรยานยนต์ไฟฟ้า Smart EV Scooter',
    category: 'Vehicle',
    price: 48000,
    savedAmount: 12000,
    targetDate: '2027-03-31',
    priority: 'low',
    image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=600&auto=format&fit=crop&q=80',
    notes: 'สำหรับเดินทางไปทำงานประหยัดค่าน้ำมันและเป็นมิตรกับสิ่งแวดล้อม',
    createdAt: '2026-03-10',
    deposits: [
      { id: 'dep-13', amount: 12000, date: '2026-03-15', note: 'เงินดาวน์เริ่มต้น' },
    ],
  },
];

const DEFAULT_TRANSACTIONS: Transaction[] = [
  { id: 'tx-1', userId: 'user-01', amount: 45000, type: 'income', category: 'Salary', date: '2026-09-01', note: 'เงินเดือนประจำเดือนกันยายน' },
  { id: 'tx-2', userId: 'user-01', amount: 12500, type: 'income', category: 'Investment', date: '2026-09-05', note: 'งานฟรีแลนซ์ออกแบบ UX/UI Design' },
  { id: 'tx-3', userId: 'user-01', amount: 3500, type: 'income', category: 'Investment', date: '2026-09-08', note: 'เงินปันผลหุ้นและกองทุนรวม' },
  { id: 'tx-4', userId: 'user-01', amount: 5500, type: 'expense', category: 'Food', date: '2026-09-03', note: 'จ่ายตลาดสดและของสดเข้าตู้เย็น' },
  { id: 'tx-5', userId: 'user-01', amount: 1200, type: 'expense', category: 'Food', date: '2026-09-06', note: 'ทานอาหารมื้อพิเศษกับครอบครัว' },
  { id: 'tx-6', userId: 'user-01', amount: 3200, type: 'expense', category: 'Bills', date: '2026-09-04', note: 'ค่าน้ำ ค่าไฟ อินเทอร์เน็ตบ้าน' },
  { id: 'tx-7', userId: 'user-01', amount: 2400, type: 'expense', category: 'Travel', date: '2026-09-07', note: 'ค่าน้ำมันรถยนต์และบัตร BTS' },
  { id: 'tx-8', userId: 'user-01', amount: 4800, type: 'expense', category: 'Shopping', date: '2026-09-10', note: 'เสื้อผ้าทำงานและอุปกรณ์เครื่องแต่งกาย' },
  { id: 'tx-9', userId: 'user-01', amount: 1500, type: 'expense', category: 'Entertainment', date: '2026-09-12', note: 'บัตรชมภาพยนตร์และสมาชิกสตรีมมิ่ง' },
  { id: 'tx-10', userId: 'user-01', amount: 800, type: 'expense', category: 'Health', date: '2026-09-14', note: 'วิตามินและอาหารเสริมบำรุงสุขภาพ' },
  { id: 'tx-11', userId: 'user-01', amount: 5000, type: 'saving', category: 'Electronics', date: '2026-09-15', note: 'ออมเงินเข้า iPhone 18 Pro', wishItemId: 'wish-1' },
  { id: 'tx-12', userId: 'user-01', amount: 3000, type: 'saving', category: 'Electronics', date: '2026-09-16', note: 'ออมเงินเข้า iPad Pro M4', wishItemId: 'wish-5' },
];

const DEFAULT_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    userId: 'user-01',
    title: '🎉 บรรลุเป้าหมาย Sony Alpha A7 IV!',
    message: 'ยินดีด้วย! คุณเก็บเงินครบ 100% ฿28,000 สำหรับกล้อง Sony Alpha A7 IV แล้ว',
    type: 'success',
    date: '2026-09-10',
    read: false,
  },
  {
    id: 'notif-2',
    userId: 'user-01',
    title: '⚡ iPhone 18 Pro ใกล้ถึงเป้าหมายแล้ว',
    message: 'ความคืบหน้าถึง 70% แล้ว เหลืออีกเพียง ฿13,900 จะบรรลุเป้าหมาย',
    type: 'info',
    date: '2026-09-15',
    read: false,
  },
  {
    id: 'notif-3',
    userId: 'user-01',
    title: '💡 AI แนะนำประจำสัปดาห์',
    message: 'ลดรายจ่ายหมวดอาหารวันละ ฿50 จะช่วยให้ซื้อ iPhone ได้เร็วขึ้น 22 วัน',
    type: 'reminder',
    date: '2026-09-18',
    read: true,
  },
];

const loadUserNotifications = (targetUserId?: string | null): AppNotification[] => {
  if (!targetUserId) return [];
  const userKey = `wishplan_notifications_${targetUserId}`;
  const saved = localStorage.getItem(userKey);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.filter((n: AppNotification) => !n.userId || n.userId === targetUserId);
      }
    } catch {
      // ignore parsing error
    }
  }
  // For demo account 'user-01', fallback to DEFAULT_NOTIFICATIONS
  if (targetUserId === 'user-01') {
    return DEFAULT_NOTIFICATIONS;
  }
  return [];
};


const DEFAULT_AI_CHAT: AIChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'ai',
    text: 'สวัสดีครับ! ผมคือ WishPlan AI ผู้ช่วยวางแผนการเงินอัจฉริยะของคุณ วันนี้ต้องการให้ผมช่วยวิเคราะห์เป้าหมายไหนเป็นพิเศษไหมครับ? หรืออยากให้ช่วยคำนวณงบประมาณรายรับ-รายจ่าย?',
    timestamp: '2026-09-20T10:00:00Z',
    suggestions: [
      'ช่วยวิเคราะห์เป้าหมาย iPhone 18 Pro',
      'แนะนำวิธีลดรายจ่ายหมวดอาหาร',
      'ช่วยตั้งงบประมาณ 50/30/20',
      'เปรียบเทียบ Gaming PC กับ ทริปญี่ปุ่น',
    ],
  },
];

const DEFAULT_CATEGORY_BUDGETS: CategoryBudget[] = [
  { category: 'Food', monthlyLimit: 8000 },
  { category: 'Shopping', monthlyLimit: 4000 },
  { category: 'Bills', monthlyLimit: 4000 },
  { category: 'Travel', monthlyLimit: 3000 },
  { category: 'Entertainment', monthlyLimit: 2500 },
  { category: 'Health', monthlyLimit: 2000 },
  { category: 'Other', monthlyLimit: 3000 },
];

const DEFAULT_RECURRING_EXPENSES: RecurringExpense[] = [
  {
    id: 'rec-1',
    name: 'Netflix Premium (Family 4K)',
    amount: 419,
    category: 'Entertainment',
    billingCycle: 'monthly',
    billingDay: 25,
    isActive: true,
    notes: 'แชร์กับครอบครัว 4 คน',
  },
  {
    id: 'rec-2',
    name: 'Spotify Premium Duo',
    amount: 179,
    category: 'Entertainment',
    billingCycle: 'monthly',
    billingDay: 18,
    isActive: true,
    notes: 'สำหรับฟังเพลงตอนทำงาน',
  },
  {
    id: 'rec-3',
    name: 'อินเทอร์เน็ตไฟเบอร์ 1000/500 Mbps',
    amount: 599,
    category: 'Bills',
    billingCycle: 'monthly',
    billingDay: 5,
    isActive: true,
    notes: 'เน็ตบ้านสำหรับ WFH',
  },
  {
    id: 'rec-4',
    name: 'สมาชิกฟิตเนส Fitness Center',
    amount: 1450,
    category: 'Health',
    billingCycle: 'monthly',
    billingDay: 1,
    isActive: true,
    notes: 'ออกกำลังกายเพื่อสุขภาพ',
  },
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load initial state from LocalStorage or defaults
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('wishplan_user');
    if (!saved) return null;
    try {
      const parsed = JSON.parse(saved);
      // If the saved user is the placeholder/mock user, clear it so user lands on login
      if (parsed?.id === 'user-01' && parsed?.email === 'somchai.wish@example.com') {
        localStorage.removeItem('wishplan_user');
        localStorage.removeItem('wishplan_wish_items');
        localStorage.removeItem('wishplan_transactions');
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  });

  const [wishItems, setWishItems] = useState<WishItem[]>(() => {
    const savedUser = localStorage.getItem('wishplan_user');
    if (!savedUser) return [];
    const saved = localStorage.getItem('wishplan_wish_items');
    return saved ? JSON.parse(saved) : [];
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const savedUser = localStorage.getItem('wishplan_user');
    if (!savedUser) return [];
    const saved = localStorage.getItem('wishplan_transactions');
    return saved ? JSON.parse(saved) : [];
  });

  const [categoryBudgets, setCategoryBudgets] = useState<CategoryBudget[]>(() => {
    const saved = localStorage.getItem('wishplan_category_budgets');
    return saved ? JSON.parse(saved) : DEFAULT_CATEGORY_BUDGETS;
  });

  const [recurringExpenses, setRecurringExpenses] = useState<RecurringExpense[]>(() => {
    const saved = localStorage.getItem('wishplan_recurring_expenses');
    return saved ? JSON.parse(saved) : DEFAULT_RECURRING_EXPENSES;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const savedUser = localStorage.getItem('wishplan_user');
    if (!savedUser) return [];
    try {
      const parsed = JSON.parse(savedUser);
      return loadUserNotifications(parsed?.id);
    } catch {
      return [];
    }
  });

  const [aiChatMessages, setAiChatMessages] = useState<AIChatMessage[]>(() => {
    const saved = localStorage.getItem('wishplan_aichat');
    return saved ? JSON.parse(saved) : DEFAULT_AI_CHAT;
  });

  const [deviceMode, setDeviceMode] = useState<'mobile' | 'responsive'>(() => {
    const saved = localStorage.getItem('wishplan_device_mode');
    return (saved as 'mobile' | 'responsive') || 'responsive';
  });

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [language, setLanguageState] = useState<'th' | 'en'>(user?.language || 'th');
  const [theme, setThemeState] = useState<'light' | 'dark'>(user?.theme || 'light');

  // Sync to LocalStorage
  useEffect(() => {
    if (user) localStorage.setItem('wishplan_user', JSON.stringify(user));
    else localStorage.removeItem('wishplan_user');
  }, [user]);

  useEffect(() => {
    localStorage.setItem('wishplan_wish_items', JSON.stringify(wishItems));
  }, [wishItems]);

  useEffect(() => {
    localStorage.setItem('wishplan_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('wishplan_category_budgets', JSON.stringify(categoryBudgets));
  }, [categoryBudgets]);

  useEffect(() => {
    localStorage.setItem('wishplan_recurring_expenses', JSON.stringify(recurringExpenses));
  }, [recurringExpenses]);

  useEffect(() => {
    if (user?.id) {
      localStorage.setItem(`wishplan_notifications_${user.id}`, JSON.stringify(notifications));
    }
  }, [notifications, user?.id]);

  useEffect(() => {
    localStorage.setItem('wishplan_aichat', JSON.stringify(aiChatMessages));
  }, [aiChatMessages]);

  useEffect(() => {
    localStorage.setItem('wishplan_device_mode', deviceMode);
  }, [deviceMode]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Supabase Auth and Data Sync
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        supabaseService.getProfile(session.user.id).then((prof) => {
          if (prof) {
            setUser(prof);
          } else {
            // Profile was deleted from Supabase DB
            setUser(null);
            localStorage.removeItem('wishplan_user');
          }
        });
        supabaseService.getWishItems(session.user.id).then((items) => {
          if (items.length > 0) setWishItems(items);
        });
        supabaseService.getTransactions(session.user.id).then((txs) => {
          if (txs.length > 0) setTransactions(txs);
        });
        setNotifications(loadUserNotifications(session.user.id));
      } else {
        // No active session in Supabase
        const saved = localStorage.getItem('wishplan_user');
        if (saved && JSON.parse(saved).id !== 'user-01') {
          setUser(null);
          setNotifications([]);
          localStorage.removeItem('wishplan_user');
        }
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const prof = await supabaseService.getProfile(session.user.id);
        if (prof) {
          setUser(prof);
        } else {
          setUser(null);
          localStorage.removeItem('wishplan_user');
        }
        const items = await supabaseService.getWishItems(session.user.id);
        if (items.length > 0) setWishItems(items);
        const txs = await supabaseService.getTransactions(session.user.id);
        if (txs.length > 0) setTransactions(txs);
        setNotifications(loadUserNotifications(session.user.id));
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setWishItems([]);
        setTransactions([]);
        setNotifications([]);
        localStorage.removeItem('wishplan_user');
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const setLanguage = (lang: 'th' | 'en') => {
    setLanguageState(lang);
    if (user) {
      setUser({ ...user, language: lang });
    }
  };

  const setTheme = (newTheme: 'light' | 'dark') => {
    setThemeState(newTheme);
    if (user) {
      setUser({ ...user, theme: newTheme });
    }
  };

  const configureSupabaseConnection = (url: string, anonKey: string) => {
    return configureSupabase(url, anonKey);
  };

  const login = async (email: string, password?: string): Promise<{ success: boolean; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password?.trim() || '';

    if (!cleanEmail) {
      return { success: false, error: 'กรุณากรอกอีเมล' };
    }
    if (!cleanPassword) {
      return { success: false, error: 'กรุณากรอกรหัสผ่าน' };
    }

    // 1. Primary: Sign in directly via Supabase Auth
    if (isSupabaseConfigured && cleanPassword) {
      try {
        const res: any = await supabaseService.signIn(cleanEmail, cleanPassword);
        if (res.error) {
          let msg = res.error.message || '';
          if (msg.includes('Invalid login credentials')) {
            msg = 'อีเมลหรือรหัสผ่านไม่ถูกต้อง';
          } else if (msg.includes('Email not confirmed')) {
            msg = 'กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ';
          }
          return { success: false, error: msg };
        }

        if (res.data?.user) {
          const prof = await supabaseService.getProfile(res.data.user.id);
          const loggedUser: User = prof || {
            ...DEFAULT_USER,
            id: res.data.user.id,
            email: res.data.user.email || cleanEmail,
            name: res.data.user.user_metadata?.name || cleanEmail.split('@')[0],
          };

          setUser(loggedUser);
          localStorage.setItem('wishplan_user', JSON.stringify(loggedUser));

          // Fetch user's wish items and transactions from Supabase
          const items = await supabaseService.getWishItems(res.data.user.id);
          setWishItems(items);
          const txs = await supabaseService.getTransactions(res.data.user.id);
          setTransactions(txs);

          // Load notifications strictly for this user
          setNotifications(loadUserNotifications(res.data.user.id));

          return { success: true };
        }
      } catch (err: any) {
        return { success: false, error: err.message || 'ไม่สามารถเชื่อมต่อกับ Supabase ได้' };
      }
    }

    // 2. Fallback for demo users
    if (cleanEmail === 'somchai.wish@example.com' || cleanEmail.includes('demo') || cleanEmail.includes('wishplan.app')) {
      const loggedUser: User = {
        ...DEFAULT_USER,
        email: cleanEmail,
        name: cleanEmail.split('@')[0] || 'User',
      };
      setUser(loggedUser);
      localStorage.setItem('wishplan_user', JSON.stringify(loggedUser));
      setNotifications(loadUserNotifications(loggedUser.id));
      return { success: true };
    }

    return { success: false, error: 'ไม่พบบัญชีผู้ใช้นี้ หรือรหัสผ่านไม่ถูกต้อง กรุณาสมัครสมาชิกก่อนเข้าใช้งาน' };
  };

  const demoLogin = () => {
    setUser(DEFAULT_USER);
    setWishItems(DEFAULT_WISH_ITEMS);
    setTransactions(DEFAULT_TRANSACTIONS);
    setNotifications(DEFAULT_NOTIFICATIONS);
    setAiChatMessages(DEFAULT_AI_CHAT);
    localStorage.setItem('wishplan_user', JSON.stringify(DEFAULT_USER));
    localStorage.setItem('wishplan_wish_items', JSON.stringify(DEFAULT_WISH_ITEMS));
    localStorage.setItem('wishplan_transactions', JSON.stringify(DEFAULT_TRANSACTIONS));
    localStorage.setItem('wishplan_notifications_user-01', JSON.stringify(DEFAULT_NOTIFICATIONS));
  };

  const register = async (name: string, email: string, password?: string, monthlyIncome: number = 0, monthlySavingsGoal: number = 0): Promise<{ success: boolean; error?: string }> => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password?.trim() || '';

    if (!cleanName) {
      return { success: false, error: 'กรุณากรอกชื่อ - นามสกุล' };
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, error: 'กรุณากรอกอีเมลให้ถูกต้อง' };
    }
    if (!cleanPassword || cleanPassword.length < 6) {
      return { success: false, error: 'รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร' };
    }

    // 1. Primary: Save directly to Supabase Auth & public.profiles
    if (isSupabaseConfigured && cleanPassword) {
      const res: any = await supabaseService.signUp(cleanEmail, cleanPassword, cleanName, monthlyIncome, monthlySavingsGoal);
      if (res.error) {
        let msg = res.error.message || 'สมัครสมาชิกบน Supabase ไม่สำเร็จ';
        if (msg.includes('already registered') || msg.includes('unique constraint')) {
          msg = 'อีเมลนี้ถูกลงทะเบียนบน Supabase ไว้แล้ว กรุณาไปที่หน้าเข้าสู่ระบบ';
        }
        return { success: false, error: msg };
      }

      if (res.data?.user) {
        const userId = res.data.user.id;
        const loggedUser: User = {
          id: userId,
          name: cleanName,
          email: cleanEmail,
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(cleanName)}`,
          monthlyIncome: monthlyIncome,
          monthlySavingsGoal: monthlySavingsGoal,
          currency: 'THB',
          language: 'th',
          theme: 'light',
          notificationsEnabled: true,
          createdAt: new Date().toISOString().split('T')[0],
        };

        // Set active user and persist session
        setUser(loggedUser);
        localStorage.setItem('wishplan_user', JSON.stringify(loggedUser));

        // Start with clean items/transactions for new Supabase user
        setWishItems([]);
        setTransactions([]);
        setNotifications([]);

        if (monthlyIncome > 0) {
          addTransaction({
            amount: monthlyIncome,
            type: 'income',
            category: 'Salary',
            date: new Date().toISOString().split('T')[0],
            note: 'เงินเดือนเริ่มต้นระบบ',
          });
        }

        const welcomeNotif: AppNotification = {
          id: `notif-${Date.now()}`,
          userId: userId,
          title: `🎉 ยินดีต้อนรับคุณ ${cleanName}`,
          message: 'บันทึกบัญชีลงใน Supabase สำเร็จแล้ว ข้อมูลจะซิงก์บนคลาวด์แบบเรียลไทม์!',
          type: 'success',
          date: new Date().toISOString().split('T')[0],
          read: false,
        };
        setNotifications([welcomeNotif]);
        localStorage.setItem(`wishplan_notifications_${userId}`, JSON.stringify([welcomeNotif]));

        return { success: true };
      }
    }

    // 2. Offline / Local fallback if Supabase is disabled
    const userId = `user-${Date.now()}`;
    const newUser: User = {
      id: userId,
      name: cleanName,
      email: cleanEmail,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(cleanName)}`,
      monthlyIncome: monthlyIncome,
      monthlySavingsGoal: monthlySavingsGoal,
      currency: 'THB',
      language: 'th',
      theme: 'light',
      notificationsEnabled: true,
      createdAt: new Date().toISOString().split('T')[0],
    };

    setUser(newUser);
    localStorage.setItem('wishplan_user', JSON.stringify(newUser));
    setWishItems([]);
    setTransactions([]);
    setNotifications([]);

    if (monthlyIncome > 0) {
      addTransaction({
        amount: monthlyIncome,
        type: 'income',
        category: 'Salary',
        date: new Date().toISOString().split('T')[0],
        note: 'เงินเดือนเริ่มต้นระบบ',
      });
    }

    const localWelcomeNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      userId: userId,
      title: `🎉 ยินดีต้อนรับคุณ ${cleanName}`,
      message: 'เริ่มต้นวางแผนการเงินและออมเงินเพื่อเป้าหมายของคุณ!',
      type: 'success',
      date: new Date().toISOString().split('T')[0],
      read: false,
    };
    setNotifications([localWelcomeNotif]);
    localStorage.setItem(`wishplan_notifications_${userId}`, JSON.stringify([localWelcomeNotif]));

    return { success: true };
  };

  const resetPassword = async (email: string, newPassword: string): Promise<{ success: boolean; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = newPassword?.trim() || '';

    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, error: 'กรุณากรอกอีเมลให้ถูกต้อง' };
    }
    if (!cleanPassword || cleanPassword.length < 6) {
      return { success: false, error: 'รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 6 ตัวอักษร' };
    }

    let updated = false;

    // 1. Supabase Cloud Reset
    if (isSupabaseConfigured && supabase) {
      const res: any = await supabaseService.resetPassword(cleanEmail, cleanPassword);
      if (res.success) {
        updated = true;
      } else if (res.error && !res.error.includes('ไม่พบ')) {
        return { success: false, error: res.error };
      }
    }

    // 2. Local registered accounts reset
    const localAccountsStr = localStorage.getItem('wishplan_registered_accounts');
    if (localAccountsStr) {
      try {
        const localAccounts = JSON.parse(localAccountsStr);
        const index = localAccounts.findIndex((acc: any) => acc.email.toLowerCase() === cleanEmail);
        if (index !== -1) {
          localAccounts[index].password = cleanPassword;
          localStorage.setItem('wishplan_registered_accounts', JSON.stringify(localAccounts));
          updated = true;
        }
      } catch (err) {
        console.warn('Local account update note:', err);
      }
    }

    if (!updated) {
      return { success: false, error: 'ไม่พบบัญชีผู้ใช้นี้ในระบบ กรุณาตรวจสอบอีเมลอีกครั้ง' };
    }

    addNotification({
      title: '🔑 ตั้งรหัสผ่านใหม่เรียบร้อยแล้ว',
      message: 'รหัสผ่านของคุณถูกเปลี่ยนเรียบร้อยแล้ว สามารถเข้าสู่ระบบด้วยรหัสผ่านใหม่ได้ทันที',
      type: 'success',
    });

    return { success: true };
  };

  const logout = async () => {
    if (isSupabaseConfigured) {
      try {
        await supabaseService.signOut();
      } catch (err) {
        console.warn('Sign out notice:', err);
      }
    }
    setUser(null);
    setWishItems([]);
    setTransactions([]);
    setNotifications([]);
    localStorage.removeItem('wishplan_user');
    localStorage.removeItem('wishplan_wish_items');
    localStorage.removeItem('wishplan_transactions');
    localStorage.removeItem('wishplan_notifications');
  };

  const updateUser = async (data: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...data };
    setUser(updated);
    if (isSupabaseConfigured && user.id && !user.id.startsWith('user-01')) {
      await supabaseService.updateProfile(user.id, data);
    }
  };

  const addWishItem = async (itemData: Omit<WishItem, 'id' | 'userId' | 'createdAt' | 'savedAmount'> & { initialDeposit?: number }) => {
    const initialDeposit = itemData.initialDeposit || 0;
    const tempId = `wish-${Date.now()}`;
    const newItem: WishItem = {
      ...itemData,
      id: tempId,
      userId: user?.id || 'guest',
      savedAmount: initialDeposit,
      createdAt: new Date().toISOString().split('T')[0],
      isCompleted: initialDeposit >= itemData.price,
      deposits: initialDeposit > 0 ? [
        {
          id: `dep-${Date.now()}`,
          amount: initialDeposit,
          date: new Date().toISOString().split('T')[0],
          note: 'เงินเริ่มต้นเป้าหมาย',
        }
      ] : [],
    };

    setWishItems(prev => [newItem, ...prev]);

    let finalWishId = tempId;
    if (isSupabaseConfigured && user?.id && !user.id.startsWith('user-01')) {
      const dbRow = await supabaseService.createWishItem(user.id, itemData);
      if (dbRow) {
        finalWishId = dbRow.id;
        setWishItems(prev => prev.map(i => i.id === tempId ? { ...i, id: dbRow.id } : i));
      }
    }

    if (initialDeposit > 0) {
      addTransaction({
        amount: initialDeposit,
        type: 'saving',
        category: itemData.category,
        date: new Date().toISOString().split('T')[0],
        note: `ออมเงินเปิดเป้าหมาย ${itemData.name}`,
        wishItemId: finalWishId,
      });
    }

    addNotification({
      title: `🎯 สร้างเป้าหมายใหม่: ${itemData.name}`,
      message: `เริ่มเก็บเงินเป้าหมาย ฿${itemData.price.toLocaleString()} กำหนดซื้อ ${itemData.targetDate}`,
      type: 'info',
    });
  };

  const editWishItem = async (id: string, itemData: Partial<WishItem>) => {
    setWishItems(prev => prev.map(item => {
      if (item.id === id) {
        const updated = { ...item, ...itemData };
        if (updated.savedAmount >= updated.price && !item.isCompleted) {
          updated.isCompleted = true;
          updated.completedAt = new Date().toISOString().split('T')[0];
        }
        return updated;
      }
      return item;
    }));

    if (isSupabaseConfigured && user?.id && !user.id.startsWith('user-01')) {
      await supabaseService.updateWishItem(id, itemData);
    }
  };

  const deleteWishItem = async (id: string) => {
    setWishItems(prev => prev.filter(item => item.id !== id));
    if (isSupabaseConfigured && user?.id && !user.id.startsWith('user-01')) {
      await supabaseService.deleteWishItem(id);
    }
  };

  const depositToWishItem = async (id: string, amount: number, note?: string) => {
    if (amount <= 0) return;

    let justCompleted = false;
    let completedItemName = '';
    const targetItem = wishItems.find(i => i.id === id);

    setWishItems(prev => prev.map(item => {
      if (item.id === id) {
        const newSaved = item.savedAmount + amount;
        const willComplete = newSaved >= item.price && !item.isCompleted;
        if (willComplete) {
          justCompleted = true;
          completedItemName = item.name;
        }

        const newDeposit = {
          id: `dep-${Date.now()}`,
          amount,
          date: new Date().toISOString().split('T')[0],
          note: note || 'ออมเงินเข้าเป้าหมาย',
        };

        return {
          ...item,
          savedAmount: newSaved,
          isCompleted: item.isCompleted || willComplete,
          completedAt: willComplete ? new Date().toISOString().split('T')[0] : item.completedAt,
          deposits: [...(item.deposits || []), newDeposit],
        };
      }
      return item;
    }));

    if (isSupabaseConfigured && user?.id && targetItem && !user.id.startsWith('user-01')) {
      await supabaseService.depositToWishItem(user.id, id, amount, targetItem.savedAmount, targetItem.price, note);
    }

    addTransaction({
      amount,
      type: 'saving',
      category: targetItem?.category || 'Other',
      date: new Date().toISOString().split('T')[0],
      note: note ? `${targetItem?.name || ''}: ${note}` : `ออมเงินเข้า ${targetItem?.name || ''}`,
      wishItemId: id,
    });

    if (justCompleted) {
      try {
        confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
      } catch {}

      addNotification({
        title: `🎉 บรรลุเป้าหมายสำเร็จ! ${completedItemName}`,
        message: `ยินดีด้วยอย่างยิ่ง! คุณเก็บเงินครบเป้าหมายสำหรับ ${completedItemName} แล้ว!`,
        type: 'success',
      });
    } else {
      addNotification({
        title: `💰 เติมเงินออมสำเร็จ +฿${amount.toLocaleString()}`,
        message: `คุณได้ออมเงินเข้าเป้าหมาย ${targetItem?.name || ''} เรียบร้อยแล้ว`,
        type: 'info',
      });
    }
  };

  const addTransaction = async (txData: Omit<Transaction, 'id' | 'userId'>) => {
    const tempId = `tx-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`;
    const newTx: Transaction = {
      ...txData,
      id: tempId,
      userId: user?.id || 'guest',
    };
    setTransactions(prev => [newTx, ...prev]);

    if (isSupabaseConfigured && user?.id && !user.id.startsWith('user-01')) {
      const dbRow = await supabaseService.createTransaction(user.id, txData);
      if (dbRow) {
        setTransactions(prev => prev.map(t => t.id === tempId ? { ...t, id: dbRow.id } : t));
      }
    }

    // Budget Limit Alert Check for Expenses
    if (txData.type === 'expense') {
      const budget = categoryBudgets.find(b => b.category === txData.category);
      if (budget && budget.monthlyLimit > 0) {
        const currentMonth = (txData.date || new Date().toISOString()).substring(0, 7);
        const currentCatSpent = transactions
          .filter(t => t.type === 'expense' && t.category === txData.category && t.date.startsWith(currentMonth))
          .reduce((sum, t) => sum + t.amount, 0) + txData.amount;

        const ratio = currentCatSpent / budget.monthlyLimit;
        if (ratio >= 1.0) {
          addNotification({
            title: `⚠️ แจ้งเตือนเกินงบประมาณ: หมวด ${txData.category}`,
            message: `ยอดใช้จ่ายสะสม ฿${currentCatSpent.toLocaleString()} ทะลุงบที่ตั้งไว้ ฿${budget.monthlyLimit.toLocaleString()} แล้ว!`,
            type: 'warning',
          });
        } else if (ratio >= 0.8) {
          addNotification({
            title: `⚡ ใกล้เต็มงบประมาณ: หมวด ${txData.category} (${Math.round(ratio * 100)}%)`,
            message: `ใช้ไปแล้ว ฿${currentCatSpent.toLocaleString()} จากงบที่กำหนดไว้ ฿${budget.monthlyLimit.toLocaleString()}`,
            type: 'reminder',
          });
        }
      }
    }
  };

  const editTransaction = (id: string, txData: Partial<Omit<Transaction, 'id' | 'userId'>>) => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...txData } : t));
  };

  const updateCategoryBudget = (category: Category, monthlyLimit: number) => {
    setCategoryBudgets(prev => {
      const exists = prev.some(b => b.category === category);
      if (exists) {
        return prev.map(b => b.category === category ? { ...b, monthlyLimit } : b);
      }
      return [...prev, { category, monthlyLimit }];
    });
  };

  const addRecurringExpense = (expenseData: Omit<RecurringExpense, 'id'>) => {
    const newExpense: RecurringExpense = {
      ...expenseData,
      id: `rec-${Date.now()}`,
    };
    setRecurringExpenses(prev => [...prev, newExpense]);
    addNotification({
      title: `🔄 เพิ่มค่าบริการประจำ: ${expenseData.name}`,
      message: `บันทึกรายการ ฿${expenseData.amount.toLocaleString()} รอบตัดบิลวันที่ ${expenseData.billingDay} ของทุกเดือน`,
      type: 'info',
    });
  };

  const updateRecurringExpense = (id: string, data: Partial<RecurringExpense>) => {
    setRecurringExpenses(prev => prev.map(r => r.id === id ? { ...r, ...data } : r));
  };

  const deleteRecurringExpense = (id: string) => {
    setRecurringExpenses(prev => prev.filter(r => r.id !== id));
  };

  const payRecurringExpense = (id: string) => {
    const expense = recurringExpenses.find(r => r.id === id);
    if (!expense) return;

    const today = new Date().toISOString().split('T')[0];
    updateRecurringExpense(id, { lastPaidDate: today });

    addTransaction({
      amount: expense.amount,
      type: 'expense',
      category: expense.category,
      date: today,
      note: `ชำระบิลประจำ: ${expense.name}`,
    });

    addNotification({
      title: `💳 บันทึกชำระบิล: ${expense.name}`,
      message: `บันทึกรายจ่าย ฿${expense.amount.toLocaleString()} หมวด ${expense.category} เรียบร้อยแล้ว`,
      type: 'success',
    });
  };

  const smartDepositSplit = (
    totalAmount: number,
    strategy: 'priority' | 'urgency' | 'equal',
    note?: string
  ) => {
    if (totalAmount <= 0) return { distributedCount: 0, completedCount: 0 };
    const active = wishItems.filter(i => !i.isCompleted && i.savedAmount < i.price);
    if (active.length === 0) return { distributedCount: 0, completedCount: 0 };

    // Calculate weights
    const weights: { [id: string]: number } = {};
    if (strategy === 'priority') {
      const priorityWeight: Record<Priority, number> = { high: 5, medium: 3, low: 2 };
      active.forEach(i => {
        weights[i.id] = priorityWeight[i.priority] || 2;
      });
    } else if (strategy === 'urgency') {
      const now = new Date();
      active.forEach(i => {
        const days = Math.max(1, Math.ceil((new Date(i.targetDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
        weights[i.id] = Math.max(1, Math.round(1000 / Math.min(days, 365)));
      });
    } else {
      active.forEach(i => {
        weights[i.id] = 1;
      });
    }

    const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
    let distributedCount = 0;
    let completedCount = 0;
    const completedNames: string[] = [];

    // Distribute
    let remainingBudget = totalAmount;
    const allocations: { item: WishItem; allocated: number }[] = [];

    active.forEach((item, index) => {
      let share = index === active.length - 1 
        ? remainingBudget 
        : Math.round((weights[item.id] / totalWeight) * totalAmount);
      
      share = Math.min(share, remainingBudget);
      remainingBudget -= share;
      if (share > 0) {
        allocations.push({ item, allocated: share });
      }
    });

    const today = new Date().toISOString().split('T')[0];
    setWishItems(prev => prev.map(item => {
      const alloc = allocations.find(a => a.item.id === item.id);
      if (!alloc || alloc.allocated <= 0) return item;

      const newSaved = item.savedAmount + alloc.allocated;
      const willComplete = newSaved >= item.price && !item.isCompleted;
      if (willComplete) {
        completedCount++;
        completedNames.push(item.name);
      }
      distributedCount++;

      return {
        ...item,
        savedAmount: newSaved,
        isCompleted: item.isCompleted || willComplete,
        completedAt: willComplete ? today : item.completedAt,
        deposits: [
          ...(item.deposits || []),
          {
            id: `dep-${Date.now()}-${item.id}`,
            amount: alloc.allocated,
            date: today,
            note: note ? `Smart Split: ${note}` : 'Smart Split กระจายเงินออม',
          }
        ]
      };
    }));

    allocations.forEach(alloc => {
      addTransaction({
        amount: alloc.allocated,
        type: 'saving',
        category: alloc.item.category,
        date: today,
        note: `Smart Split ออมเข้า ${alloc.item.name}${note ? ` (${note})` : ''}`,
        wishItemId: alloc.item.id,
      });
    });

    if (completedCount > 0) {
      try {
        confetti({ particleCount: 150, spread: 100, origin: { y: 0.5 } });
      } catch {}

      addNotification({
        title: `🎉 พิชิตเป้าหมายสำเร็จ ${completedCount} รายการจาก Smart Split!`,
        message: `ยินดีด้วย! คุณเก็บเงินครบ 100% สำหรับ ${completedNames.join(', ')} แล้ว`,
        type: 'success',
      });
    } else {
      addNotification({
        title: `⚡ กระจายเงินออม ฿${totalAmount.toLocaleString()} สำเร็จ!`,
        message: `เติมเงินเข้า ${distributedCount} เป้าหมายเรียบร้อยแล้ว`,
        type: 'info',
      });
    }

    return { distributedCount, completedCount };
  };

  const deleteTransaction = async (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
    if (isSupabaseConfigured && user?.id && !user.id.startsWith('user-01')) {
      await supabaseService.deleteTransaction(id);
    }
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const clearNotifications = () => {
    setNotifications([]);
    if (user?.id) {
      localStorage.removeItem(`wishplan_notifications_${user.id}`);
    }
    localStorage.removeItem('wishplan_notifications');
  };

  const addNotification = (notif: Omit<AppNotification, 'id' | 'date' | 'read'>) => {
    if (!user) return;
    const newNotif: AppNotification = {
      ...notif,
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      userId: user.id,
      date: new Date().toISOString().split('T')[0],
      read: false,
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const sendAIChatMessage = (userText: string) => {
    const userMsg: AIChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: userText,
      timestamp: new Date().toISOString(),
    };

    setAiChatMessages(prev => [...prev, userMsg]);

    // AI intelligent contextual response generation
    setTimeout(() => {
      let aiResponseText = '';
      let suggestions: string[] = [];

      const lower = userText.toLowerCase();
      const activeGoals = wishItems.filter(i => !i.isCompleted);
      const topGoal = activeGoals[0];

      if (lower.includes('iphone') || lower.includes('18')) {
        const item = wishItems.find(i => i.name.includes('iPhone')) || topGoal;
        if (item) {
          const remaining = item.price - item.savedAmount;
          aiResponseText = `สำหรับ **${item.name}** (ราคา ฿${item.price.toLocaleString()}):
- ขณะนี้คุณออมไปแล้ว ฿${item.savedAmount.toLocaleString()} (${Math.round((item.savedAmount / item.price) * 100)}%)
- ขาดอีกเพียง ฿${remaining.toLocaleString()}
💡 **กลยุทธ์แนะนำของ AI:**
1. หากออมวันละ ฿150 จะได้ของภายใน **${Math.ceil(remaining / 150)} วัน**
2. หากตัดค่าเครื่องดื่ม/กาแฟวันละ ฿60 จะช่วยให้ได้ของเร็วขึ้นกว่าเป้าหมายเดิม **${Math.round(remaining / 300)} วัน**!`;
        }
        suggestions = ['คำนวณเงินออมต่อเดือนให้หน่อย', 'ดูเป้าหมายถัดไป', 'วิธีคุมงบช้อปปิ้ง'];
      } else if (lower.includes('อาหาร') || lower.includes('food') || lower.includes('ลดรายจ่าย')) {
        aiResponseText = `🥗 **เคล็ดลับการบริหารค่าอาหารและเครื่องดื่ม:**
1. **เตรียมอาหารทานเอง 2-3 มื้อ/สัปดาห์**: ประหยัดได้ประมาณ ฿1,200 - ฿2,000 ต่อเดือน
2. **ลดการสั่ง Delivery ช่วงมื้อเย็น**: ประหยัดค่าส่งและค่าบริการส่วนต่างได้ ฿500 - ฿800
3. **พกกระบอกน้ำ/ชงกาแฟเอง**: ประหยัดได้วันละ ฿50-80 หรือเดือนละ ฿1,500+ นำเงินก้อนนี้โอนเข้า Wishlist ทันทีแบบ Rule-based saving!`;
        suggestions = ['จำลองการลดค่าใช้จ่าย', 'ดูสถิติรายจ่ายของฉัน', 'ตั้งเป้าหมายออมรายเดือน'];
      } else if (lower.includes('50/30/20') || lower.includes('งบประมาณ') || lower.includes('budget')) {
        const income = user?.monthlyIncome || 45000;
        aiResponseText = `📊 **สัดส่วนการเงิน 50/30/20 สำหรับรายได้ ฿${income.toLocaleString()}:**
1. 🏠 **Needs (จำเป็น 50%) = ฿${(income * 0.5).toLocaleString()}**: ค่าที่พัก, ค่าน้ำไฟ, ค่าเดินทาง, อาหารมื้อหลัก
2. 🛍️ **Wants (ความต้องการ 30%) = ฿${(income * 0.3).toLocaleString()}**: ช้อปปิ้ง, บันเทิง, กินข้าวนอกบ้าน
3. 💰 **Savings & Goals (เงินออมและเป้าหมาย 20%) = ฿${(income * 0.2).toLocaleString()}**: ออมฉุกเฉิน และเติมเข้า Wishlist สม่ำเสมอทุกต้นเดือน!`;
        suggestions = ['ปรับเป้าหมายเงินออมต่อเดือน', 'วิธีสะสมเงินฉุกเฉิน 6 เดือน', 'บันทึกรายรับใหม่'];
      } else {
        aiResponseText = `ขอบคุณสำหรับคำถามครับ! จากการวิเคราะห์ข้อมูลการเงินของคุณ:
- คุณมีเป้าหมายที่กำลังเก็บเงินอยู่ **${activeGoals.length} รายการ**
- รวมยอดเงินที่ต้องเก็บเพิ่ม: **฿${activeGoals.reduce((s, i) => s + (i.price - i.savedAmount), 0).toLocaleString()}**
💡 **คำแนะนำที่ดีที่สุดตอนนี้:** แนะนำให้เน้นเติมเงินเข้าเป้าหมายที่มีความสำคัญสูง (High Priority) ให้สำเร็จเป็นชิ้นๆ เพื่อสร้างกำลังใจ (Snowball Savings Method) ครับ!`;
        suggestions = ['ช่วยคำนวณเป้าหมายสูงสุด', 'แนะนำการออมเงินแบบ Snowball', 'ส่งออกรายงานการเงิน'];
      }

      const aiMsg: AIChatMessage = {
        id: `msg-${Date.now()}`,
        sender: 'ai',
        text: aiResponseText,
        timestamp: new Date().toISOString(),
        suggestions,
      };

      setAiChatMessages(prev => [...prev, aiMsg]);
    }, 600);
  };

  const clearAIChat = () => {
    setAiChatMessages(DEFAULT_AI_CHAT);
  };

  const exportDataJSON = () => {
    const fullBackup = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      user,
      wishItems,
      transactions,
      notifications,
    };
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(fullBackup, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `WishPlan_Backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const importDataJSON = (jsonStr: string): boolean => {
    try {
      const data = JSON.parse(jsonStr);
      if (data.user) setUser(data.user);
      if (Array.isArray(data.wishItems)) setWishItems(data.wishItems);
      if (Array.isArray(data.transactions)) setTransactions(data.transactions);
      if (Array.isArray(data.notifications)) setNotifications(data.notifications);
      return true;
    } catch (e) {
      console.error('Failed to import JSON data', e);
      return false;
    }
  };

  const resetToDefaultData = () => {
    setUser(DEFAULT_USER);
    setWishItems(DEFAULT_WISH_ITEMS);
    setTransactions(DEFAULT_TRANSACTIONS);
    setNotifications(DEFAULT_NOTIFICATIONS);
    setAiChatMessages(DEFAULT_AI_CHAT);
  };

  const filteredNotifications = useMemo(() => {
    if (!user) return [];
    return notifications.filter(n => {
      if (n.userId) return n.userId === user.id;
      // Legacy notifications without userId are only shown to demo user-01
      return user.id === 'user-01';
    });
  }, [notifications, user]);

  const t = translations[language] || translations.th;

  return (
    <AppContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        wishItems,
        transactions,
        notifications: filteredNotifications,
        aiChatMessages,
        deviceMode,
        activeTab,
        language,
        theme,
        t,
        isSupabaseConnected: isSupabaseConfigured,
        categoryBudgets,
        recurringExpenses,
        updateCategoryBudget,
        addRecurringExpense,
        updateRecurringExpense,
        deleteRecurringExpense,
        payRecurringExpense,
        smartDepositSplit,
        setDeviceMode,
        setActiveTab,
        setLanguage,
        setTheme,
        configureSupabaseConnection,
        login,
        demoLogin,
        register,
        resetPassword,
        logout,
        updateUser,
        addWishItem,
        editWishItem,
        deleteWishItem,
        depositToWishItem,
        addTransaction,
        editTransaction,
        deleteTransaction,
        markNotificationAsRead,
        clearNotifications,
        addNotification,
        sendAIChatMessage,
        clearAIChat,
        exportDataJSON,
        importDataJSON,
        resetToDefaultData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
