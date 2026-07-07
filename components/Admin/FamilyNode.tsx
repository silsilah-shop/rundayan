// File: components/Admin/FamilyNode.tsx
'use client'
import { Handle, Position, type NodeProps } from '@xyflow/react'
import { FamilyMember } from '@/types/family'
import { parseCodeInfo } from '@/lib/utils/family-code'

interface FamilyNodeData {
  member: FamilyMember
  role: 'main' | 'spouse'
  spouseNumber?: number
  [key: string]: unknown
}

export default function FamilyNode({ data }: NodeProps) {
  const { member, role, spouseNumber } = data as unknown as FamilyNodeData
  const codeInfo = parseCodeInfo(member.code)
  
  const isMale = member.gender === 'pria'
  const isDeceased = !!member.death_date

  // 1. Warna Garis Tepi
  const getBorderColor = () => {
    if (role === 'spouse') return 'border-pink-400' // Pasangan -> Garis tepi pink
    if (isMale) return 'border-blue-500'           // Utama Pria -> Garis tepi biru
    return 'border-green-400'                      // Utama Perempuan -> Garis tepi hijau
  }

  // 2. Warna Latar Belakang
  const getBgColor = () => {
    if (isDeceased) return 'bg-gray-100'           // Meninggal -> Abu-abu
    if (isMale) return 'bg-blue-200'               // Pria (Utama/Pasangan) -> Latar biru
    return 'bg-green-200'                          // Perempuan (Utama/Pasangan) -> Latar hijau
  }

  return (
    <div 
      className={`
        px-4 py-3 rounded-lg shadow-lg border-2 
        ${getBorderColor()} ${getBgColor()}
        min-w-[200px] max-w-[240px]
        hover:shadow-xl transition-shadow cursor-pointer
        ${isDeceased ? 'opacity-75' : ''}
      `}
    >
      {/* Handle Atas & Bawah (Orang Tua & Anak) */}
      <Handle type="target" position={Position.Top} className="!bg-indigo-500 !w-2 !h-2" />
      <Handle type="source" position={Position.Bottom} className="!bg-indigo-500 !w-2 !h-2" />
      
      {/* Handle Samping Kanan & Kiri (Khusus Pasangan Suami-Istri) */}
      <Handle type="source" position={Position.Right} id="right" className="!bg-pink-500 !w-2 !h-2" />
      <Handle type="target" position={Position.Left} id="left" className="!bg-pink-500 !w-2 !h-2" />
      
      {/* Header: Icon & Generasi */}
      <div className="flex items-center justify-between mb-2">
        <div className="text-2xl">
          {isDeceased ? '🕊️' : isMale ? '👨' : '👩'}
        </div>
        <div className="text-xs bg-white px-2 py-0.5 rounded-full border border-gray-200">
          G{member.generation}
        </div>
      </div>

      {/* Nama */}
      <div className="font-bold text-sm text-gray-900 mb-1 truncate" title={member.name}>
        {member.name}
      </div>

      {/* Role badge */}
      {role === 'spouse' && (
        <div className="text-xs text-pink-700 mb-1">
          {codeInfo.spouseType === 'husband' ? '💍 Suami' : '💍 Istri'} ke-{spouseNumber}
        </div>
      )}

      {/* Info tambahan */}
      <div className="text-xs text-gray-600 space-y-0.5">
        {member.birth_place && (
          <div className="truncate">📍 {member.birth_place}</div>
        )}
        {member.birth_date && (
          <div>
            🎂 {new Date(member.birth_date).getFullYear()}
            {member.death_date && (
              <> - 🌸 {new Date(member.death_date).getFullYear()}</>
            )}
          </div>
        )}
      </div>

      {/* Kode (kecil di bawah) */}
      <div className="text-[10px] text-gray-400 font-mono mt-2 truncate">
        {member.code}
      </div>
    </div>
  )
}