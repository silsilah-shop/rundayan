// File: proxy.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname

  // ============================================
  // PUBLIC PATHS (tidak perlu login)
  // ============================================
  const publicPaths = [
    '/',
    '/shop',
    '/shop/products',
    '/api/shop/products',
    '/api/shop/categories',
    '/family/login',
    '/family/upload-photo', // ← Halaman upload publik (anggota kirim foto)
    '/api/family/auth/login',
    '/api/family/public',
    '/api/family/upload-photo', // ← API upload publik
  ]

  // Cek apakah path termasuk public
  if (publicPaths.some(p => path === p || path.startsWith(p + '/'))) {
    return NextResponse.next()
  }

  // ============================================
  // AUTH PATHS (login/register)
  // ============================================
  if (path.startsWith('/admin/login') || 
      path.startsWith('/api/family/auth/login') ||
      path.startsWith('/api/admin/auth/login') ||
      path.startsWith('/shop/auth')) {
    return NextResponse.next()
  }

  // ============================================
  // ADMIN API - UPLOAD PHOTO (butuh auth)
  // ============================================
  // ADMIN API routes yang butuh token
  if (path.startsWith('/api/admin')) {
    const adminToken = request.cookies.get('token')?.value ||
                       request.headers.get('authorization')?.replace('Bearer ', '')
    
    if (!adminToken) {
      // Kembalikan JSON error untuk API
      return new NextResponse(
        JSON.stringify({ error: 'Unauthorized - Silakan login terlebih dahulu' }),
        { 
          status: 401, 
          headers: { 
            'Content-Type': 'application/json' 
          } 
        }
      )
    }
    
    // Token ada, lanjutkan
    return NextResponse.next()
  }

  // ============================================
  // PROTEKSI HALAMAN PUBLIK /family/*
  // ============================================
  if (path.startsWith('/family')) {
    // Cek cookie family_token (untuk halaman publik)
    const familyToken = request.cookies.get('family_token')?.value
    
    if (!familyToken) {
      // Redirect ke login publik dengan info halaman asal
      const loginUrl = new URL('/family/login', request.url)
      loginUrl.searchParams.set('redirect', path)
      return NextResponse.redirect(loginUrl)
    }
    
    // Token ada, lanjutkan
    return NextResponse.next()
  }

  // ============================================
  // PROTEKSI ADMIN ROUTES /admin/*
  // ============================================
  if (path.startsWith('/admin')) {
    const adminToken = request.cookies.get('token')?.value
    
    if (!adminToken) {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }
    
    return NextResponse.next()
  }

  // ============================================
  // API FAMILY ROUTES (butuh family_token)
  // ============================================
  if (path.startsWith('/api/family') && !path.startsWith('/api/family/auth')) {
    const familyToken = request.cookies.get('family_token')?.value ||
                       request.headers.get('authorization')?.replace('Bearer ', '')
    
    // Kecuali API publik
    if (!familyToken && !path.startsWith('/api/family/public')) {
      return new NextResponse(
        JSON.stringify({ error: 'Unauthorized - Token tidak valid' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }
  }

  // ============================================
  // DEFAULT: Lanjutkan request
  // ============================================
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/family/:path*',
    '/admin/:path*',
    '/shop/:path*',
    '/api/:path*',
  ],
}