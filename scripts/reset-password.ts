import bcrypt from 'bcryptjs'
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
import readline from 'readline'

dotenv.config({ path: '.env.local' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_FAMILY_SUPABASE_URL!,
  process.env.SUPABASE_FAMILY_SERVICE_ROLE_KEY! || process.env.SUPABASE_FAMILY_SERVICE_ROLE_KEY!
)

// Setup readline untuk input dari terminal
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
})

// Fungsi untuk menanyakan input ke user
function question(query: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(query, resolve)
  })
}

async function resetPassword() {
  //console.log('🔐 RESET PASSWORD USER')
  //console.log('═══════════════════════')
  //console.log('')
  
  try {
    // Tampilkan daftar user
    const { data: users, error: listError } = await supabase
      .from('users')
      .select('username, role, full_name')
      .order('username')
    
    if (listError) {
      console.error('❌ Gagal mengambil daftar user:', listError)
      rl.close()
      return
    }
    
    if (!users || users.length === 0) {
      console.log('⚠️ Belum ada user di database.')
      rl.close()
      return
    }
    
    console.log('📋 DAFTAR USER:')
    console.log('════════════════')
    users.forEach((u, index) => {
      //console.log(`  ${index + 1}. ${u.username} (${u.role}) - ${u.full_name || 'Tanpa nama'}`)
    })
    //console.log('')
    
    // Minta input username
    const username = await question('🔹 Masukkan username yang akan direset passwordnya: ')
    
    if (!username.trim()) {
      console.log('❌ Username tidak boleh kosong!')
      rl.close()
      return
    }
    
    // Cek user
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id, username, role, full_name')
      .eq('username', username.trim())
      .single()
    
    if (userError || !user) {
      console.error(`❌ User "${username}" tidak ditemukan!`)
      rl.close()
      return
    }
    
    //console.log('')
    //console.log(`👤 User ditemukan:`)
    //console.log(`   Username: ${user.username}`)
    //console.log(`   Role: ${user.role}`)
    //console.log(`   Nama: ${user.full_name || '-'}`)
    //console.log('')
    
    // Minta password baru
    const newPassword = await question('🔹 Masukkan password baru (min 6 karakter): ')
    
    if (newPassword.length < 6) {
      console.log('❌ Password minimal 6 karakter!')
      rl.close()
      return
    }
    
    // Konfirmasi
    const confirm = await question(`🔹 Reset password untuk "${username}" ke "${newPassword}"? (y/n): `)
    
    if (confirm.toLowerCase() !== 'y') {
      console.log('❌ Dibatalkan.')
      rl.close()
      return
    }
    
    // Hash password baru
    //console.log('')
    //console.log('🔄 Mengganti password...')
    const salt = await bcrypt.genSalt(10)
    const passwordHash = await bcrypt.hash(newPassword, salt)
    
    // Update di database
    const { data, error } = await supabase
      .from('users')
      .update({ 
        password_hash: passwordHash,
        updated_at: new Date().toISOString()
      })
      .eq('username', user.username)
      .select()
      .single()
    
    if (error) {
      console.error('❌ Gagal reset password:', error)
      rl.close()
      return
    }
    
    //console.log('')
    //console.log('✅ PASSWORD BERHASIL DIRESET!')
    //console.log('═══════════════════════════════')
    //console.log(`   Username: ${data.username}`)
    //console.log(`   Password baru: ${newPassword}`)
    //console.log(`   Role: ${data.role}`)
    //console.log('')
    //console.log('🎉 Silakan login dengan password baru')
    
  } catch (error) {
    console.error('❌ Error:', error)
  }
  
  rl.close()
}

resetPassword()
  .then(() => process.exit(0))
  .catch(err => {
    console.error('❌ Fatal error:', err)
    process.exit(1)
  })
