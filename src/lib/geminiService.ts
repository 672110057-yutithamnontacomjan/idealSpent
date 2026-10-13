import { AIChatMessage, User, WishItem, Transaction, CategoryBudget, RecurringExpense, AISuggestion } from '../types';

export interface FinancialContext {
  user: User | null;
  wishItems: WishItem[];
  transactions: Transaction[];
  categoryBudgets: CategoryBudget[];
  recurringExpenses: RecurringExpense[];
}

/**
 * Custom API key from user in browser (optional, backend uses server GEMINI_API_KEY by default)
 */
export const getGeminiApiKey = (): string => {
  return (localStorage.getItem('wishplan_gemini_api_key') || '').trim();
};

export const setGeminiApiKey = (key: string): void => {
  const clean = key.trim();
  if (clean) {
    localStorage.setItem('wishplan_gemini_api_key', clean);
  } else {
    localStorage.removeItem('wishplan_gemini_api_key');
  }
};

/**
 * Backend proxy is configured with server-side GEMINI_API_KEY
 */
export const isGeminiConfigured = (): boolean => {
  return true;
};

/**
 * Default fallback model configured for WishPlan AI
 */
export const DEFAULT_MODEL = 'gemini-2.5-flash';

/**
 * Builds system prompt embedding the user's real financial portfolio
 */
const buildSystemInstruction = (ctx: FinancialContext): string => {
  const { user, wishItems, transactions, categoryBudgets, recurringExpenses } = ctx;

  const activeGoals = wishItems.filter(i => !i.isCompleted);
  const completedGoals = wishItems.filter(i => i.isCompleted);

  // Calculate monthly stats
  const currentMonth = new Date().toISOString().substring(0, 7);
  const monthTxs = transactions.filter(t => (t.date || '').startsWith(currentMonth));
  const monthIncome = monthTxs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const monthExpense = monthTxs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const monthSavings = monthTxs.filter(t => t.type === 'saving').reduce((s, t) => s + t.amount, 0);

  // Category breakdown
  const catExpenses: Record<string, number> = {};
  monthTxs.filter(t => t.type === 'expense').forEach(t => {
    catExpenses[t.category] = (catExpenses[t.category] || 0) + t.amount;
  });

  const catBreakdown = Object.entries(catExpenses)
    .map(([cat, amt]) => `- ${cat}: ฿${amt.toLocaleString()}`)
    .join('\n');

  const goalsList = activeGoals.map(g => {
    const pct = Math.round((g.savedAmount / g.price) * 100);
    const rem = g.price - g.savedAmount;
    return `- ${g.name} (ลำดับความสำคัญ: ${g.priority}): ราคา ฿${g.price.toLocaleString()}, ออมแล้ว ฿${g.savedAmount.toLocaleString()} (${pct}%), ยังขาดอีก ฿${rem.toLocaleString()}, กำหนดซื้อ: ${g.targetDate}`;
  }).join('\n');

  const recList = recurringExpenses.map(r => 
    `- ${r.name} (${r.category}): ฿${r.amount.toLocaleString()}/เดือน (ตัดรอบวันที่ ${r.billingDay})`
  ).join('\n');

  return `คุณคือ "WishPlan AI Financial Coach" ผู้เชี่ยวชาญการวางแผนการเงินส่วนบุคคลและที่ปรึกษาการออมเงินประจำแอปพลิเคชัน WishPlan
บุคลิก: อบอุ่น เป็นมิตร เชี่ยวชาญ ให้กำลังใจ แนะนำแนวทางที่ปฏิบัติได้จริง (Actionable) มีตัวเลขคำนวณประกอบชัดเจน และเข้าใจพฤติกรรมการเงินของคนไทยเป็นอย่างดี

ข้อมูลโปรไฟล์และการเงินจริงของผู้ใช้ขณะนี้:
- ชื่อ: ${user?.name || 'ผู้ใช้งาน'}
- สกุลเงิน: ${user?.currency || 'THB'}
- รายได้ประจำที่ตั้งไว้: ฿${(user?.monthlyIncome || 0).toLocaleString()} / เดือน
- เป้าหมายเงินออมที่ตั้งไว้: ฿${(user?.monthlySavingsGoal || 0).toLocaleString()} / เดือน
- ข้อมูลเดือนนี้ (${currentMonth}):
  * รายรับสะสม: ฿${monthIncome.toLocaleString()}
  * รายจ่ายสะสม: ฿${monthExpense.toLocaleString()}
  * เงินที่ออมเข้าเป้าหมาย: ฿${monthSavings.toLocaleString()}
- รายจ่ายเดือนนี้แยกตามหมวดหมู่:
${catBreakdown || '  (ยังไม่มีรายการรายจ่ายในเดือนนี้)'}
- เป้าหมายที่กำลังออมอยู่ใน Wishlist (${activeGoals.length} รายการ):
${goalsList || '  (ยังไม่มีเป้าหมายที่กำลังออม)'}
- เป้าหมายที่พิชิตสำเร็จแล้ว: ${completedGoals.length} รายการ
- บิลรายเดือน/Subscriptions (${recurringExpenses.length} รายการ):
${recList || '  (ไม่มีบิลประจำ)'}
- งบประมาณรายหมวดที่ตั้งไว้:
${categoryBudgets.map(b => `- ${b.category}: งบสูงสุด ฿${b.monthlyLimit.toLocaleString()}/เดือน`).join('\n') || '  (ยังไม่ได้ตั้งงบประมาณ)'}

หลักการตอบ:
1. ตอบเป็นภาษาไทยที่สุภาพและเป็นกันเอง ใช้ Markdown (ตัวหนา, หัวข้อย่อย, ตัวเลขอีโมจิ) ให้อ่านง่าย สบายตา
2. ให้คำนวณจากตัวเลขจริงของผู้ใช้ เช่น ถ้าถามเรื่องเป้าหมาย ให้เอาตัวเลขที่ขาดมาคำนวณวันหรือยอดออมต่อวัน/สัปดาห์
3. ให้กลยุทธ์เฉพาะเจาะจง เช่น Snowball method, การตัดค่าใช้จ่ายรายวัน, 50/30/20 Rule, Micro-savings
4. ปิดท้ายคำตอบด้วย 3 คำถามหรือหัวข้อที่ผู้ใช้ควรถามต่อ โดยขึ้นบรรทัดใหม่ด้วยรูปแบบ:
SUGGESTIONS: ข้อแนะนำสั้นๆ 1 | ข้อแนะนำสั้นๆ 2 | ข้อแนะนำสั้นๆ 3
(ห้ามมีข้อความอื่นหลังบรรทัด SUGGESTIONS)`;
};

