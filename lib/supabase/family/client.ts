//File: /lib/supabase/family/client.ts
import { createClient } from '@supabase/supabase-js'

// Family-specific configuration
const supabaseUrl = process.env.NEXT_PUBLIC_FAMILY_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_FAMILY_SUPABASE_ANON_KEY!

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    '❌ Missing Family Supabase environment variables!\n' +
    'Please check .env.local has:\n' +
    '  NEXT_PUBLIC_FAMILY_SUPABASE_URL\n' +
    '  NEXT_PUBLIC_FAMILY_SUPABASE_ANON_KEY'
  )
}

// Family client untuk frontend
export const familySupabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  db: {
    schema: 'public',
  },
})

// Export dengan nama default untuk kemudahan
export { familySupabase as supabase }

//console.log('👨‍👩‍👧‍👦 Family Supabase Client initialized')