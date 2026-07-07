//File: scripts/create-admin.ts
import { config } from 'dotenv'
import { resolve } from 'path'

// Load .env.local dari root project
config({ path: resolve(__dirname, '../.env.local') })

import { createClient } from '@supabase/supabase-js'
import bcrypt from 'bcryptjs'

// Debug: cek apakah env terbaca
//console.log('🔍 Checking environment variables...')
//console.log('Current directory:', process.cwd())
//console.log('Looking for .env.local at:', resolve(__dirname, '../.env.local'))

const supabaseUrl = process.env.NEXT_PUBLIC_FAMILY_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_FAMILY_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Environment variables tidak ditemukan!')
  console.error('Pastikan .env.local memiliki:')
  console.error('NEXT_PUBLIC_FAMILY_SUPABASE_URL=xxx')
  console.error('SUPABASE_FAMILY_SERVICE_ROLE_KEY=xxx')
  console.error('\n📁 File .env.local harus berada di root project:')
  console.error(process.cwd())
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function createAdmin() {
  // Ambil langsung dari environment variable
  const username = process.env.ADMIN_SETUP_USERNAME || 'admin'
  const password = process.env.ADMIN_SETUP_PASSWORD

  if (!password) {
    console.error('❌ Error: ADMIN_SETUP_PASSWORD belum diatur di .env.local!')
    process.exit(1)
  }

  const fullName = 'Administrator'
  //console.log('📝 Membuat admin...')
  // ... sisa kode di bawahnya tetap sama

  //console.log('📝 Membuat admin...')

  try {
    const salt = await bcrypt.genSalt(10)
    const passwordHash = await bcrypt.hash(password, salt)

    const { data, error } = await supabase
      .from('users')
      .insert({
        username,
        password_hash: passwordHash,
        full_name: fullName,
        role: 'admin',
        created_at: new Date().toISOString()
      })
      .select()
      .single()

    if (error) {
      if (error.code === '23505') {
        console.error('❌ Username "admin" sudah ada!')
        return
      }
      console.error('❌ Error creating admin:', error)
      return
    }

    //console.log('✅ Admin created successfully!')
    //console.log('📋 Credentials:')
    //console.log('   Username:', username)
    //console.log('   Password:', password)
    //console.log('📊 Data:', data)
  } catch (error) {
    console.error('❌ Error:', error)
  }
}

createAdmin()