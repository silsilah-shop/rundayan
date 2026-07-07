//File: app/family/login/page.tsx
'use client'

export const dynamic = 'force-dynamic'

import { Suspense } from 'react'
import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

// 1. Komponen isi form yang menggunakan useSearchParams
function LoginFormContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get('redirect') || '/family'
  
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false) // State untuk menampilkan pesan sukses

  useEffect(() => {
    // Jika sudah login, redirect
    const token = document.cookie.split(';').find(c => c.trim().startsWith('family_token='))
    if (token) {
      // Set state logged in agar menampilkan pesan sukses
      setIsLoggedIn(true)
      // Hapus redirect otomatis, biarkan user melihat pesan sukses
      // router.replace(redirectTo) // Comment atau hapus baris ini
    }
  }, [router, redirectTo])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/family/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Login gagal')
      }

      // Simpan token di cookie (7 hari)
      document.cookie = `family_token=${data.token}; path=/; max-age=${7 * 24 * 60 * 60}; samesite=lax`
      document.cookie = `family_user=${JSON.stringify(data.user)}; path=/; max-age=${7 * 24 * 60 * 60}; samesite=lax`

      // Set state logged in menjadi true untuk menampilkan pesan sukses
      setIsLoggedIn(true)
      
      // Kosongkan form
      setUsername('')
      setPassword('')
      
      // Optional: Redirect setelah beberapa detik
      // setTimeout(() => {
      //   router.push(redirectTo)
      // }, 3000)
      
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

  // Jika sudah login, tampilkan pesan sukses
  if (isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="text-7xl mb-4">🌳</div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Silsilah Keluarga
            </h1>
            <p className="text-gray-600">
              Masuk untuk melihat silsilah keluarga besar
            </p>
          </div>

          {/* Success Card */}
          <div className="bg-white rounded-2xl shadow-2xl p-8 border border-green-100">
            <div className="text-center space-y-4">
              {/* Icon sukses */}
              <div className="text-6xl mb-4">✅</div>
              
              {/* Pesan sukses */}
              <h2 className="text-3xl font-bold text-green-600">
                Anda berhasil
              </h2>
              
              <p className="text-xl text-gray-700 font-medium">
                Selamat Datang
              </p>
              
              {/* Divider */}
              <div className="w-20 h-1 bg-green-500 mx-auto rounded-full my-4"></div>
              
              {/* Informasi tambahan */}
              <p className="text-sm text-gray-500">
                Anda telah berhasil masuk ke sistem silsilah keluarga.
              </p>
              
              {/* Tombol untuk melanjutkan ke halaman utama */}
              <button
                onClick={() => router.push(redirectTo)}
                className="mt-4 px-6 py-2 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-lg font-semibold hover:from-amber-700 hover:to-orange-700 transition-all shadow-lg"
              >
                Lanjutkan ke Silsilah →
              </button>
            </div>
          </div>

          {/* Back to home */}
          <div className="text-center mt-6">
            <a 
              href="/" 
              className="text-sm text-gray-500 hover:text-amber-700 transition-colors"
            >
              ← Kembali ke Beranda Utama
            </a>
          </div>
        </div>
      </div>
    )
  }

  // Tampilkan form login jika belum login
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="text-7xl mb-4">🌳</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Silsilah Keluarga
          </h1>
          <p className="text-gray-600">
            Masuk untuk melihat silsilah keluarga besar
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 border border-amber-100">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                ⚠️ {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Username
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                placeholder="Masukkan username"
                autoComplete="username"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                placeholder="Masukkan password"
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-lg font-semibold hover:from-amber-700 hover:to-orange-700 transition-all disabled:opacity-50 shadow-lg"
            >
              {loading ? '🔄 Memproses...' : '🔐 Masuk'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-500">
              🔒 Data ini bersifat privat. Hanya anggota keluarga yang memiliki akses.
            </p>
            <p className="text-xs text-gray-400 mt-2">
              Lupa kredensial? Hubungi admin keluarga.
            </p>
          </div>
        </div>

        {/* Back to home */}
        <div className="text-center mt-6">
          <a 
            href="/" 
            className="text-sm text-gray-500 hover:text-amber-700 transition-colors"
          >
            ← Kembali ke Beranda Utama
          </a>
        </div>
      </div>
    </div>
  )
}

// 2. Komponen utama halaman (Default Export) yang membungkus form dengan Suspense
export default function FamilyLoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-amber-50">
        <p className="text-gray-500 font-medium">🔄 Memuat Halaman Login...</p>
      </div>
    }>
      <LoginFormContent />
    </Suspense>
  )
}