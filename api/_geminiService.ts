export interface GeminiErrorResponse {
  type: 'MODEL_NOT_FOUND' | 'INVALID_API_KEY' | 'QUOTA_EXCEEDED' | 'SERVICE_UNAVAILABLE' | 'API_ERROR' | 'NO_API_KEY';
  code: number;
  message: string;
  details?: string;
  modelAttempted?: string;
}

export const getGeminiModelConfig = (): string => {
  return process.env.GEMINI_MODEL || 'gemini-2.5-flash';
};

export const getGeminiApiKey = (customKey?: string): string => {
  return (customKey || process.env.GEMINI_API_KEY || '').trim();
};

export const classifyGeminiError = (status: number, rawMessage: string, model: string): GeminiErrorResponse => {
  const msgLower = rawMessage.toLowerCase();

  // Model not found or deprecated
  if (
    status === 404 ||
    msgLower.includes('not found') ||
    msgLower.includes('no longer available') ||
    msgLower.includes('not supported for generatecontent')
  ) {
    return {
      type: 'MODEL_NOT_FOUND',
      code: status,
      modelAttempted: model,
      message: `❌ ไม่พบโมเดล "${model}" หรือโมเดลนี้ไม่รองรับบน Gemini API (v1beta)\n\nกรุณาเปลี่ยนโมเดลในไฟล์ .env (\`GEMINI_MODEL=gemini-3.5-flash\`) หรือเรียกดูโมเดลที่ใช้งานได้จาก /api/list-models`,
      details: rawMessage,
    };
  }

  // Invalid API key
  if (
    status === 400 && msgLower.includes('api key') ||
    status === 403 ||
    msgLower.includes('api_key_invalid') ||
    msgLower.includes('permission_denied')
  ) {
    return {
      type: 'INVALID_API_KEY',
      code: status,
      modelAttempted: model,
      message: `❌ Google AI Studio API Key ไม่ถูกต้อง หรือไม่มีสิทธิ์เข้าถึง (HTTP ${status})\n\nกรุณาตรวจสอบว่า API Key ใน .env (\`GEMINI_API_KEY\`) ถูกต้องและยังเปิดใช้งานใน Google AI Studio`,
      details: rawMessage,
    };
  }

  // Quota exceeded
  if (
    status === 429 ||
    msgLower.includes('resource_exhausted') ||
    msgLower.includes('quota') ||
    msgLower.includes('too many requests')
  ) {
    return {
      type: 'QUOTA_EXCEEDED',
      code: status,
      modelAttempted: model,
      message: `⏳ โควต้าการใช้งาน Gemini API เต็มแล้วชั่วคราว (HTTP 429 Quota Exceeded)\n\nกรุณารอสักครู่แล้วลองส่งข้อความใหม่อีกครั้ง หรือตรวจสอบขีดจำกัดโควต้าใน Google AI Studio Console`,
      details: rawMessage,
    };
  }

  // Service overloaded / temporary outage
  if (status === 503 || msgLower.includes('high demand') || status === 500) {
    return {
      type: 'SERVICE_UNAVAILABLE',
      code: status,
      modelAttempted: model,
      message: `⚠️ โมเดล "${model}" กำลังมีผู้ใช้งานหนาแน่นหรือเซิร์ฟเวอร์ Google ไม่พร้อมชั่วคราว (HTTP ${status})\n\nระบบพยายามสลับไปยังโมเดลสำรองให้อัตโนมัติ`,
      details: rawMessage,
    };
  }

  // Generic API error
  return {
    type: 'API_ERROR',
    code: status,
    modelAttempted: model,
    message: `❌ การเรียกใช้ Gemini API ขัดข้อง (HTTP ${status}): ${rawMessage}`,
    details: rawMessage,
  };
};

/**
 * Executes a generateContent request through candidate models with fallback
 */
export async function proxyGenerateContent(
  payload: {
    contents: any[];
    systemInstruction?: any;
    generationConfig?: any;
    model?: string;
  },
  customApiKey?: string
): Promise<{ success: true; data: any; modelUsed: string; fallbackUsed: boolean } | { success: false; error: GeminiErrorResponse }> {
  const apiKey = getGeminiApiKey(customApiKey);

  if (!apiKey) {
    return {
      success: false,
      error: {
        type: 'NO_API_KEY',
        code: 401,
        message: '⚠️ ยังไม่ได้กำหนดค่า GEMINI_API_KEY บนเซิร์ฟเวอร์ กรุณาระบุในไฟล์ .env',
      },
    };
  }

  const primaryModel = payload.model || getGeminiModelConfig();
  // Construct sequence of models to try
  const candidateModels = [primaryModel, 'gemini-3.5-flash', 'gemini-3.8-flash'].filter(
    (m, i, arr) => arr.indexOf(m) === i
  );

  let lastClassifiedError: GeminiErrorResponse | null = null;

  for (const currentModel of candidateModels) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${currentModel}:generateContent?key=${apiKey}`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: payload.contents,
          systemInstruction: payload.systemInstruction,
          generationConfig: payload.generationConfig,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        return {
          success: true,
          data,
          modelUsed: currentModel,
          fallbackUsed: currentModel !== primaryModel,
        };
      }

      const errJson: any = await res.json().catch(() => ({}));
      const rawMsg = errJson?.error?.message || `HTTP ${res.status}`;
      const classified = classifyGeminiError(res.status, rawMsg, currentModel);
      lastClassifiedError = classified;

      console.warn(`[Gemini Proxy] Model "${currentModel}" failed (${res.status}): ${rawMsg}`);

      // If it's an invalid API key, trying another model won't help
      if (classified.type === 'INVALID_API_KEY') {
        return { success: false, error: classified };
      }

      // If quota exceeded, no need to bombard other models
      if (classified.type === 'QUOTA_EXCEEDED') {
        return { success: false, error: classified };
      }

      // If model not found or service unavailable, try next fallback model
    } catch (netErr: any) {
      console.error(`[Gemini Proxy] Network error calling "${currentModel}":`, netErr.message);
      lastClassifiedError = {
        type: 'API_ERROR',
        code: 0,
        modelAttempted: currentModel,
        message: `❌ การเชื่อมต่อไปยัง Google AI Studio ขัดข้อง: ${netErr.message}`,
        details: netErr.message,
      };
    }
  }

  return {
    success: false,
    error: lastClassifiedError || {
      type: 'API_ERROR',
      code: 500,
      message: '❌ ไม่สามารถเชื่อมต่อกับบริการ Gemini ได้',
    },
  };
}

/**
 * Fetch supported models using ListModels API
 */
export async function proxyListModels(customApiKey?: string): Promise<{ success: boolean; data?: any; error?: any }> {
  const apiKey = getGeminiApiKey(customApiKey);

  if (!apiKey) {
    return {
      success: false,
      error: {
        type: 'NO_API_KEY',
        code: 401,
        message: 'ยังไม่ได้ระบุ GEMINI_API_KEY',
      },
    };
  }

  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    if (!res.ok) {
      const errJson: any = await res.json().catch(() => ({}));
      return {
        success: false,
        error: {
          code: res.status,
          message: errJson?.error?.message || res.statusText,
        },
      };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (err: any) {
    return {
      success: false,
      error: {
        code: 0,
        message: err.message,
      },
    };
  }
}
