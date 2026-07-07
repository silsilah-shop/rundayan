//File: app/admin/dashboard/page.tsx
'use client'

import DashboardLayout from '@/components/Admin/DashboardLayout'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface DashboardStats {
  totalMembers: number
  totalGenerations: number
  totalMale: number
  totalFemale: number
  totalAnak: number
  totalIncu: number
  totalBuyut: number
  totalBao: number
  totalUdeg: number
  totalCanggah: number
  totalPasangan: number
  recentMembers: any[]
}

export default function DashboardPage() {
  const router = useRouter()
  const [isChecking, setIsChecking] = useState(true)
  const [stats, setStats] = useState<DashboardStats>({
    totalMembers: 0,
    totalGenerations: 0,
    totalMale: 0,
    totalFemale: 0,
    totalAnak: 0,
    totalIncu: 0,
    totalBuyut: 0,
    totalBao: 0,
    totalUdeg: 0,
    totalCanggah: 0,
    totalPasangan: 0,
    recentMembers: [],
  })

  useEffect(() => {
    const getCookie = (name: string) => {
      const value = `; ${document.cookie}`
      const parts = value.split(`; ${name}=`)
      if (parts.length === 2) return parts.pop()?.split(';').shift()
      return null
    }

    const token = getCookie('token') || localStorage.getItem('token')
    
    if (!token) {
      router.push('/admin/login')
      return
    }

    setIsChecking(false)
    fetchStats()
  }, [router])

  const fetchStats = async () => {
    try {
      //console.log('🔄 Fetching stats...')
      const res = await fetch('/api/admin/stats')
      
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.message || 'Failed to fetch stats')
      }
      
      const data = await res.json()
      //console.log('✅ Data Stats dari API:', data)
      setStats(data)
    } catch (error) {
      console.error('❌ Error fetching stats:', error)
    }
  }

  if (isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-600 mt-2">Selamat datang di panel admin silsilah keluarga</p>
        </div>

        {/* Grid Statistik Utama - 4 Kolom */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Anggota</p>
                <p className="text-3xl font-bold text-gray-800">{stats.totalMembers}</p>
              </div>
              <div className="text-4xl">👥</div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Generasi</p>
                <p className="text-3xl font-bold text-gray-800">{stats.totalGenerations}</p>
              </div>
              <div className="text-4xl">🌳</div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Pria</p>
                <p className="text-3xl font-bold text-blue-600">{stats.totalMale}</p>
              </div>
              <div className="text-4xl">👨</div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Perempuan</p>
                <p className="text-3xl font-bold text-pink-600">{stats.totalFemale}</p>
              </div>
              <div className="text-4xl">👩</div>
            </div>
          </div>
        </div>

        {/* Grid Kategori - 7 Kolom */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow p-6 border border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Anak</p>
                <p className="text-3xl font-bold text-blue-700">{stats.totalAnak}</p>
                <p className="text-xs text-gray-500 mt-1">Generasi 2</p>
              </div>
              <div className="text-4xl">👧  👦</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg shadow p-6 border border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Incu</p>
                <p className="text-3xl font-bold text-green-700">{stats.totalIncu}</p>
                <p className="text-xs text-gray-500 mt-1">Generasi 3</p>
              </div>
              <div className="text-4xl">👶</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg shadow p-6 border border-purple-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Buyut</p>
                <p className="text-3xl font-bold text-purple-700">{stats.totalBuyut}</p>
                <p className="text-xs text-gray-500 mt-1">Generasi 4</p>
              </div>
              <div className="text-4xl">🐥</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-lg shadow p-6 border border-pink-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Bao</p>
                <p className="text-3xl font-bold text-pink-700">{stats.totalBao}</p>
                <p className="text-xs text-gray-500 mt-1">Generasi 5</p>
              </div>
              <div className="text-4xl">🥚</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-lg shadow p-6 border border-indigo-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Udeg-Udeg</p>
                <p className="text-3xl font-bold text-indigo-700">{stats.totalUdeg}</p>
                <p className="text-xs text-gray-500 mt-1">Generasi 6</p>
              </div>
              <div className="text-4xl">🌀</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-teal-50 to-teal-100 rounded-lg shadow p-6 border border-teal-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Canggah</p>
                <p className="text-3xl font-bold text-teal-700">{stats.totalCanggah}</p>
                <p className="text-xs text-gray-500 mt-1">Generasi 7</p>
              </div>
              <div className="text-4xl">👤</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg shadow p-6 border border-red-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Pasangan</p>
                <p className="text-3xl font-bold text-red-700">{stats.totalPasangan}</p>
                <p className="text-xs text-gray-500 mt-1">Suami/Istri</p>
              </div>
              <div className="text-4xl">💍</div>
            </div>
          </div>
        </div>

        {/* Aksi Cepat */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Aksi Cepat</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => router.push('/admin/dashboard/members')}
              className="flex items-center gap-3 p-4 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
            >
              <span className="text-2xl">➕</span>
              <div className="text-left">
                <p className="font-semibold text-indigo-700">Tambah Anggota</p>
                <p className="text-sm text-gray-600">Tambah anggota keluarga baru</p>
              </div>
            </button>

            <button
              onClick={() => router.push('/admin/dashboard/tree')}
              className="flex items-center gap-3 p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
            >
              <span className="text-2xl">🌳</span>
              <div className="text-left">
                <p className="font-semibold text-green-700">Lihat Pohon Keluarga</p>
                <p className="text-sm text-gray-600">Visualisasi silsilah keluarga</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}