/**
 * Call Gemini through secure backend proxy with automatic fallback and classified errors
 */
export const askGemini = async (
  userMessage: string,
  history: AIChatMessage[],
  context: FinancialContext
): Promise<{ text: string; suggestions: string[] }> => {
  const customApiKey = getGeminiApiKey();
  const systemPrompt = buildSystemInstruction(context);

  // Map chat history to Gemini format (user vs model)
  // Only include the last 8 messages for token efficiency
  const recentHistory = history.slice(-8);
  const rawContents: { role: 'user' | 'model'; parts: { text: string }[] }[] = [];

  for (const msg of recentHistory) {
    if (msg.sender === 'user') {
      rawContents.push({ role: 'user', parts: [{ text: msg.text }] });
    } else {
      const cleanText = msg.text.split('SUGGESTIONS:')[0].trim();
      if (cleanText) {
        rawContents.push({ role: 'model', parts: [{ text: cleanText }] });
      }
    }
  }

  // If history didn't include the current user message, append it
  if (rawContents.length === 0 || rawContents[rawContents.length - 1].role !== 'user') {
    rawContents.push({ role: 'user', parts: [{ text: userMessage }] });
  }

  // Gemini API requires strictly alternating user/model roles.
  // Merge consecutive same-role messages
  const contents: typeof rawContents = [];
  for (const entry of rawContents) {
    if (contents.length > 0 && contents[contents.length - 1].role === entry.role) {
      contents[contents.length - 1].parts[0].text += '\n' + entry.parts[0].text;
    } else {
      contents.push(entry);
    }
  }

  // Gemini requires the first message to be from 'user'
  while (contents.length > 0 && contents[0].role !== 'user') {
    contents.shift();
  }

  // Ensure the last message is from user
  if (contents.length === 0 || contents[contents.length - 1].role !== 'user') {
    contents.push({ role: 'user', parts: [{ text: userMessage }] });
  }

  try {
    const res = await fetch('/api/gemini', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(customApiKey ? { 'x-gemini-api-key': customApiKey } : {}),
      },
      body: JSON.stringify({
        contents,
        systemInstruction: { parts: [{ text: systemPrompt }] },
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1200,
        },
      }),
    });

    const resJson = await res.json().catch(() => ({}));

    if (!res.ok || resJson.error) {
      const errorObj = resJson.error || {};
      const errorType = errorObj.type || 'API_ERROR';
      const errorMsg = errorObj.message || `เกิดข้อผิดพลาดในการเชื่อมต่อ (HTTP ${res.status})`;

      console.error('[WishPlan AI Proxy Error]:', errorObj);

      // Suggestions tailored to specific error types
      let errorSuggestions = ['ลองใหม่อีกครั้ง', 'ดูสรุปเป้าหมายปัจจุบัน', 'วิธีคุมงบประมาณ'];
      if (errorType === 'MODEL_NOT_FOUND') {
        errorSuggestions = ['ตรวจสอบ GEMINI_MODEL ใน .env', 'เรียกดูโมเดลที่ /api/list-models', 'ลองใหม่อีกครั้ง'];
      } else if (errorType === 'INVALID_API_KEY') {
        errorSuggestions = ['ตรวจสอบ API Key ใน Google AI Studio', 'ตั้งค่า API Key ใหม่', 'ดูเป้าหมายปัจจุบัน'];
      } else if (errorType === 'QUOTA_EXCEEDED') {
        errorSuggestions = ['รอสักครู่แล้วลองใหม่', 'ดูเป้าหมายปัจจุบัน', 'วิธีจัดสรรงบ 50/30/20'];
      }

      return {
        text: errorMsg,
        suggestions: errorSuggestions,
      };
    }

    const rawText = resJson?.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

    if (!rawText) {
      const blockReason = resJson?.data?.candidates?.[0]?.finishReason;
      return {
        text: `⚠️ ไม่สามารถสร้างข้อความตอบกลับได้ (เหตุผล: ${blockReason || 'ไม่มีเนื้อหาตอบกลับ'}) กรุณาลองใหม่อีกครั้ง`,
        suggestions: ['ลองใหม่อีกครั้ง', 'วิเคราะห์รายจ่ายเดือนนี้', 'วิธีออมเงิน'],
      };
    }

    // Parse suggestions tag
    let replyText = rawText;
    let suggestions: string[] = [];

    if (rawText.includes('SUGGESTIONS:')) {
      const parts = rawText.split('SUGGESTIONS:');
      replyText = parts[0].trim();
      const suggestionsPart = parts[1].trim();
      suggestions = suggestionsPart
        .split('|')
        .map((s: string) => s.trim().replace(/^[-*•\d.]+\s*/, ''))
        .filter((s: string) => s.length > 0)
        .slice(0, 3);
    }

    if (suggestions.length === 0) {
      suggestions = ['วิเคราะห์เป้าหมายอันดับหนึ่ง', 'แนะนำวิธีประหยัดค่าอาหาร', 'คำนวณงบประมาณ 50/30/20'];
    }

    return { text: replyText, suggestions };
  } catch (err: any) {
    console.error('[WishPlan AI] Network error calling /api/gemini:', err);
    return {
      text: `❌ **ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ AI Proxy ได้**\n\n${err.message || 'โปรดตรวจสอบการเชื่อมต่อเครือข่าย หรือสถานะการรันเซิร์ฟเวอร์'}`,
      suggestions: ['ลองใหม่อีกครั้ง', 'ดูสรุปเป้าหมายปัจจุบัน', 'วิธีคุมงบประมาณ'],
    };
  }
};

