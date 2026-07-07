//File: lib/supabase/client.ts
import { createClient } from '@supabase/supabase-js'

// Environment variables untuk Family (default)
const supabaseUrl = process.env.NEXT_PUBLIC_FAMILY_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_FAMILY_SUPABASE_ANON_KEY!

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    '❌ Missing Supabase environment variables!\n' +
    'Please check .env.local has:\n' +
    '  NEXT_PUBLIC_FAMILY_SUPABASE_URL\n' +
    '  NEXT_PUBLIC_FAMILY_SUPABASE_ANON_KEY'
  )
}

// Base client untuk frontend
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  db: {
    schema: 'public',
  },
})

// Helper untuk membuat client dengan konfigurasi berbeda
export const createSupabaseClient = (url: string, key: string, options?: any) => {
  return createClient(url, key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
    db: {
      schema: 'public',
    },
    ...options,
  })
}