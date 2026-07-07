//File: lib/supabase/admin.ts
import { createClient } from '@supabase/supabase-js'

// Environment variables untuk Family (default)
const supabaseUrl = process.env.NEXT_PUBLIC_FAMILY_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error(
    '❌ Missing Supabase admin environment variables!\n' +
    'Please check .env.local has:\n' +
    '  NEXT_PUBLIC_FAMILY_SUPABASE_URL\n' +
    '  SUPABASE_SERVICE_ROLE_KEY'
  )
}

// Base admin client untuk server-side
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
  db: {
    schema: 'public',
  },
})

// Helper untuk membuat admin client dengan konfigurasi berbeda
export const createSupabaseAdmin = (url: string, serviceKey: string) => {
  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    db: {
      schema: 'public',
    },
  })
}

//console.log('🔐 Base Supabase Admin Client initialized')