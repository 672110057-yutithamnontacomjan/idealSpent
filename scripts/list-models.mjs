import fs from 'node:fs';
import path from 'node:path';

// Load .env manually to avoid extra dependencies
function loadEnv() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return {};
  const content = fs.readFileSync(envPath, 'utf-8');
  const env = {};
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx !== -1) {
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim();
      env[key] = val;
    }
  }
  return env;
}

const env = loadEnv();
const apiKey = process.env.GEMINI_API_KEY || env.GEMINI_API_KEY;

if (!apiKey) {
  console.error('❌ Error: GEMINI_API_KEY not found in .env or environment variables.');
  process.exit(1);
}

console.log(`🔍 Checking available Gemini models with API key: ${apiKey.slice(0, 8)}...`);

async function listModels() {
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
  try {
    const res = await fetch(url);
    if (!res.ok) {
      const errText = await res.text();
      console.error(`❌ HTTP Error ${res.status} (${res.statusText}):\n${errText}`);
      if (res.status === 400 || res.status === 403) {
        console.error('👉 Hint: Please verify that your API key is valid and has permission to call Generative Language API.');
      }
      return;
    }

    const data = await res.json();
    const models = data.models || [];
    console.log(`\n✅ Found ${models.length} models:\n`);
    
    // Filter models supporting generateContent
    const contentModels = models.filter(m => 
      m.supportedGenerationMethods && m.supportedGenerationMethods.includes('generateContent')
    );

    console.log('📌 Models supporting "generateContent":');
    contentModels.forEach(m => {
      const name = m.name.replace('models/', '');
      console.log(` - ${name} (${m.displayName || ''})`);
    });

    console.log('\n📌 Other available models:');
    models.filter(m => !contentModels.includes(m)).forEach(m => {
      const name = m.name.replace('models/', '');
      console.log(` - ${name} [Methods: ${(m.supportedGenerationMethods || []).join(', ')}]`);
    });

  } catch (err) {
    console.error('❌ Network or request error:', err.message);
  }
}

listModels();
