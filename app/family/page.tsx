//File: app/family/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { familySupabase } from '@/lib/supabase/family/client'

interface Stats {
  totalIncu: number
  totalAnak: number
  totalMembers: number
  totalGenerations: number
  totalMale: number
  totalFemale: number
  totalLiving: number
  totalDeceased: number
  totalBuyut: number
  totalBao: number
  totalUdeg: number
  totalPasangan: number
}

export default function FamilyHomePage() {
  const router = useRouter()
  const [stats, setStats] = useState<Stats>({
    totalIncu: 0,
    totalAnak: 0,
    totalMembers: 0,
    totalGenerations: 0,
    totalMale: 0,
    totalFemale: 0,
    totalLiving: 0,
    totalDeceased: 0,
    totalBuyut: 0,
    totalBao: 0,
    totalUdeg: 0,
    totalPasangan: 0,
  })
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // Cek autentikasi
  useEffect(() => {
    const cookies = document.cookie.split('; ')
    const token = cookies.find(row => row.startsWith('family_token='))
    
    if (!token) {
      // Jika tidak ada token, redirect ke login
      router.replace('/family/login')
      return
    }
    
    setIsAuthenticated(true)
    fetchStats()
  }, [router])

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/family/public')
      if (!res.ok) throw new Error('Failed to fetch')
      const data = await res.json()
      
      if (data && data.stats) {
        setStats(data.stats)
      } else {
        console.warn('⚠️ No stats in response:', data)
      }
    } catch (error) {
      console.error('❌ Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="text-6xl mb-4 animate-pulse">🌳</div>
            <p className="text-gray-600">Memuat data keluarga...</p>
          </div>
        </div>
      </div>
    )
  }

  // Jika belum authenticated, jangan render (akan redirect)
  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero */}
      <div className="text-center mb-2">
        <div className="text-5xl mb-3">🌳</div>
        <h1 className="text-xl md:text-3xl font-bold text-gray-900 mb-2">
          Selamat Datang di Silsilah Keluarga Besar R. Wirasoeanda
        </h1>
        <p className="text-sm text-gray-600 max-w-2xl mx-auto">
          Menelusuri jejak leluhur, merajut kisah keluarga untuk generasi mendatang
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
        <StatCard icon="🌱" label="Generasi" value={stats.totalGenerations || 0} color="gray-700" />
        <StatCard icon="👥" label="Total Anggota" value={stats.totalMembers || 0} color="gray-700" />
        <StatCard icon="👨" label="Pria" value={stats.totalMale || 0} color="gray-700" />
        <StatCard icon="👩" label="Perempuan" value={stats.totalFemale || 0} color="gray-700" />
        <StatCard icon="👧  👦" label="Anak" value={stats.totalAnak || 0} color="gray-700" />
        <StatCard icon="👶" label="Incu" value={stats.totalIncu || 0} color="gray-700" />
        <StatCard icon="🐥" label="Buyut" value={stats.totalBuyut || 0} color="gray-700" />
        <StatCard icon="🥚" label="Bao" value={stats.totalBao || 0} color="gray-700" />
        <StatCard icon="🌀" label="Udeg-Udeg" value={stats.totalUdeg || 0} color="gray-700" />
        <StatCard icon="💑" label="Pasangan" value={stats.totalPasangan || 0} color="gray-700" />
        <StatCard icon="❤️" label="Masih Hidup" value={stats.totalLiving || 0} color="gray-700" />
        <StatCard icon="🌸" label="Telah Berpulang" value={stats.totalDeceased || 0} color="gray-700" />
      </div>

      {/* Quote */}
      <div className="bg-white rounded-xl shadow-lg p-6 text-center border border-amber-100">
        <blockquote className="text-sm text-gray-700 italic mb-1">
          "Keluarga bukan hanya tentang darah, tetapi tentang cinta, kesetiaan, dan kenangan yang kita ciptakan bersama."
        </blockquote>
        <cite className="text-gray-500 text-sm">— Untuk Keluarga Tercinta 💝</cite>
      </div>
    </div>
  )
}

function StatCard({ icon, label, value, color }: {
  icon: string
  label: string
  value: number
  color: string
}) {
  const colorClasses: Record<string, string> = {
    blue: 'from-blue-500 to-indigo-600',
    green: 'from-green-500 to-emerald-600',
    indigo: 'from-indigo-500 to-blue-600',
    pink: 'from-pink-500 to-rose-600',
    rose: 'from-rose-500 to-pink-600',
    gray: 'from-gray-500 to-slate-600',
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className={`w-12 h-12 rounded-sm bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center text-xl mb-3`}>
        {icon}
      </div>
      <div className="text-lg font-bold text-gray-900 mb-1">{value}</div>
      <div className="text-sm text-gray-500">{label}</div>
    </div>
  )
}