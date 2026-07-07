//File: lib/supabase/family/admin.ts
import { createClient } from '@supabase/supabase-js'

// Family-specific admin configuration
// Gunakan SERVICE ROLE KEY untuk operasi di server
// JANGAN PERNAH expose key ini ke frontend!
const supabaseUrl = process.env.NEXT_PUBLIC_FAMILY_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_FAMILY_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error(
    '❌ Missing Family Supabase admin environment variables!\n' +
    'Please check .env.local has:\n' +
    '  NEXT_PUBLIC_FAMILY_SUPABASE_URL\n' +
    '  SUPABASE_FAMILY_SERVICE_ROLE_KEY'
  )
}

// Family admin client - HANYA digunakan di server-side (API Routes, Server Components)
export const familySupabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
  db: {
    schema: 'public',
  },
})

// Export dengan nama default untuk kemudahan
export { familySupabaseAdmin as supabaseAdmin }

//console.log('🔐 Family Supabase Admin Client initialized with SERVICE ROLE KEY')