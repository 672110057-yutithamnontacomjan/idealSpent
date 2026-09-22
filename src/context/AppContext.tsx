import React, { createContext, useContext, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { User, WishItem, Transaction, AppNotification, AIChatMessage, Priority, Category } from '../types';
import { translations } from '../utils/translations';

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
  
  // Actions
  setDeviceMode: (mode: 'mobile' | 'responsive') => void;
  setActiveTab: (tab: string) => void;
  setLanguage: (lang: 'th' | 'en') => void;
  setTheme: (theme: 'light' | 'dark') => void;
  
  // Auth
  login: (email: string, password?: string) => boolean;
  demoLogin: () => void;
  register: (name: string, email: string, password?: string) => void;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
  
  // Wishlist
  addWishItem: (item: Omit<WishItem, 'id' | 'userId' | 'createdAt' | 'savedAmount'> & { initialDeposit?: number }) => void;
  editWishItem: (id: string, item: Partial<WishItem>) => void;
  deleteWishItem: (id: string) => void;
  depositToWishItem: (id: string, amount: number, note?: string) => void;
  
  // Finance
  addTransaction: (tx: Omit<Transaction, 'id' | 'userId'>) => void;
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
];

const DEFAULT_TRANSACTIONS: Transaction[] = [
  { id: 'tx-1', userId: 'user-01', amount: 45000, type: 'income', category: 'Salary', date: '2026-09-01', note: 'เงินเดือนประจำเดือน' },
  { id: 'tx-2', userId: 'user-01', amount: 8500, type: 'income', category: 'Investment', date: '2026-09-05', note: 'งานฟรีแลนซ์ออกแบบเว็บ' },
  { id: 'tx-3', userId: 'user-01', amount: 5500, type: 'expense', category: 'Food', date: '2026-09-03', note: 'จ่ายตลาดและทานอาหาร' },
  { id: 'tx-4', userId: 'user-01', amount: 3200, type: 'expense', category: 'Bills', date: '2026-09-04', note: 'ค่าน้ำ ค่าไฟ อินเทอร์เน็ต' },
  { id: 'tx-5', userId: 'user-01', amount: 2400, type: 'expense', category: 'Travel', date: '2026-09-07', note: 'ค่าน้ำมันและ BTS' },
  { id: 'tx-6', userId: 'user-01', amount: 4800, type: 'expense', category: 'Shopping', date: '2026-09-10', note: 'เสื้อผ้าและของใช้' },
  { id: 'tx-7', userId: 'user-01', amount: 1500, type: 'expense', category: 'Entertainment', date: '2026-09-12', note: 'ดูหนังและสตรีมมิ่ง' },
  { id: 'tx-8', userId: 'user-01', amount: 5000, type: 'saving', category: 'Electronics', date: '2026-09-15', note: 'ออมเงินเข้า iPhone 18 Pro', wishItemId: 'wish-1' },
];

