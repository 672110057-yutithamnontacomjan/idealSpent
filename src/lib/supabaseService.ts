import { supabase, } from './supabase';
import { WishItem, Transaction, User, Category, Priority } from '../types';

const isValidUUID = (str?: string | null): boolean =>
  typeof str === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);

export const supabaseService = {
  // Auth
  async signUp(email: string, password: string, name: string, monthlyIncome: number = 0, monthlySavingsGoal: number = 0) {
    if (!supabase) return { error: { message: 'Supabase is not configured' } };
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name },
      },
    });

    if (error) {
      return { data, error };
    }

    const userObj = data.user;

    // Fire background tasks without awaiting them to speed up UI response
    if (userObj) {
      Promise.resolve().then(async () => {
        try {
          if (!supabase) return;
          if (!data.session) {
            await supabase.auth.signInWithPassword({ email, password });
          }
          await supabase.from('profiles').upsert({
            id: userObj.id,
            name,
            email,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
            monthly_income: monthlyIncome,
            monthly_savings_goal: monthlySavingsGoal,
            currency: 'THB',
            language: 'th',
          }, { onConflict: 'id' });
        } catch (err) {
          console.warn('Background profile upsert warning:', err);
        }
      });
    }

    return { 
      data: { 
        user: userObj, 
        session: data.session 
      }, 
      error: null 
    };
  },

  async signIn(email: string, password: string) {
    if (!supabase) return { error: 'Supabase is not configured' };
    return await supabase.auth.signInWithPassword({ email, password });
  },

  async resetPassword(email: string, newPassword: string) {
    if (!supabase) return { error: { message: 'Supabase is not configured' } };
    
    // Call secure database RPC to reset password directly
    const { data, error } = await supabase.rpc('reset_password_by_email', {
      target_email: email.trim().toLowerCase(),
      new_password: newPassword,
    });

    if (error) {
      try {
        await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase());
      } catch {}
      return { success: false, error: error.message };
    }

    if (data === false) {
      return { success: false, error: 'ไม่พบบัญชีผู้ใช้นี้ในระบบ' };
    }

    return { success: true };
  },

  async signInWithOAuth(provider: 'google' | 'apple' | 'facebook') {
    if (!supabase) return { error: 'Supabase is not configured' };
    return await supabase.auth.signInWithOAuth({ provider });
  },

  async signOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
  },

  // Profile
  async getProfile(userId: string) {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (error || !data) return null;
    return {
      id: data.id,
      name: data.name,
      email: data.email,
      avatar: data.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.name}`,
      monthlyIncome: Number(data.monthly_income) || 0,
      monthlySavingsGoal: Number(data.monthly_savings_goal) || 0,
      currency: data.currency || 'THB',
      language: data.language || 'th',
      theme: data.theme || 'light',
      notificationsEnabled: data.notifications_enabled ?? true,
      pin: data.pin,
      createdAt: data.created_at,
    } as User;
  },

  async updateProfile(userId: string, updates: Partial<User>) {
    if (!supabase) return;
    const dbUpdates: Record<string, any> = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.email !== undefined) dbUpdates.email = updates.email;
    if (updates.monthlyIncome !== undefined) dbUpdates.monthly_income = updates.monthlyIncome;
    if (updates.monthlySavingsGoal !== undefined) dbUpdates.monthly_savings_goal = updates.monthlySavingsGoal;
    if (updates.currency !== undefined) dbUpdates.currency = updates.currency;
    if (updates.language !== undefined) dbUpdates.language = updates.language;
    if (updates.theme !== undefined) dbUpdates.theme = updates.theme;
    if (updates.notificationsEnabled !== undefined) dbUpdates.notifications_enabled = updates.notificationsEnabled;
    if (updates.pin !== undefined) dbUpdates.pin = updates.pin;

    await supabase.from('profiles').update(dbUpdates).eq('id', userId);
  },

  // Wish Items
  async getWishItems(userId: string): Promise<WishItem[]> {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('wish_items')
      .select('*, savings(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error || !data) return [];
    return data.map((row: any) => ({
      id: row.id,
      userId: row.user_id,
      name: row.item_name,
      category: row.category as Category,
      price: Number(row.price),
      savedAmount: Number(row.saved_amount),
      targetDate: row.target_date,
      priority: row.priority as Priority,
      image: row.image,
      notes: row.notes,
      createdAt: row.created_at,
      isCompleted: row.is_completed,
      completedAt: row.completed_at,
      deposits: Array.isArray(row.savings)
        ? row.savings.map((s: any) => ({
            id: s.id,
            amount: Number(s.amount),
            date: s.date,
            note: s.note,
          }))
        : [],
    }));
  },

  async createWishItem(userId: string, item: Omit<WishItem, 'id' | 'userId' | 'createdAt' | 'savedAmount'> & { initialDeposit?: number }) {
    if (!supabase) return null;
    const initialDeposit = item.initialDeposit || 0;
    const { data, error } = await supabase
      .from('wish_items')
      .insert({
        user_id: userId,
        item_name: item.name,
        price: item.price,
        saved_amount: initialDeposit,
        target_date: item.targetDate,
        priority: item.priority,
        category: item.category,
        image: item.image,
        notes: item.notes,
        is_completed: initialDeposit >= item.price,
      })
      .select()
      .single();

    if (error || !data) return null;

    if (initialDeposit > 0) {
      await supabase.from('savings').insert({
        user_id: userId,
        wish_item_id: data.id,
        amount: initialDeposit,
        date: new Date().toISOString().split('T')[0],
        note: 'เงินเริ่มต้นเป้าหมาย',
      });
    }

    return data;
  },

  async updateWishItem(itemId: string, updates: Partial<WishItem>) {
    if (!supabase) return;
    const dbUpdates: Record<string, any> = {};
    if (updates.name !== undefined) dbUpdates.item_name = updates.name;
    if (updates.price !== undefined) dbUpdates.price = updates.price;
    if (updates.savedAmount !== undefined) dbUpdates.saved_amount = updates.savedAmount;
    if (updates.targetDate !== undefined) dbUpdates.target_date = updates.targetDate;
    if (updates.priority !== undefined) dbUpdates.priority = updates.priority;
    if (updates.category !== undefined) dbUpdates.category = updates.category;
    if (updates.image !== undefined) dbUpdates.image = updates.image;
    if (updates.notes !== undefined) dbUpdates.notes = updates.notes;
    if (updates.isCompleted !== undefined) dbUpdates.is_completed = updates.isCompleted;
    if (updates.completedAt !== undefined) dbUpdates.completed_at = updates.completedAt;

    await supabase.from('wish_items').update(dbUpdates).eq('id', itemId);
  },

  async deleteWishItem(itemId: string) {
    if (!supabase) return;
    await supabase.from('wish_items').delete().eq('id', itemId);
  },

  async depositToWishItem(userId: string, itemId: string, amount: number, currentSaved: number, price: number, note?: string) {
    if (!supabase) return;
    if (!isValidUUID(itemId)) return;
    const newSaved = currentSaved + amount;
    const isCompleted = newSaved >= price;

    await supabase.from('savings').insert({
      user_id: userId,
      wish_item_id: itemId,
      amount,
      date: new Date().toISOString().split('T')[0],
      note: note || 'ออมเงินเข้าเป้าหมาย',
    });

    await supabase.from('wish_items').update({
      saved_amount: newSaved,
      is_completed: isCompleted,
      completed_at: isCompleted ? new Date().toISOString().split('T')[0] : null,
    }).eq('id', itemId);
  },

  // Transactions
  async getTransactions(userId: string): Promise<Transaction[]> {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (error || !data) return [];
    return data.map((t: any) => ({
      id: t.id,
      userId: t.user_id,
      amount: Number(t.amount),
      type: t.type,
      category: t.category as Category,
      date: t.date,
      note: t.note,
      wishItemId: t.wish_item_id,
    }));
  },

  async createTransaction(userId: string, tx: Omit<Transaction, 'id' | 'userId'>) {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('transactions')
      .insert({
        user_id: userId,
        amount: tx.amount,
        type: tx.type,
        category: tx.category,
        date: tx.date,
        note: tx.note,
        wish_item_id: (tx.wishItemId && isValidUUID(tx.wishItemId)) ? tx.wishItemId : null,
      })
      .select()
      .single();

    if (error) {
      console.warn('Supabase createTransaction warning:', error);
      return null;
    }
    return data;
  },

  async deleteTransaction(txId: string) {
    if (!supabase) return;
    await supabase.from('transactions').delete().eq('id', txId);
  },
};
