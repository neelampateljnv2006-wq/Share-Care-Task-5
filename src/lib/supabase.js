import { createClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const rawKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '').trim();

function isValidHttpUrl(value) {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const hasValidUrl = isValidHttpUrl(rawUrl);
const hasKey = rawKey.length > 0;

export let supabaseConfigError = '';
if (!rawUrl || !hasKey) {
  supabaseConfigError =
    'Supabase environment variables are missing. Add valid VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY values to .env.local.';
} else if (!hasValidUrl) {
  supabaseConfigError =
    'VITE_SUPABASE_URL in .env.local is not a valid http/https URL (expected https://<project-ref>.supabase.co).';
}

export const isSupabaseConfigured = hasValidUrl && hasKey;

if (!isSupabaseConfigured) {
  console.warn(`[Share & Care Supabase] ${supabaseConfigError}`);
}

let client = null;
if (isSupabaseConfigured) {
  try {
    client = createClient(rawUrl, rawKey);
  } catch (err) {
    supabaseConfigError = err?.message || 'Failed to initialize Supabase client.';
    console.error('[Share & Care Supabase]', supabaseConfigError);
  }
}

export const supabase = client;
