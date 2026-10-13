function getGeminiModelConfig(): string {
  return process.env.GEMINI_MODEL || 'gemini-2.5-flash';
}

function getGeminiApiKey(customKey?: string): string {
  return (customKey || process.env.GEMINI_API_KEY || '').trim();
}

function classifyGeminiError(status: number, rawMessage: string, model: string) {
  const msgLower = rawMessage.toLowerCase();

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
      message: `❌ ไม่พบโมเดล "${model}" หรือโมเดลนี้ไม่รองรับบน Gemini API (v1beta)\n\nกรุณาเปลี่ยนโมเดลใน Vercel Environment Variables (\`GEMINI_MODEL=gemini-3.5-flash\`) หรือเรียกดูโมเดลที่ใช้งานได้จาก /api/list-models`,
      details: rawMessage,
    };
  }

  if (
    (status === 400 && msgLower.includes('api key')) ||
    status === 403 ||
    msgLower.includes('api_key_invalid') ||
    msgLower.includes('permission_denied')
  ) {
    return {
      type: 'INVALID_API_KEY',
      code: status,
      modelAttempted: model,
      message: `❌ Google AI Studio API Key ไม่ถูกต้อง หรือไม่มีสิทธิ์เข้าถึง (HTTP ${status})\n\nกรุณาตรวจสอบว่า API Key ใน Vercel Environment Variables (\`GEMINI_API_KEY\`) ถูกต้องและยังเปิดใช้งานใน Google AI Studio`,
      details: rawMessage,
    };
  }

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

  if (status === 503 || msgLower.includes('high demand') || status === 500) {
    return {
      type: 'SERVICE_UNAVAILABLE',
      code: status,
      modelAttempted: model,
      message: `⚠️ โมเดล "${model}" กำลังมีผู้ใช้งานหนาแน่นหรือเซิร์ฟเวอร์ Google ไม่พร้อมชั่วคราว (HTTP ${status})\n\nระบบพยายามสลับไปยังโมเดลสำรองให้อัตโนมัติ`,
      details: rawMessage,
    };
  }

  return {
    type: 'API_ERROR',
    code: status,
    modelAttempted: model,
    message: `❌ การเรียกใช้ Gemini API ขัดข้อง (HTTP ${status}): ${rawMessage}`,
    details: rawMessage,
  };
}

export async function proxyGenerateContent(
  payload: {
    contents: any[];
    systemInstruction?: any;
    generationConfig?: any;
    model?: string;
  },
  customApiKey?: string
) {
  const apiKey = getGeminiApiKey(customApiKey);

  if (!apiKey) {
    return {
      success: false as const,
      error: {
        type: 'NO_API_KEY',
        code: 401,
        message: '⚠️ ยังไม่ได้กำหนดค่า GEMINI_API_KEY บนเซิร์ฟเวอร์ กรุณาระบุใน Vercel Environment Variables',
      },
    };
  }

  const primaryModel = payload.model || getGeminiModelConfig();
  const candidateModels = [primaryModel, 'gemini-3.5-flash', 'gemini-3.8-flash'].filter(
    (m, i, arr) => arr.indexOf(m) === i
  );

  let lastClassifiedError: any = null;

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
          success: true as const,
          data,
          modelUsed: currentModel,
          fallbackUsed: currentModel !== primaryModel,
        };
      }

      const errJson: any = await res.json().catch(() => ({}));
      const rawMsg = errJson?.error?.message || `HTTP ${res.status}`;
      const classified = classifyGeminiError(res.status, rawMsg, currentModel);
      lastClassifiedError = classified;

      if (classified.type === 'INVALID_API_KEY' || classified.type === 'QUOTA_EXCEEDED') {
        return { success: false as const, error: classified };
      }
    } catch (netErr: any) {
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
    success: false as const,
    error: lastClassifiedError || {
      type: 'API_ERROR',
      code: 500,
      message: '❌ ไม่สามารถเชื่อมต่อกับบริการ Gemini ได้',
    },
  };
}

async function parseBody(req: any): Promise<any> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      try { return JSON.parse(req.body); } catch { return {}; }
    }
    if (Buffer.isBuffer(req.body)) {
      try { return JSON.parse(req.body.toString('utf-8')); } catch { return {}; }
    }
    return req.body;
  }

  return new Promise((resolve) => {
    let data = '';
    req.on('data', (chunk: any) => { data += chunk; });
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}); } catch { resolve({}); }
    });
    req.on('error', () => resolve({}));
  });
}

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-gemini-api-key');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: { message: 'Method Not Allowed' } }));
    return;
  }

  try {
    const body = await parseBody(req);
    const customKey = (req.headers && (req.headers['x-gemini-api-key'] || req.headers['X-Gemini-Api-Key'])) as string | undefined;
    const result = await proxyGenerateContent(body || {}, customKey);

    res.setHeader('Content-Type', 'application/json');
    if (!result.success) {
      res.statusCode = result.error.code || 500;
      res.end(JSON.stringify({ error: result.error }));
      return;
    }

    res.statusCode = 200;
    res.end(JSON.stringify({
      data: result.data,
      modelUsed: result.modelUsed,
      fallbackUsed: result.fallbackUsed,
    }));
  } catch (err: any) {
    console.error('[API Gemini Error]:', err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({
      error: {
        type: 'API_ERROR',
        code: 500,
        message: 'Internal server error while processing Gemini request',
        details: err?.message || String(err),
      },
    }));
  }
}
