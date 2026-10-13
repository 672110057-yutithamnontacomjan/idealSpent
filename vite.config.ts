import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
// @ts-ignore
import { proxyGenerateContent } from './api/gemini.js';
// @ts-ignore
import { proxyListModels } from './api/list-models.js';

function geminiDevProxyPlugin(env: Record<string, string>): Plugin {
  return {
    name: 'gemini-dev-proxy',
    configureServer(server) {
      if (env.GEMINI_API_KEY) {
        process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
      }
      if (env.GEMINI_MODEL) {
        process.env.GEMINI_MODEL = env.GEMINI_MODEL;
      }

      server.middlewares.use((req, res, next) => {
        const url = req.url || '';
        if (url.startsWith('/api/gemini')) {
          if (req.method === 'OPTIONS') {
            res.statusCode = 204;
            res.end();
            return;
          }

          if (req.method === 'POST') {
            let rawBody = '';
            req.on('data', chunk => { rawBody += chunk; });
            req.on('end', async () => {
              try {
                const body = rawBody ? JSON.parse(rawBody) : {};
                const customKey = req.headers['x-gemini-api-key'] as string | undefined;
                const result = await proxyGenerateContent(body, customKey);
                res.setHeader('Content-Type', 'application/json');
                if (!result.success) {
                  res.statusCode = result.error.code || 500;
                  res.end(JSON.stringify({ error: result.error }));
                } else {
                  res.statusCode = 200;
                  res.end(JSON.stringify({
                    data: result.data,
                    modelUsed: result.modelUsed,
                    fallbackUsed: result.fallbackUsed,
                  }));
                }
              } catch (err: any) {
                res.statusCode = 500;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: { code: 500, message: err.message } }));
              }
            });
            return;
          }
        }

        if (url.startsWith('/api/list-models')) {
          (async () => {
            const customKey = req.headers['x-gemini-api-key'] as string | undefined;
            const result = await proxyListModels(customKey);
            res.setHeader('Content-Type', 'application/json');
            if (!result.success) {
              res.statusCode = result.error?.code || 500;
              res.end(JSON.stringify({ error: result.error }));
            } else {
              res.statusCode = 200;
              res.end(JSON.stringify(result.data));
            }
          })();
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), tailwindcss(), geminiDevProxyPlugin(env)],
    server: {
      host: true,
      port: 5173,
    },
  };
});
