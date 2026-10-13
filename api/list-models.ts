import { proxyListModels } from './_geminiService.ts';

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-gemini-api-key');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const customKey = req.headers['x-gemini-api-key'] as string | undefined;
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
