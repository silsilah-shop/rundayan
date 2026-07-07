//File: app/admin/dashboard/members/page.tsx
'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import DashboardLayout from '@/components/Admin/DashboardLayout'
import MemberForm from '@/components/Admin/MemberForm'
import PhotoDisplay from '@/components/Admin/PhotoDisplay'
import { FamilyMember, FamilyMemberInput } from '@/types/family'
import { 
  parseCodeInfo, 
  getMemberCategory, 
  getCategoryIcon,
  getUniqueCategories 
} from '@/lib/utils/family-code'

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

export default function MembersPage() {
  const router = useRouter()
  const [members, setMembers] = useState<FamilyMember[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingMember, setEditingMember] = useState<FamilyMember | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCategory, setFilterCategory] = useState<string>('all') 

  const fetchMembers = async () => {
    try {
      const res = await fetch('/api/admin/members')
      if (!res.ok) throw new Error('Failed to fetch members')
      const data = await res.json()
      setMembers(data)
    } catch (error) {
      console.error('❌ Error fetching members:', error)
      alert('Gagal memuat data anggota')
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

  const handleSubmit = async (data: FamilyMemberInput) => {
    try {
      const url = editingMember 
        ? `/api/admin/members?id=${editingMember.id}`
        : '/api/admin/members'
      
      const method = editingMember ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.details || 'Failed to save member')
      }

      await fetchMembers()
      setShowForm(false)
      setEditingMember(null)
      alert('Data berhasil disimpan!')
    } catch (error: unknown) {
      console.error('❌ Error saving member:', error)
      alert(getErrorMessage(error, 'Gagal menyimpan data anggota'))
    }
  }

  const handleEdit = (member: FamilyMember) => {
    setEditingMember(member)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus anggota ini?')) return

    try {
      const res = await fetch(`/api/admin/members?id=${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete member')
      await fetchMembers()
      alert('Anggota berhasil dihapus')
    } catch (error: unknown) {
      console.error('❌ Error deleting member:', error)
      alert(getErrorMessage(error, 'Gagal menghapus anggota'))
    }
  }

  const uniqueCategories = useMemo(() => {
    return getUniqueCategories(members)
  }, [members])

  const filteredMembers = useMemo(() => {
    return members.filter(member => {
      const matchSearch = member.name.toLowerCase().includes(searchTerm.toLowerCase())
      
      let matchCategory = true
      if (filterCategory !== 'all') {
        const memberCategory = getMemberCategory(member.code, member.generation)
        matchCategory = memberCategory === filterCategory
      }
      
      return matchSearch && matchCategory
    })
  }, [members, searchTerm, filterCategory])

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Memuat data anggota...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      {/* Container utama dengan posisi relative */}
      <div className="relative">
        
        {/* HEADER - STICKY di atas */}
        <div className="sticky top-0 z-20 bg-gray-100 px-8 pt-8 pb-4 border-b border-gray-200 shadow-sm">
          
          {/* Header (Judul & Tombol Tambah) */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Anggota Keluarga</h1>
              <p className="text-gray-600 mt-2">
                Total: {members.length} anggota
              </p>
            </div>
            <button
              onClick={() => {
                setEditingMember(null)
                setShowForm(true)
              }}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              <span>➕</span>
              Tambah Anggota
            </button>
          </div>

          {/* Search & Filter */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                🔍 Cari Anggota
              </label>
              <input
                type="text"
                placeholder="Cari berdasarkan nama..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                🎯 Filter Kategori
              </label>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="all">Semua Kategori</option>
                {uniqueCategories.map(cat => (
                  <option key={cat} value={cat}>
                    {getCategoryIcon(cat)} {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* TABLE - Scrollable dengan tinggi maksimum */}
        <div className="px-8 pb-8" style={{ maxHeight: 'calc(100vh - 280px)', overflowY: 'auto' }}>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200 sticky top-0 z-10">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Foto
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nama & Kode
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Kategori
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Gender
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status Pernikahan
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredMembers.map((member) => {
                    const codeInfo = parseCodeInfo(member.code)
                    const category = getMemberCategory(member.code, member.generation)
                    const categoryIcon = getCategoryIcon(category)
                    const mainMember = codeInfo.isSpouse
                      ? members.find((m) => m.code === codeInfo.baseCode)
                      : null
                    const spouses = codeInfo.isSpouse
                      ? []
                      : members.filter((candidate) => {
                          const candidateInfo = parseCodeInfo(candidate.code)
                          return candidateInfo.isSpouse && candidateInfo.baseCode === member.code
                        })

                    return (
                      <tr key={member.id} className="hover:bg-gray-50">
                        {/* Foto */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <PhotoDisplay
                            filePath={member.photo_url || null}
                            alt={member.name}
                            className="w-12 h-12 rounded-full object-cover border-2 border-gray-200"
                            fallbackIcon={member.gender === 'pria' ? '👨' : '👩'}
                          />
                        </td>

                        {/* Nama & Kode */}
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">
                            {member.name}
                          </div>
                          <div className="text-xs text-gray-500 font-mono mt-1">
                            {member.code}
                          </div>
                          {member.birth_place && (
                            <div className="text-xs text-gray-400 mt-1">
                              📍 {member.birth_place}
                            </div>
                          )}
                        </td>

                        {/* Kategori */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 inline-flex items-center gap-1 text-xs leading-5 font-semibold rounded-full ${
                            category === 'Bapa/Indung' ? 'bg-yellow-100 text-yellow-800' :
                            category === 'Anak' ? 'bg-blue-100 text-blue-800' :
                            category === 'Incu' ? 'bg-green-100 text-green-800' :
                            category === 'Buyut' ? 'bg-purple-100 text-purple-800' :
                            category === 'Bao' ? 'bg-purple-100 text-purple-800' :
                            category === 'Udeg-Udeg' ? 'bg-purple-100 text-purple-800' :
                            category === 'Canggah' ? 'bg-purple-100 text-purple-800' :
                            category === 'Pasangan' ? 'bg-pink-100 text-pink-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            <span>{categoryIcon}</span>
                            {category}
                          </span>
                          {Number.isInteger(Number(member.generation)) && (
                            <div className="text-xs text-gray-500 mt-1">
                              Generasi {member.generation}
                            </div>
                          )}
                        </td>

                        {/* Gender */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            member.gender === 'pria'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-pink-100 text-pink-800'
                          }`}>
                            {member.gender === 'pria' ? '👨 Pria' : '👩 Perempuan'}
                          </span>
                        </td>

                        {/* Status Pernikahan */}
                        <td className="px-6 py-4 text-sm">
                          {codeInfo.isSpouse ? (
                            <div className="bg-purple-50 border border-purple-200 rounded p-2">
                              <div className="font-medium text-purple-900">
                                {codeInfo.spouseType === 'husband' ? '💍 Suami' : '💍 Istri'} ke-{codeInfo.spouseNumber}
                              </div>
                              {mainMember && (
                                <div className="text-xs text-purple-700 mt-1">
                                  dari <strong>{mainMember.name}</strong>
                                </div>
                              )}
                            </div>
                          ) : spouses.length > 0 ? (
                            <div className="space-y-1">
                              {spouses.map((spouse) => {
                                const spouseInfo = parseCodeInfo(spouse.code)
                                return (
                                  <div
                                    key={spouse.code}
                                    className="bg-green-50 border border-green-200 rounded p-2"
                                  >
                                    <div className="font-medium text-green-900">
                                      Pernikahan ke-{spouseInfo.spouseNumber || 1}
                                    </div>
                                    <div className="text-xs text-green-700 mt-1">
                                      dengan <strong>{spouse.name}</strong>
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          ) : (
                            <div className="text-gray-400 text-xs italic">
                              Belum tercatat / Belum menikah
                            </div>
                          )}
                        </td>

                        {/* Aksi */}
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => handleEdit(member)}
                            className="text-indigo-600 hover:text-indigo-900 mr-3"
                          >
                            ✏️ Edit
                          </button>
                          <button
                            onClick={() => handleDelete(String(member.id))}
                            className="text-red-600 hover:text-red-900"
                          >
                            🗑️ Hapus
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {filteredMembers.length === 0 && (
              <div className="text-center py-12">
                <div className="text-4xl mb-4">📭</div>
                <p className="text-gray-500 text-lg">
                  {searchTerm || filterCategory !== 'all'
                    ? 'Tidak ada anggota yang cocok dengan filter' 
                    : 'Belum ada anggota keluarga'}
                </p>
              </div>
            )}
          </div>

          {/* Info Footer */}
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-blue-900 mb-2">💡 Kategori Anggota:</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs text-blue-700">
              <div>👑 <strong>Bapa/Indung</strong> - Generasi 1 (patriark/matriark)</div>
              <div>👶 <strong>Anak</strong> - Generasi 2 (putra/putri)</div>
              <div>👦 <strong>Incu</strong> - Generasi 3</div>
              <div>🧒 <strong>Buyut</strong> - Generasi 4</div>
              <div>🧒 <strong>Bao</strong> - Generasi 5</div>
              <div>🧓 <strong>Udeg-Udeg</strong> - Generasi 6</div>
              <div>👤 <strong>Canggah</strong> - Generasi 7</div>
              <div>💑 <strong>Pasangan</strong> - Istri/suami dari anggota</div>
            </div>
          </div>
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800">
                {editingMember ? 'Edit Anggota' : 'Tambah Anggota Baru'}
              </h2>
            </div>
            <div className="p-6">
              <MemberForm
                initialData={editingMember || undefined}
                onSubmit={handleSubmit}
                onCancel={() => {
                  setShowForm(false)
                  setEditingMember(null)
                }}
                familyMembers={members}
              />
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}