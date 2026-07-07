//File: app/family/members/page.tsx
'use client'

import { useState, useEffect, useMemo } from 'react'
import MemberCard from '@/components/Public/MemberCard'
import { FamilyMember } from '@/types/family'
import { getGenerationLabel } from '@/lib/utils/family-code'

export default function MembersPage() {
  const [members, setMembers] = useState<FamilyMember[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterGeneration, setFilterGeneration] = useState<number | null>(null)
  const [filterGender, setFilterGender] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')

  useEffect(() => {
    fetchMembers()
  }, [])

  const fetchMembers = async () => {
    try {
      const res = await fetch('/api/family/public')
      if (!res.ok) throw new Error('Failed to fetch')
      const data = await res.json()
      setMembers(Array.isArray(data.members) ? data.members : [])
    } catch (error) {
      console.error('❌ Error:', error)
      setMembers([])
    } finally {
      setLoading(false)
    }
  }

  // 🔥 Fungsi untuk mendeteksi pasangan dari CODE
  function isSpouse(code: string): boolean {
    if (!code) return false
    return code.includes('-M1') || 
           code.includes('-1') ||
           /-\d+$/.test(code)
  }

  // 🔥 Generate daftar filter unik (termasuk Pasangan)
  const filterOptions = useMemo(() => {
    if (!members || members.length === 0) {
      return []
    }

    // Ambil semua generasi yang ada (1-7)
    const generations = Array.from(new Set(
      members
        .map(m => m.generation)
        .filter(g => g !== null && g !== undefined && g >= 1 && g <= 7)
    )).sort((a, b) => a - b)

    // Cek apakah ada pasangan
    const hasSpouses = members.some(m => isSpouse(m.code))

    // Buat array opsi
    const options = generations.map(gen => ({
      value: gen,
      label: getGenerationLabel(gen)
    }))

    // Tambahkan opsi Pasangan jika ada
    if (hasSpouses) {
      options.push({
        value: 8,
        label: '💑 Pasangan'
      })
    }

    return options
  }, [members])

  // 🔥 Filter members dengan logika yang benar
  const filteredMembers = useMemo(() => {
    if (!members || members.length === 0) {
      return []
    }

    return members.filter(member => {
      // 1. Filter berdasarkan pencarian nama
      const matchesSearch = member.name?.toLowerCase().includes(searchTerm.toLowerCase()) || false

      // 2. Filter berdasarkan kategori
      let matchesGeneration = true
      if (filterGeneration !== null) {
        if (filterGeneration === 8) {
          // Filter Pasangan
          matchesGeneration = isSpouse(member.code)
        } else {
          // Filter Generasi 1-7 (hanya non-pasangan)
          matchesGeneration = member.generation === filterGeneration && !isSpouse(member.code)
        }
      }

      // 3. Filter berdasarkan gender
      const matchesGender = filterGender === 'all' || member.gender === filterGender

      // 4. Filter berdasarkan status hidup/meninggal
      let matchesStatus = true
      if (filterStatus === 'living') {
        matchesStatus = !member.death_date
      } else if (filterStatus === 'deceased') {
        matchesStatus = !!member.death_date
      }

      return matchesSearch && matchesGeneration && matchesGender && matchesStatus
    })
  }, [members, searchTerm, filterGeneration, filterGender, filterStatus])

  // 🔥 Hitung statistik untuk ditampilkan
  const stats = useMemo(() => {
    const totalLiving = members?.filter(m => !m.death_date).length || 0
    const totalDeceased = members?.filter(m => m.death_date).length || 0
    return { totalLiving, totalDeceased }
  }, [members])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-pulse">👥</div>
          <p className="text-gray-600">Memuat daftar anggota...</p>
        </div>
      </div>
    )
  }

  if (!members || members.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📭</div>
          <h2 className="text-2xl font-bold text-gray-700 mb-2">Belum Ada Data</h2>
          <p className="text-gray-500">Belum ada anggota keluarga yang terdaftar.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          👥 Anggota Keluarga
        </h1>
        <p className="text-gray-600">
          Daftar lengkap anggota keluarga besar kami
        </p>
      </div>

      {/* Filter Card */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-amber-100">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              🔍 Cari
            </label>
            <input
              type="text"
              placeholder="Nama anggota..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              🌱 Filter Kategori
            </label>
            <select
              value={filterGeneration === null ? '' : filterGeneration}
              onChange={(e) => setFilterGeneration(e.target.value ? parseInt(e.target.value) : null)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
            >
              <option value="">Semua</option>
              {filterOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              👥 Gender
            </label>
            <select
              value={filterGender}
              onChange={(e) => setFilterGender(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
            >
              <option value="all">Semua</option>
              <option value="pria">👨 Pria</option>
              <option value="perempuan">👩 Perempuan</option>
            </select>
          </div>
        </div>

        {/* Status Filter */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={() => setFilterStatus('all')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              filterStatus === 'all' ? 'bg-amber-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Semua ({members.length})
          </button>
          <button
            onClick={() => setFilterStatus('living')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              filterStatus === 'living' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            ❤️ Hidup ({stats.totalLiving})
          </button>
          <button
            onClick={() => setFilterStatus('deceased')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              filterStatus === 'deceased' ? 'bg-gray-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            🌸 Berpulang ({stats.totalDeceased})
          </button>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-100 text-sm text-gray-600">
          Menampilkan <strong>{filteredMembers.length}</strong> dari <strong>{members.length}</strong> anggota
        </div>
      </div>

      {/* Grid */}
      {filteredMembers.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredMembers.map(member => (
            <MemberCard key={member.id} member={member} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">Tidak Ditemukan</h3>
          <p className="text-gray-500">Coba ubah kata kunci atau filter</p>
        </div>
      )}
    </div>
  )
}