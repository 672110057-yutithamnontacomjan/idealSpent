import { createClient, SupabaseClient } from '@supabase/supabase-js';

export const DEFAULT_SUPABASE_URL = 'https://pbqhekmmviruhiamhmrn.supabase.co';
export const DEFAULT_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBicWhla21tdmlydWhpYW1obXJuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAwODE0NTksImV4cCI6MjEwNTY1NzQ1OX0.Fd1if685fxZGAmX56scXZA5iD8fe3Bel1Jfi5sdBn70';

export const isValidSupabaseKey = (key: string): boolean => {
  if (!key) return false;
  const trimmed = key.trim();
  return (
    (trimmed.startsWith('eyJ') && trimmed.split('.').length === 3) ||
    trimmed.startsWith('sb_publishable_')
  );
};

// Automatic cleanup: if browser localStorage contains obsolete URL or key from other projects, clear it!
try {
  const storedUrl = localStorage.getItem('wishplan_supabase_url');
  if (storedUrl && !storedUrl.includes('pbqhekmmviruhiamhmrn')) {
    localStorage.removeItem('wishplan_supabase_url');
    localStorage.removeItem('wishplan_supabase_anon_key');
  }
} catch {}

const getInitialUrl = () => {
  const envUrl = import.meta.env.VITE_SUPABASE_URL;
  if (envUrl && envUrl.trim().startsWith('http')) return envUrl.trim();

  const stored = localStorage.getItem('wishplan_supabase_url');
  if (stored && stored.includes('pbqhekmmviruhiamhmrn')) return stored.trim();

  return DEFAULT_SUPABASE_URL;
};

const getInitialKey = () => {
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (envKey && isValidSupabaseKey(envKey)) return envKey.trim();

  const stored = localStorage.getItem('wishplan_supabase_anon_key');
  if (stored && isValidSupabaseKey(stored)) return stored.trim();

  return DEFAULT_SUPABASE_ANON_KEY;
};

export let supabaseUrl = getInitialUrl();
export let supabaseAnonKey = getInitialKey();

export let isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseAnonKey && isValidSupabaseKey(supabaseAnonKey)
);

export let supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export const configureSupabase = (url: string, anonKey: string) => {
  localStorage.setItem('wishplan_supabase_url', url);
  localStorage.setItem('wishplan_supabase_anon_key', anonKey);
  supabaseUrl = url;
  supabaseAnonKey = anonKey;
  isSupabaseConfigured = Boolean(url && anonKey && isValidSupabaseKey(anonKey));
  if (isSupabaseConfigured) {
    supabase = createClient(url, anonKey);
  }
  return isSupabaseConfigured;
};

export const resetSupabaseConfig = () => {
  localStorage.removeItem('wishplan_supabase_url');
  localStorage.removeItem('wishplan_supabase_anon_key');
  supabaseUrl = DEFAULT_SUPABASE_URL;
  supabaseAnonKey = DEFAULT_SUPABASE_ANON_KEY;
  isSupabaseConfigured = true;
  supabase = createClient(supabaseUrl, supabaseAnonKey);
  return { url: supabaseUrl, anonKey: supabaseAnonKey };
};
