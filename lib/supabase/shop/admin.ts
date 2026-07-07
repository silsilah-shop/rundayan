//File: lib/supabase/shop/admin.ts
import { createClient } from '@supabase/supabase-js'

// Shop-specific admin configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SHOP_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SHOP_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error(
    '❌ Missing Shop Supabase admin environment variables!\n' +
    'Please check .env.local has:\n' +
    '  NEXT_PUBLIC_SHOP_SUPABASE_URL\n' +
    '  SUPABASE_SHOP_SERVICE_ROLE_KEY'
  )
}

// Shop admin client - HANYA digunakan di server-side
export const shopSupabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
  db: {
    schema: 'public',
  },
})

// Export dengan nama default untuk kemudahan
export { shopSupabaseAdmin as supabaseAdmin }

//console.log('🔐 Shop Supabase Admin Client initialized with SERVICE ROLE KEY')