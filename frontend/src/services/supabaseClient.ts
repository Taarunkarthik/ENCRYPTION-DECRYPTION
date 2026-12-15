import { createClient } from '@supabase/supabase-js';
import { getRuntimeConfig } from '../config/runtimeConfig';

const { supabaseUrl, supabaseAnonKey } = getRuntimeConfig();
export const hasSupabaseConfig = Boolean(supabaseUrl && supabaseAnonKey);

if (!hasSupabaseConfig) {
  console.warn('Supabase is not configured. Sign-in and cloud file storage are unavailable until VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set.');
}

// Keep the workspace shell usable when someone starts the frontend before configuring
// Supabase. Auth calls will fail with a clear setup message instead of crashing at import.
const clientUrl = supabaseUrl || 'https://unconfigured.supabase.co';
const clientKey = supabaseAnonKey || 'unconfigured-anon-key';
const projectRef = new URL(clientUrl).hostname.split('.')[0] || 'unconfigured';

export const supabase = createClient(clientUrl, clientKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    // Disable navigator locks to prevent the "NavigatorLockAcquireTimeoutError"
    // which happens when multiple tabs or concurrent requests compete for the same storage lock.
    storageKey: `sb-${projectRef}-auth-token`,
    flowType: 'pkce'
  }
});