const DEFAULT_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: '🎉 บรรลุเป้าหมาย Sony Alpha A7 IV!',
    message: 'ยินดีด้วย! คุณเก็บเงินครบ 100% ฿28,000 สำหรับกล้อง Sony Alpha A7 IV แล้ว',
    type: 'success',
    date: '2026-09-10',
    read: false,
  },
  {
    id: 'notif-2',
    title: '⚡ iPhone 18 Pro ใกล้ถึงเป้าหมายแล้ว',
    message: 'ความคืบหน้าถึง 70% แล้ว เหลืออีกเพียง ฿13,900 จะบรรลุเป้าหมาย',
    type: 'info',
    date: '2026-09-15',
    read: false,
  },
  {
    id: 'notif-3',
    title: '💡 AI แนะนำประจำสัปดาห์',
    message: 'ลดรายจ่ายหมวดอาหารวันละ ฿50 จะช่วยให้ซื้อ iPhone ได้เร็วขึ้น 22 วัน',
    type: 'reminder',
    date: '2026-09-18',
    read: true,
  },
];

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

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load initial state from LocalStorage or defaults
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('wishplan_user');
    return saved ? JSON.parse(saved) : DEFAULT_USER;
  });

  const [wishItems, setWishItems] = useState<WishItem[]>(() => {
    const saved = localStorage.getItem('wishplan_wish_items');
    return saved ? JSON.parse(saved) : DEFAULT_WISH_ITEMS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('wishplan_transactions');
    return saved ? JSON.parse(saved) : DEFAULT_TRANSACTIONS;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem('wishplan_notifications');
    return saved ? JSON.parse(saved) : DEFAULT_NOTIFICATIONS;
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
    localStorage.setItem('wishplan_notifications', JSON.stringify(notifications));
  }, [notifications]);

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

  const login = (email: string, _password?: string): boolean => {
    const loggedUser: User = {
      ...DEFAULT_USER,
      email,
      name: email.split('@')[0] || 'User',
    };
    setUser(loggedUser);
    return true;
  };

  const demoLogin = () => {
    setUser(DEFAULT_USER);
  };

  const register = (name: string, email: string, _password?: string) => {
    const newUser: User = {
      id: `user-${Date.now()}`,
      name,
      email,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
      monthlyIncome: 35000,
      monthlySavingsGoal: 10000,
      currency: 'THB',
      language: 'th',
      theme: 'light',
      notificationsEnabled: true,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setUser(newUser);
  };

  const logout = () => {
    setUser(null);
  };

  const updateUser = (data: Partial<User>) => {
    if (!user) return;
    setUser({ ...user, ...data });
  };

  const addWishItem = (itemData: Omit<WishItem, 'id' | 'userId' | 'createdAt' | 'savedAmount'> & { initialDeposit?: number }) => {
    const initialDeposit = itemData.initialDeposit || 0;
    const newItem: WishItem = {
      ...itemData,
      id: `wish-${Date.now()}`,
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

    if (initialDeposit > 0) {
      // Record saving transaction
      addTransaction({
        amount: initialDeposit,
        type: 'saving',
        category: itemData.category,
        date: new Date().toISOString().split('T')[0],
        note: `ออมเงินเปิดเป้าหมาย ${itemData.name}`,
        wishItemId: newItem.id,
      });
    }

    addNotification({
      title: `🎯 สร้างเป้าหมายใหม่: ${itemData.name}`,
      message: `เริ่มเก็บเงินเป้าหมาย ฿${itemData.price.toLocaleString()} กำหนดซื้อ ${itemData.targetDate}`,
      type: 'info',
    });
  };

  const editWishItem = (id: string, itemData: Partial<WishItem>) => {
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
  };

  const deleteWishItem = (id: string) => {
    setWishItems(prev => prev.filter(item => item.id !== id));
  };

  const depositToWishItem = (id: string, amount: number, note?: string) => {
    if (amount <= 0) return;

    let justCompleted = false;
    let completedItemName = '';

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

    // Record Transaction
    const targetItem = wishItems.find(i => i.id === id);
    addTransaction({
      amount,
      type: 'saving',
      category: targetItem?.category || 'Other',
      date: new Date().toISOString().split('T')[0],
      note: note ? `${targetItem?.name || ''}: ${note}` : `ออมเงินเข้า ${targetItem?.name || ''}`,
      wishItemId: id,
    });

    if (justCompleted) {
      // Fire celebration confetti!
      try {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
        });
      } catch {
        // Confetti fallback
      }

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

  const addTransaction = (txData: Omit<Transaction, 'id' | 'userId'>) => {
    const newTx: Transaction = {
      ...txData,
      id: `tx-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      userId: user?.id || 'guest',
    };
    setTransactions(prev => [newTx, ...prev]);
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const addNotification = (notif: Omit<AppNotification, 'id' | 'date' | 'read'>) => {
    const newNotif: AppNotification = {
      ...notif,
      id: `notif-${Date.now()}`,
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

  const t = translations[language] || translations.th;

  return (
    <AppContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        wishItems,
        transactions,
        notifications,
        aiChatMessages,
        deviceMode,
        activeTab,
        language,
        theme,
        t,
        setDeviceMode,
        setActiveTab,
        setLanguage,
        setTheme,
        login,
        demoLogin,
        register,
        logout,
        updateUser,
        addWishItem,
        editWishItem,
        deleteWishItem,
        depositToWishItem,
        addTransaction,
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
