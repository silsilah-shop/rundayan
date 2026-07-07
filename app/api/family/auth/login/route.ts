import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-min-32-characters'

// Buat Supabase client dengan SERVICE_ROLE_KEY
const supabase = createClient(
  process.env.NEXT_PUBLIC_FAMILY_SUPABASE_URL!,
  process.env.SUPABASE_FAMILY_SERVICE_ROLE_KEY! || process.env.FAMILY_SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(request: Request) {
  //console.log('🚀 LOGIN API CALLED')
  
  try {
    const { username, password } = await request.json()
    //console.log('🔍 Login attempt:', { username })

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username dan password wajib diisi' },
        { status: 400 }
      )
    }

    // Cari user (tanpa filter role)
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('username', username)
      .single()

    if (error || !user) {
      console.log('❌ User not found:', error?.message)
      return NextResponse.json(
        { error: 'Username atau password salah' },
        { status: 401 }
      )
    }

    //console.log('👤 User found:', { 
      //username: user.username, 
      //role: user.role,
      //hasHash: !!user.password_hash 
    //})

    // Verifikasi password
    const isValid = await bcrypt.compare(password, user.password_hash)
    //console.log('   Password valid?', isValid)

    if (!isValid) {
      //console.log('❌ Password invalid')
      return NextResponse.json(
        { error: 'Username atau password salah' },
        { status: 401 }
      )
    }

    //console.log('✅ Password verified!')

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        username: user.username,
        role: user.role,
        type: 'family_viewer'
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    //console.log('✅ Token generated')

    // Update last login (non-blocking)
    try {
      await supabase
        .from('users')
        .update({ last_login: new Date().toISOString() })
        .eq('id', user.id)
      //console.log('✅ Last login updated')
    } catch (updateError) {
      console.log('⚠️ Failed to update last login:', updateError)
    }

    // Response
    const response = NextResponse.json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        fullName: user.full_name,
        role: user.role,
      }
    })

    // Set cookie
    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    })

    //console.log('✅ Login successful for:', username, 'role:', user.role)
    return response

  } catch (error) {
    console.error('❌ Login error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}