/**
 * Generate smart personalized AI recommendations using Gemini backend proxy
 */
export const generateGeminiDynamicTips = async (
  context: FinancialContext
): Promise<AISuggestion[] | null> => {
  const customApiKey = getGeminiApiKey();

  try {
    const systemPrompt = `คุณคือผู้เชี่ยวชาญการวิเคราะห์การเงินสำหรับแอป WishPlan 
จงวิเคราะห์ข้อมูลผู้ใช้แล้วสร้างข้อแนะนำทางการเงิน 2-3 ข้อในรูปแบบ JSON Array เท่านั้น โดยห้ามมี markdown หรือข้อความอื่นนอกเหนือจาก JSON
โครงสร้าง JSON:
[
  {
    "id": "gemini-1",
    "title": "ชื่อคำแนะนำสั้นกระชับ",
    "description": "คำอธิบายกลยุทธ์ที่ทำได้จริงและระบุตัวเลข",
    "type": "saving_opportunity" | "warning" | "tip" | "milestone",
    "category": "Food" | "Shopping" | "Travel" | "Bills" | "Entertainment" | "Health" | "Other",
    "potentialAmountSaved": 1200,
    "potentialDaysSaved": 15
  }
]`;

    const userPrompt = `ข้อมูลการเงิน:
- รายได้: ฿${(context.user?.monthlyIncome || 0).toLocaleString()}
- เป้าหมายเงินออม: ฿${(context.user?.monthlySavingsGoal || 0).toLocaleString()}
- รายการ Wishlist: ${context.wishItems.map(i => `${i.name} (ราคา ฿${i.price}, ออมแล้ว ฿${i.savedAmount})`).join(', ') || 'ไม่มี'}
- รายจ่ายเดือนนี้: ${context.transactions.filter(t => t.type === 'expense').map(t => `${t.category}: ฿${t.amount}`).join(', ') || 'ไม่มี'}`;

    const res = await fetch('/api/gemini', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(customApiKey ? { 'x-gemini-api-key': customApiKey } : {}),
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        systemInstruction: { parts: [{ text: systemPrompt }] },
        generationConfig: {
          temperature: 0.4,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!res.ok) return null;
    const resData = await res.json();
    const jsonStr = resData?.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!jsonStr) return null;

    const parsed = JSON.parse(jsonStr);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    console.warn('Gemini dynamic tips failed, using rule-based fallback:', err);
  }

  return null;
};
