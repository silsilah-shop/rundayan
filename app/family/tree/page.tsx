// File: app/family/tree/page.tsx
'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { FamilyMember } from '@/types/family'

// Load komponen secara dinamis (Client-only) untuk mencegah error SSR React Flow
const PublicFamilyTree = dynamic(
  () => import('@/components/Public/PublicFamilyTree'),
  { 
    ssr: false,
    loading: () => (
      <div className="w-full h-[400px] sm:h-[500px] md:h-[600px] flex items-center justify-center bg-white rounded-2xl shadow-lg border border-amber-100">
        <div className="text-center px-4">
          <span className="text-4xl sm:text-5xl animate-spin inline-block mb-2">🌳</span>
          <p className="text-gray-500 text-sm sm:text-base">Memuat modul silsilah...</p>
        </div>
      </div>
    )
  }
)

export default function TreePage() {
  const [members, setMembers] = useState<FamilyMember[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isMobile, setIsMobile] = useState(false)

  // Deteksi layar mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  useEffect(() => {
    fetchMembers()
  }, [])

  const fetchMembers = async () => {
    try {
      //console.log('🔄 Fetching members for tree...')
      const res = await fetch('/api/family/public')
      //console.log('📡 Response status:', res.status)
      
      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.error || 'Failed to fetch')
      }
      
      const data = await res.json()
      //console.log('📊 Data received:', data)
      
      const membersData = Array.isArray(data.members) ? data.members : []
      //console.log('📊 Set members count:', membersData.length)
      setMembers(membersData)
      
      if (membersData.length === 0) {
        setError('Tidak ada data anggota')
      }
    } catch (error) {
      console.error('❌ Error:', error)
      setError(error instanceof Error ? error.message : 'Unknown error')
      setMembers([])
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        <div className="flex items-center justify-center min-h-[50vh] sm:min-h-[60vh]">
          <div className="text-center px-4">
            <div className="text-5xl sm:text-6xl mb-4 animate-pulse">🌳</div>
            <p className="text-sm sm:text-base text-gray-600">Memuat pohon keluarga...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 sm:p-8 text-center">
          <div className="text-4xl sm:text-5xl mb-4">⚠️</div>
          <h2 className="text-lg sm:text-xl font-semibold text-red-700 mb-2">Error</h2>
          <p className="text-sm sm:text-base text-red-600">{error}</p>
        </div>
      </div>
    )
  }

  //console.log('🔄 Rendering tree with members:', members.length)

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-6 lg:py-8">
      {/* Header - Responsif */}
      <div className="mb-4 sm:mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-1 sm:mb-2 flex items-center gap-2">
              <span className="text-2xl sm:text-3xl lg:text-4xl">🌳</span>
              <span className="break-words">Pohon Keluarga</span>
            </h1>
            <p className="text-sm sm:text-base text-gray-600">
              Visualisasi silsilah keluarga besar kami
            </p>
          </div>
          
          {/* Badge Total Anggota - Responsif */}
          <div className="bg-amber-100 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full flex items-center gap-2 self-start sm:self-center">
            <span className="text-amber-600 text-sm sm:text-base">👨‍👩‍👧‍👦</span>
            <span className="text-xs sm:text-sm font-semibold text-amber-800">
              {members.length} Anggota
            </span>
          </div>
        </div>
        
        {/* Petunjuk interaksi - hanya tampil di mobile */}
        {isMobile && (
          <div className="mt-3 bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-700 flex items-start gap-2">
            <span className="text-sm">💡</span>
            <div>
              <span className="font-medium">Tip:</span> Geser untuk menjelajah, 
              pinch untuk zoom in/out
            </div>
          </div>
        )}
      </div>

      {/* Kirim data state members ke komponen React Flow dengan prop isMobile */}
      <PublicFamilyTree members={members} isMobile={isMobile} />
      
      {/* Tombol Kembali - Responsif */}
      <div className="mt-6 sm:mt-8 lg:mt-10">
        <button
          onClick={() => window.history.back()}
          className="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors font-medium text-sm sm:text-base w-full sm:w-auto justify-center sm:justify-start"
        >
          ← Kembali
        </button>
      </div>
    </div>
  )
}