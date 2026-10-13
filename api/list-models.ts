export async function proxyListModels(customApiKey?: string) {
  const apiKey = (customApiKey || process.env.GEMINI_API_KEY || '').trim();

  if (!apiKey) {
    return {
      success: false as const,
      error: {
        type: 'NO_API_KEY',
        code: 401,
        message: 'ยังไม่ได้ระบุ GEMINI_API_KEY บนเซิร์ฟเวอร์',
      },
    };
  }

  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    if (!res.ok) {
      const errJson: any = await res.json().catch(() => ({}));
      return {
        success: false as const,
        error: {
          code: res.status,
          message: errJson?.error?.message || res.statusText,
        },
      };
    }

    const data = await res.json();
    return { success: true as const, data };
  } catch (err: any) {
    return {
      success: false as const,
      error: {
        code: 0,
        message: err?.message || String(err),
      },
    };
  }
}

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-gemini-api-key');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const customKey = (req.headers && (req.headers['x-gemini-api-key'] || req.headers['X-Gemini-Api-Key'])) as string | undefined;
  const result = await proxyListModels(customKey);

  res.setHeader('Content-Type', 'application/json');
  if (!result.success) {
    res.statusCode = result.error?.code || 500;
    res.end(JSON.stringify({ error: result.error }));
    return;
  }

  res.statusCode = 200;
  res.end(JSON.stringify(result.data));
}
