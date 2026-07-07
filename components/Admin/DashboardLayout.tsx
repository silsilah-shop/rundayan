// File: components/Admin/DashboardLayout.tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

interface DashboardLayoutProps {
  children: React.ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const menuItems = [
  { id: 'dash-silsilah', name: 'Dashboard Silsilah', href: '/admin/dashboard', icon: '📊' },
  { id: 'members', name: 'Anggota Keluarga', href: '/admin/dashboard/members', icon: '👨‍👩‍👧‍👦' },
  { id: 'tree', name: 'Pohon Keluarga', href: '/admin/dashboard/tree', icon: '🌳' },
  { id: 'dash-warung', name: 'Dashboard Warung', href: '/admin/dashboard', icon: '📊' },
  { id: 'warung', name: 'Warung Virtual', href: '/admin/dashboard/warung', icon: '🏪' },
  { id: 'password', name: 'Ganti Password', href: '/admin/dashboard/password', icon: '🔑' },
]

  const handleLogout = () => {
    // Logic logout
    localStorage.removeItem('adminToken')
    router.push('/admin/login')
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <aside 
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } bg-white shadow-lg transition-all duration-300 flex flex-col h-screen sticky top-0`}
      >
        {/* Logo/Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="text-2xl">🌳</div>
            {sidebarOpen && (
              <div>
                <h1 className="font-bold text-lg text-gray-800">Silsilah</h1>
                <p className="text-xs text-gray-500">Panel Admin</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 border-l-4 border-indigo-700'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                {sidebarOpen && <span className="font-medium">{item.name}</span>}
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 space-y-2">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full flex items-center gap-3 px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
          >
            <span className="text-xl">{sidebarOpen ? '◀️' : '▶️'}</span>
            {sidebarOpen && <span className="text-sm">Tutup Sidebar</span>}
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <span className="text-xl">🚪</span>
            {sidebarOpen && <span className="text-sm">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}