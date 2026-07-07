//File: lib/supabase/shop/client.ts
import { createClient } from '@supabase/supabase-js'

// Shop-specific configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SHOP_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SHOP_SUPABASE_ANON_KEY!

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    '❌ Missing Shop Supabase environment variables!\n' +
    'Please check .env.local has:\n' +
    '  NEXT_PUBLIC_SHOP_SUPABASE_URL\n' +
    '  NEXT_PUBLIC_SHOP_SUPABASE_ANON_KEY'
  )
}

// Shop client untuk frontend
export const shopSupabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  db: {
    schema: 'public',
  },
})

// Export dengan nama default untuk kemudahan
export { shopSupabase as supabase }

//console.log('🛒 Shop Supabase Client initialized')