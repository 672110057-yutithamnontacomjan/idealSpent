import { WishItem, Transaction, AISuggestion, User } from '../types';

export const formatCurrency = (amount: number, currency: User['currency'] = 'THB'): string => {
  const currencySymbols: Record<User['currency'], string> = {
    THB: '฿',
    USD: '$',
    EUR: '€',
    JPY: '¥',
    GBP: '£',
  };

  const symbol = currencySymbols[currency] || '฿';
  const formattedNumber = new Intl.NumberFormat('th-TH', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);

  return `${symbol}${formattedNumber}`;
};

export const calculateDaysRemaining = (targetDateStr: string): number => {
  const targetDate = new Date(targetDateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  targetDate.setHours(0, 0, 0, 0);

  const diffTime = targetDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(diffDays, 0);
};

export const calculateRequiredSavings = (item: WishItem) => {
  const remainingAmount = Math.max(item.price - item.savedAmount, 0);
  const daysRemaining = calculateDaysRemaining(item.targetDate);
  
  if (remainingAmount <= 0) {
    return {
      remainingAmount: 0,
      daysRemaining: 0,
      dailyRequired: 0,
      monthlyRequired: 0,
      percentage: 100,
      isCompleted: true,
    };
  }

  const days = Math.max(daysRemaining, 1);
  const months = Math.max(days / 30, 0.1);

  const dailyRequired = remainingAmount / days;
  const monthlyRequired = remainingAmount / months;
  const percentage = Math.min(Math.round((item.savedAmount / item.price) * 100), 100);

  return {
    remainingAmount,
    daysRemaining,
    dailyRequired: Math.round(dailyRequired),
    monthlyRequired: Math.round(monthlyRequired),
    percentage,
    isCompleted: percentage >= 100,
  };
};

export const calculateEstimatedDate = (item: WishItem, monthlySavingPace: number): string => {
  const remaining = item.price - item.savedAmount;
  if (remaining <= 0) return 'บรรลุเป้าหมายแล้ว';
  if (monthlySavingPace <= 0) return 'ยังไม่มีข้อมูลการออม';

  const monthsNeeded = remaining / monthlySavingPace;
  const daysNeeded = Math.ceil(monthsNeeded * 30);

  const estDate = new Date();
  estDate.setDate(estDate.getDate() + daysNeeded);

  return estDate.toISOString().split('T')[0];
};

export const generateAISuggestions = (
  wishItems: WishItem[],
  transactions: Transaction[],
  _user: User
): AISuggestion[] => {
  const suggestions: AISuggestion[] = [];
  const activeItems = wishItems.filter(i => (i.savedAmount < i.price) && !i.isCompleted);
  
  // Calculate expenses by category for the last 30 days
  const categoryExpenses: Record<string, number> = {};
  let totalExpense = 0;
  
  transactions.forEach(t => {
    if (t.type === 'expense') {
      categoryExpenses[t.category] = (categoryExpenses[t.category] || 0) + t.amount;
      totalExpense += t.amount;
    }
  });

  // 1. High priority item boost suggestion
  const topPriorityItem = activeItems.find(i => i.priority === 'high') || activeItems[0];
  if (topPriorityItem) {
    const remaining = topPriorityItem.price - topPriorityItem.savedAmount;
    const daysLeft = calculateDaysRemaining(topPriorityItem.targetDate);
    
    // Suggest 50-100 THB daily cut
    const dailyCut = 50;
    const daysSaved = Math.round((remaining / ((remaining / Math.max(daysLeft, 30)) + dailyCut)) * (dailyCut / 50) * 12);
    
    suggestions.push({
      id: 'sug-1',
      title: `เร่งเป้าหมาย "${topPriorityItem.name}" ให้ถึงไวกว่าเดิม`,
      description: `หากลดค่าอาหารและเครื่องดื่มลงวันละ ฿50 คุณจะสามารถซื้อ "${topPriorityItem.name}" ได้เร็วขึ้นกว่าเดิมถึง ${Math.max(daysSaved, 14)} วัน!`,
      type: 'saving_opportunity',
      targetWishItemId: topPriorityItem.id,
      potentialDaysSaved: Math.max(daysSaved, 14),
      potentialAmountSaved: 1500,
      category: 'Food',
    });
  }

  // 2. Category expense analysis suggestion
  const foodExpense = categoryExpenses['Food'] || 0;
  if (foodExpense > 4000 && activeItems.length > 0) {
    suggestions.push({
      id: 'sug-2',
      title: 'โอกาสประหยัดจากหมวดอาหาร & เครื่องดื่ม',
      description: `เดือนนี้คุณใช้จ่ายค่าอาหารไป ฿${foodExpense.toLocaleString()} หากปรับลดการสั่งเดลิเวอรี่สัปดาห์ละ 2 มื้อ จะประหยัดได้เพิ่ม ฿1,200/เดือน`,
      type: 'tip',
      category: 'Food',
      potentialAmountSaved: 1200,
    });
  }

  // 3. Shopping category check
  const shoppingExpense = categoryExpenses['Shopping'] || 0;
  if (shoppingExpense > 0 && totalExpense > 0 && (shoppingExpense / totalExpense) > 0.25) {
    const targetItem = activeItems[0];
    suggestions.push({
      id: 'sug-3',
      title: 'ลดการช้อปปิ้งที่ไม่จำเป็นเพื่อเป้าหมายหลัก',
      description: `ค่าใช้จ่ายหมวด Shopping คิดเป็น ${Math.round((shoppingExpense / totalExpense) * 100)}% ของรายจ่ายทั้งหมด การชะลอการซื้อของฟุ่มเฟือยลง 15% จะเพิ่มเงินออมได้ทันที ฿${Math.round(shoppingExpense * 0.15).toLocaleString()}`,
      type: 'warning',
      category: 'Shopping',
      potentialAmountSaved: Math.round(shoppingExpense * 0.15),
      targetWishItemId: targetItem?.id,
    });
  }

  // 4. Milestone proximity encouragement
  const nearItem = activeItems.find(i => (i.savedAmount / i.price) >= 0.7);
  if (nearItem) {
    const pct = Math.round((nearItem.savedAmount / nearItem.price) * 100);
    const need = nearItem.price - nearItem.savedAmount;
    suggestions.push({
      id: 'sug-4',
      title: `ใกล้ความจริงแล้ว! "${nearItem.name}" สะสมไปแล้ว ${pct}%`,
      description: `เหลืออีกเพียง ฿${need.toLocaleString()} คุณก็จะได้รับของขวัญชิ้นนี้แล้ว อดใจอีกนิดเดียว!`,
      type: 'milestone',
      targetWishItemId: nearItem.id,
    });
  }

  return suggestions;
};
