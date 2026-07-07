// File: scripts/create-family-user.ts
import bcrypt from 'bcryptjs'
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_FAMILY_SUPABASE_URL!,
  process.env.FAMILY_SUPABASE_SERVICE_ROLE_KEY!
)

async function createUser(username: string, password: string, fullName: string) {
  const passwordHash = await bcrypt.hash(password, 10)
  
  const { data, error } = await supabase
    .from('family_users')
    .insert([{
      username,
      password_hash: passwordHash,
      full_name: fullName,
      role: 'viewer',
      is_active: true,
    }])
    .select()
    .single()

  if (error) {
    console.error('❌ Error:', error)
    return
  }

  //console.log('✅ User berhasil dibuat:', data)
}

// Jalankan: npx tsx scripts/create-family-user.ts
createUser('keluarga', 'silsilah2026', 'Anggota Keluarga')