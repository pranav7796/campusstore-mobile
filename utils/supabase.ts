import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Expo copies EXPO_PUBLIC_* values from .env into the app when it bundles it.
// They must be written exactly like this (process.env.NAME) or Expo can't find them.
// Only the PUBLISHABLE key belongs here: it is meant to be public, and the database
// grants + RLS decide what it may do. Never put the secret key or DB password in the app.
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY;

// If a value is missing we don't throw (that would crash the app on import).
// Screens check this message and show it instead.
export const supabaseConfigError: string | null =
  !supabaseUrl || !supabaseKey
    ? 'Supabase is not configured. Copy .env.example to .env, fill in EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY, then restart Expo.'
    : null;

// null when configuration is missing, otherwise a ready-to-use client.
export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey, {
        // No login in this app, so there is no session to save or refresh.
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      })
    : null;
