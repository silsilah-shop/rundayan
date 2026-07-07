import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import bcrypt from 'bcryptjs'

// Buat Supabase client dengan SERVICE_ROLE_KEY
const supabaseUrl = process.env.NEXT_PUBLIC_FAMILY_SUPABASE_URL!
const supabaseServiceKey = 
  process.env.SUPABASE_FAMILY_SERVICE_ROLE_KEY! || 
  process.env.FAMILY_SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

export async function POST(request: Request) {
  //console.log('🔄 MANAGE PASSWORD API CALLED')
  
  try {
    const { 
      adminUsername, 
      adminPassword, 
      targetUsername, 
      newPassword, 
      targetRole 
    } = await request.json()

    //console.log('📦 Request:', { 
      //adminUsername, 
      //targetUsername, 
      //targetRole,
      //newPasswordLength: newPassword?.length 
    //})

    // 1. Validasi Input
    if (!adminUsername || !adminPassword || !targetUsername || !newPassword || !targetRole) {
      return NextResponse.json({ 
        error: 'Semua data wajib diisi' 
      }, { status: 400 })
    }

    if (newPassword.length < 6) {
      return NextResponse.json({ 
        error: 'Password baru minimal 6 karakter' 
      }, { status: 400 })
    }

    // 2. Verifikasi Admin
    //console.log('🔍 Verifying admin:', adminUsername)
    
    const { data: adminUser, error: adminError } = await supabase
      .from('users')
      .select('*')
      .eq('username', adminUsername)
      .eq('role', 'admin')
      .single()

    if (adminError || !adminUser) {
      console.error('❌ Admin error:', adminError?.message)
      return NextResponse.json({ 
        error: `Autentikasi Admin gagal: ${adminError?.message || 'Username tidak terdaftar'}` 
      }, { status: 401 })
    }

    //console.log('👤 Admin found:', adminUser.username)

    const isAdminPasswordValid = await bcrypt.compare(adminPassword, adminUser.password_hash)
    if (!isAdminPasswordValid) {
      //console.log('❌ Invalid admin password')
      return NextResponse.json({ 
        error: 'Password Admin salah! Akses ditolak.' 
      }, { status: 401 })
    }

    //console.log('✅ Admin verified')

    // 3. Cek User Target
    const normalizedTargetUsername = targetUsername.toLowerCase().trim()
    //console.log('🔍 Looking for target:', normalizedTargetUsername, 'role:', targetRole)

    const { data: targetUser, error: targetError } = await supabase
      .from('users')
      .select('id, username, role')
      .eq('username', normalizedTargetUsername)
      .eq('role', targetRole)
      .single()

    if (targetError || !targetUser) {
      console.error('❌ Target error:', targetError?.message)
      return NextResponse.json(
        { error: `User target (${targetUsername}) dengan role [${targetRole}] tidak ditemukan` },
        { status: 404 }
      )
    }

    //console.log('👤 Target found:', targetUser.username, targetUser.role)

    // 4. Hash Password Baru
    const salt = await bcrypt.genSalt(10)
    const newPasswordHash = await bcrypt.hash(newPassword, salt)
    //console.log('✅ New password hashed')

    // 5. Update Password Target
    const { data: updated, error: updateError } = await supabase
      .from('users')
      .update({ password_hash: newPasswordHash })
      .eq('username', normalizedTargetUsername)
      .eq('role', targetRole)
      .select('id, username')

    if (updateError) {
      console.error('❌ Update error:', updateError)
      return NextResponse.json(
        { error: `Update gagal: ${updateError.message}` },
        { status: 500 }
      )
    }

    if (!updated || updated.length === 0) {
      return NextResponse.json(
        { error: 'Update gagal: tidak ada baris yang cocok' },
        { status: 500 }
      )
    }

    //console.log('✅ Password updated for:', updated[0].username)

    return NextResponse.json({
      success: true,
      message: `Password untuk ${targetUsername} (${targetRole}) berhasil diperbarui.`,
      data: updated[0]
    })

  } catch (error) {
    console.error('❌ Manage Password Error:', error)
    return NextResponse.json({ 
      error: 'Terjadi kesalahan internal server: ' + (error instanceof Error ? error.message : 'Unknown') 
    }, { status: 500 })
  }
}
