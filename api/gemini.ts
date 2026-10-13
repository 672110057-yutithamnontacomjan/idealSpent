import { proxyGenerateContent } from './_geminiService.ts';

export default async function handler(req: any, res: any) {
  // Set CORS headers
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
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        body = {};
      }
    }

    const customKey = req.headers['x-gemini-api-key'] as string | undefined;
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
        details: err.message,
      },
    }));
  }
}
