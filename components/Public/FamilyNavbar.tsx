//File: components/Public/FamilyNavbar.tsx
'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

export function FamilyNavbar() {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [user, setUser] = useState<{ fullName?: string; username: string } | null>(null)

  useEffect(() => {
    const userCookie = document.cookie
      .split('; ')
      .find(row => row.startsWith('family_user='))
    
    if (userCookie) {
      try {
        const userData = JSON.parse(decodeURIComponent(userCookie.split('=')[1]))
        setUser(userData)
      } catch (e) {
        console.error('Error parsing user cookie')
      }
    }
  }, [])

  // MODIFIKASI: Fungsi logout yang benar-benar keluar dari website
  const handleLogout = () => {
    // Konfirmasi logout
    if (!confirm('Apakah Anda yakin ingin keluar?')) {
      return
    }

    // Hapus semua cookie yang berkaitan dengan auth
    document.cookie = 'family_token=; path=/; max-age=0'
    document.cookie = 'family_user=; path=/; max-age=0'
    
    // Hapus juga dari localStorage jika ada
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    
    // Redirect ke halaman utama (keluar dari website)
    window.location.href = '/logout'
  }

  const navItems = [
    { name: 'Beranda', href: '/family', icon: '🏠' },
    { name: 'Pohon Keluarga', href: '/family/tree', icon: '🌳' },
    { name: 'Anggota', href: '/family/members', icon: '👥' },
  ]

  const isActive = (href: string) => {
    if (href === '/family') {
      return pathname === '/family'
    }
    return pathname.startsWith(href)
  }

  return (
    // ✨ KUNCI: fixed top-0 left-0 right-0 = menempel di atas layar
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md shadow-md border-b border-amber-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo */}
          <Link href="/family" className="flex items-center gap-2">
            <div className="text-2xl">🌳</div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold text-gray-800 leading-tight">
                Silsilah Keluarga
              </h1>
              <p className="text-xs text-gray-500 -mt-0.5">
                Menjaga Warisan, Merajut Kenangan
              </p>
            </div>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive(item.href)
                    ? 'bg-amber-100 text-amber-800'
                    : 'text-gray-600 hover:bg-amber-50 hover:text-amber-700'
                }`}
              >
                <span className="mr-1.5">{item.icon}</span>
                {item.name}
              </Link>
            ))}
          </div>

          {/* User Menu Desktop */}
          <div className="hidden md:flex items-center gap-3">
            {user && (
              <div className="text-right">
                <div className="text-sm font-medium text-gray-800">
                  {user.fullName || user.username}
                </div>
                <div className="text-xs text-gray-500">
                  👤 Viewer
                </div>
              </div>
            )}
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-50 text-red-700 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors"
              title="Keluar"
            >
              🚪 Keluar
            </button>
          </div>

          {/* Mobile: Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-amber-50"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-amber-100 shadow-lg">
          <div className="px-4 py-3 space-y-1">
            {user && (
              <div className="pb-3 mb-3 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-lg">
                    👤
                  </div>
                  <div>
                    <div className="font-medium text-gray-800">
                      {user.fullName || user.username}
                    </div>
                    <div className="text-xs text-gray-500">Viewer</div>
                  </div>
                </div>
              </div>
            )}

            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive(item.href)
                    ? 'bg-amber-100 text-amber-800'
                    : 'text-gray-600 hover:bg-amber-50'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.name}
              </Link>
            ))}

            <button
              onClick={() => {
                setMobileMenuOpen(false)
                handleLogout()
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-red-700 hover:bg-red-50 transition-colors mt-2 border-t border-gray-100 pt-3"
            >
              <span className="text-lg">🚪</span>
              Keluar
            </button>
          </div>
        </div>
      )}
    </nav>
  )
}