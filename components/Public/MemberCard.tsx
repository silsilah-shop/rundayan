//File: components/Public/MemberCard.tsx
'use client'

import Link from 'next/link'
import { FamilyMember } from '@/types/family'
import { parseCodeInfo, getGenerationLabel } from '@/lib/utils/family-code'
import PhotoDisplay from '@/components/Admin/PhotoDisplay' // ✅ PASTIKAN IMPORT INI

interface MemberCardProps {
  member: FamilyMember
}

export default function MemberCard({ member }: MemberCardProps) {
  const codeInfo = parseCodeInfo(member.code)
  const isMale = member.gender === 'pria'
  const isDeceased = !!member.death_date

  // Hitung usia (jika ada tanggal lahir)
  const getAge = () => {
    if (!member.birth_date) return null
    const birth = new Date(member.birth_date)
    const end = member.death_date ? new Date(member.death_date) : new Date()
    let age = end.getFullYear() - birth.getFullYear()
    const m = end.getMonth() - birth.getMonth()
    if (m < 0 || (m === 0 && end.getDate() < birth.getDate())) age--
    return age
  }

  const age = getAge()

  return (
    <Link href={`/family/${member.code}`}>
      <div className={`
        group bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 
        overflow-hidden cursor-pointer border-2
        ${isDeceased ? 'border-gray-200 opacity-90' : isMale ? 'border-blue-100 hover:border-blue-300' : 'border-pink-100 hover:border-pink-300'}
        hover:-translate-y-1
      `}>
        {/* Header dengan gradient */}
        <div className={`h-24 relative ${
          isDeceased 
            ? 'bg-gradient-to-br from-gray-400 to-slate-500' 
            : isMale 
              ? 'bg-gradient-to-br from-blue-400 to-indigo-500' 
              : 'bg-gradient-to-br from-pink-400 to-rose-500'
        }`}>
          {/* Pattern dekoratif */}
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-2 right-2 text-4xl">
              {isDeceased ? '🌸' : isMale ? '👨' : '👩'}
            </div>
          </div>

          {/* Badge generasi */}
          <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-gray-700">
            G{member.generation}
          </div>

          {/* Badge status */}
          {codeInfo.isSpouse && (
            <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-purple-700">
              💍 {codeInfo.spouseType === 'husband' ? 'Suami' : 'Istri'}
            </div>
          )}
        </div>

        {/* Foto profil (overlap) */}
        <div className="relative px-6 -mt-12">
          <div className={`
            w-24 h-24 rounded-full border-4 border-white shadow-lg overflow-hidden
            ${isMale ? 'bg-blue-100' : 'bg-pink-100'}
            flex items-center justify-center
          `}>
            {/* ✅ PAKAI PHOTODISPLAY */}
            {member.photo_url ? (
              <PhotoDisplay 
                filePath={member.photo_url}
                alt={member.name}
                className="w-full h-full object-cover"
                fallbackIcon={isDeceased ? '🕊️' : isMale ? '👨' : '👩'}
              />
            ) : (
              <span className="text-5xl">
                {isDeceased ? '🕊️' : isMale ? '👨' : '👩'}
              </span>
            )}
          </div>
        </div>

        {/* Konten - Sisanya tetap sama */}
        <div className="p-6 pt-4">
          {/* Nama */}
          <h3 className="font-bold text-lg text-gray-900 mb-1 line-clamp-2 group-hover:text-amber-700 transition-colors">
            {member.name}
          </h3>

          <div className="space-y-1.5 text-sm">
  
          {/* ✅ Tempat & Tanggal Lahir dalam 1 Baris Horizontal */}
          {(member.birth_place || member.birth_date) && (
            <div className="flex items-center gap-2 text-gray-600 flex-wrap">
              <span>🎂</span>
      
          {/* Bungkus teks agar sejajar */}
          <span className="flex items-center gap-1.5 flex-wrap">
              {/* Tempat Lahir */}
              {member.birth_place && (
          <span className="truncate">{member.birth_place}</span>
          )}
        
          {/* Simbol Pemisah (Hanya muncul jika kedua data ada) */}
            {member.birth_place && member.birth_date && (
              <span className="text-gray-300">,</span>
            )}
        
          {/* Tanggal Lahir */}
            {member.birth_date && (
              <span>
                  {new Date(member.birth_date).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                    </span>
                  )}
                </span>
              </div>
            )}
        </div>

            {member.death_date && (
              <div className="flex items-center gap-2 text-gray-600">
                <span>🌸</span>
                <span>
                  {new Date(member.death_date).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </span>
              </div>
            )}
          </div>

          {/* Action hint */}
          <div className="mt-4 flex items-center justify-end text-xs text-gray-400 group-hover:text-amber-600 transition-colors">
            <span className="flex items-center gap-1">
              Lihat Detail →
            </span>
          </div>
        </div>
    </Link>
  )
}