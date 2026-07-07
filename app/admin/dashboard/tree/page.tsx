// File: app/admin/dashboard/tree/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import DashboardLayout from '@/components/Admin/DashboardLayout'
import FamilyTreeView from '@/components/Admin/FamilyTreeView'
import { FamilyMember } from '@/types/family'

export default function TreePage() {
  const router = useRouter()
  const [members, setMembers] = useState<FamilyMember[]>([])
  const [loading, setLoading] = useState(true)

  const fetchMembers = async () => {
    try {
      const res = await fetch('/api/admin/members')
      if (!res.ok) throw new Error('Failed to fetch members')
      const data = await res.json()
      setMembers(data)
    } catch (error) {
      console.error('❌ Error fetching members:', error)
      alert('Gagal memuat data pohon keluarga')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/admin/login')
      return
    }
    void Promise.resolve().then(fetchMembers)
  }, [router])

  const handleMemberClick = (member: FamilyMember) => {
    //console.log('Member clicked:', member)
    // Bisa ditambahkan logic untuk edit/view detail
  }

  return (
    <DashboardLayout>
      <div className="p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">🌳 Pohon Keluarga</h1>
            <p className="text-gray-600 mt-2">
              Visualisasi silsilah keluarga secara interaktif
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={fetchMembers}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
            >
              🔄 Refresh
            </button>
            <button
              onClick={() => router.push('/admin/dashboard/members')}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
            >
              ➕ Tambah Anggota
            </button>
          </div>
        </div>

        {/* Tree View */}
        {loading ? (
          <div className="flex items-center justify-center h-[calc(100vh-200px)] bg-white rounded-lg shadow">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Memuat pohon keluarga...</p>
            </div>
          </div>
        ) : (
          <FamilyTreeView 
            members={members} 
            onMemberClick={handleMemberClick}
          />
        )}
      </div>
    </DashboardLayout>
  )
}
