export type Priority = 'low' | 'medium' | 'high';

export type Category = 
  | 'Electronics' 
  | 'Vehicle' 
  | 'Fashion' 
  | 'Travel' 
  | 'Home' 
  | 'Education' 
  | 'Entertainment' 
  | 'Health'
  | 'Food'
  | 'Shopping'
  | 'Bills'
  | 'Salary'
  | 'Investment'
  | 'Other';

export type AccentTheme = 'emerald' | 'teal' | 'indigo' | 'rose' | 'amber';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  monthlyIncome: number;
  monthlySavingsGoal: number;
  currency: 'THB' | 'USD' | 'EUR' | 'JPY' | 'GBP';
  language: 'th' | 'en';
  theme: 'light' | 'dark';
  accentTheme?: AccentTheme;
  notificationsEnabled: boolean;
  pin?: string;
  createdAt: string;
}

export interface WishItem {
  id: string;
  userId: string;
  name: string;
  category: Category;
  price: number;
  savedAmount: number;
  targetDate: string; // ISO date string YYYY-MM-DD
  priority: Priority;
  image: string;
  notes?: string;
  createdAt: string;
  isCompleted?: boolean;
  completedAt?: string;
  deposits?: {
    id: string;
    amount: number;
    date: string;
    note?: string;
  }[];
}

export type TransactionType = 'income' | 'expense' | 'saving';

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: TransactionType;
  category: Category;
  date: string; // YYYY-MM-DD
  note?: string;
  wishItemId?: string; // If saving was allocated directly to a wish item
}

export interface AppNotification {
  id: string;
  userId?: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'reminder';
  date: string;
  read: boolean;
  actionLink?: string;
}

export interface AISuggestion {
  id: string;
  title: string;
  description: string;
  type: 'saving_opportunity' | 'warning' | 'tip' | 'milestone';
  targetWishItemId?: string;
  potentialDaysSaved?: number;
  potentialAmountSaved?: number;
  category?: Category;
}

export interface AIChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  suggestions?: string[];
}

export interface CategoryBudget {
  category: Category;
  monthlyLimit: number;
}

export interface RecurringExpense {
  id: string;
  name: string;
  amount: number;
  category: Category;
  billingCycle: 'monthly' | 'yearly';
  billingDay: number; // 1 - 31
  isActive: boolean;
  notes?: string;
  lastPaidDate?: string;
}
