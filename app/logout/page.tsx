//File: app/logout/page.tsx
'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function LogoutPage() {
  const router = useRouter()

  useEffect(() => {
    // Hapus semua cookie
    document.cookie.split(';').forEach(cookie => {
      document.cookie = cookie
        .replace(/^ +/, '')
        .replace(/=.*/, `=; expires=${new Date(0).toUTCString()}; path=/`)
    })
    
    // Hapus localStorage
    localStorage.clear()
    
    // Tampilkan pesan dan redirect setelah 3 detik
    const timer = setTimeout(() => {
      // Coba tutup window (tidak selalu berhasil)
      window.close()
      
      // Fallback: redirect ke about:blank
      window.location.href = 'about:blank'
    }, 3000)

    return () => clearTimeout(timer)
  }, [router])

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md text-center">
        <div className="bg-white rounded-2xl shadow-2xl p-8 border border-amber-100">
          <div className="text-6xl mb-4">👋</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Anda Telah Keluar
          </h1>
          <p className="text-gray-600 mb-6">
            Terima kasih telah menggunakan Silsilah Keluarga.
          </p>
          <p className="text-sm text-gray-400">
            Halaman akan ditutup secara otomatis...
          </p>
          <div className="mt-6">
            <div className="inline-block h-2 w-16 bg-amber-500 rounded-full animate-pulse"></div>
          </div>
        </div>
      </div>
    </div>
  )
}