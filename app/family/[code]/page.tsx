// File: app/family/[code]/page.tsx
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { familySupabase } from '@/lib/supabase/family/client'
import { parseCodeInfo, getGenerationLabel } from '@/lib/utils/family-code'
import PhotoDisplay from '@/components/Admin/PhotoDisplay'

interface PageProps {
  params: Promise<{ code: string }>
}

export async function generateStaticParams() {
  // Pre-generate halaman untuk semua anggota (opsional, untuk performa)
  return []
}

export async function generateMetadata({ params }: PageProps) {
  const { code } = await params
  const { data: member } = await familySupabase
    .from('family_members')
    .select('name, biography')
    .eq('code', code)
    .single()

  return {
    title: member ? `${member.name} - Silsilah Keluarga` : 'Anggota Keluarga',
    description: member?.biography || `Profil ${member?.name || 'anggota'} dalam silsilah keluarga`,
  }
}

export default async function MemberDetailPage({ params }: PageProps) {
  const { code } = await params
  
  // Fetch data anggota
  const { data: member, error } = await familySupabase
    .from('family_members')
    .select('*')
    .eq('code', code)
    .single()

  if (error || !member) {
    notFound()
  }

  const codeInfo = parseCodeInfo(member.code)
  const isMale = member.gender === 'pria'
  const isDeceased = !!member.death_date

  // Fetch orang tua
  let parent = null
  if (member.parent_code) {
    const { data } = await familySupabase
      .from('family_members')
      .select('*')
      .eq('code', member.parent_code)
      .single()
    parent = data
  }

  // Orang tua kedua (pasangan dari parent) — misal: jika garis keturunan dari ayah,
  // maka otherParent adalah ibu kandung (istri dari `parent`), begitu juga sebaliknya
  let otherParent = null
  if (!codeInfo.isSpouse && member.spouse_parent_code) {
    const { data } = await familySupabase
      .from('family_members')
      .select('*')
      .eq('code', member.spouse_parent_code)
      .single()
    otherParent = data
  }

  let memberSpouses: any[] = []

  // Method 1: cari lewat spouse_code milik member (jika ada relasi langsung)
  if (member.spouse_code) {
    const { data } = await familySupabase
      .from('family_members')
      .select('*')
      .eq('code', member.spouse_code)
      .single()
    if (data) memberSpouses.push(data)
  }

  // Method 2: reverse — cari member lain yang spouse_code-nya menunjuk ke kode member ini
  if (memberSpouses.length === 0) {
    const { data } = await familySupabase
      .from('family_members')
      .select('*')
      .eq('spouse_code', member.code)
      .single()
    if (data) memberSpouses.push(data)
  }

  // Method 3: HANYA valid jika member yang dibuka adalah record pasangan (code punya suffix -M/angka)
  // Di record pasangan, spouse_parent_code menunjuk ke kode member utama (pasangannya)
  if (memberSpouses.length === 0 && codeInfo.isSpouse && member.spouse_parent_code) {
    const { data } = await familySupabase
      .from('family_members')
      .select('*')
      .eq('code', member.spouse_parent_code)
      .single()
    if (data) memberSpouses.push(data)
  }

  // Method 4: reverse — cari record pasangan yang spouse_parent_code-nya menunjuk ke kode member ini
  // Ini yang menemukan "pasangan dari member utama" (termasuk pasangan orang tua di halamannya sendiri)
  if (memberSpouses.length === 0) {
    const { data } = await familySupabase
      .from('family_members')
      .select('*')
      .eq('spouse_parent_code', member.code)
      .single()
    if (data) memberSpouses.push(data)
  }

  // //console.log('Final memberSpouses for', member.code, ':', memberSpouses)

  // Jika anggota ini adalah pasangan, cari anggota utamanya
  let mainMember = null
  if (codeInfo.isSpouse) {
    const { data } = await familySupabase
      .from('family_members')
      .select('*')
      .eq('code', codeInfo.baseCode)
      .single()
    mainMember = data
  }

  // Fetch anak-anak
  const childrenParentCode = codeInfo.isSpouse ? codeInfo.baseCode : member.code
  const { data: children } = await familySupabase
    .from('family_members')
    .select('*')
    .eq('parent_code', childrenParentCode)
    .order('code', { ascending: true })

  // Hitung usia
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

  // Tentukan status pernikahan
  const getMaritalStatus = () => {
    if (memberSpouses.length > 0) {
      return 'Menikah'
    }
    return 'Belum Menikah'
  }

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 lg:px-8 py-4 sm:py-8 lg:py-12">
      {/* Breadcrumb */}
      <nav className="mb-4 sm:mb-6 text-xs sm:text-sm">
        <Link href="/family" className="text-amber-600 hover:text-amber-700">
          🏠 Beranda
        </Link>
        <span className="mx-2 text-gray-400">/</span>
        <span className="text-gray-600 truncate max-w-[150px] inline-block align-bottom">
          {member.name}
        </span>
      </nav>

      {/* Card Utama */}
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border border-amber-100">
        {/* Header dengan gradient - DIPERKECIL UNTUK HP */}
        <div className={`relative h-32 sm:h-40 md:h-48 ${
          isDeceased 
            ? 'bg-gradient-to-br from-gray-500 to-slate-700' 
            : isMale 
              ? 'bg-gradient-to-br from-blue-500 to-indigo-700' 
              : 'bg-gradient-to-br from-pink-500 to-rose-700'
        }`}>
          {/* Pattern dekoratif lebih kecil di HP */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-2 right-2 sm:top-4 sm:right-4 text-5xl sm:text-6xl md:text-8xl">
              {isDeceased ? '🌸' : isMale ? '👨' : '👩'}
            </div>
          </div>

          {/* Badge - DIPERKECIL UNTUK HP */}
          <div className="absolute top-3 left-3 sm:top-6 sm:left-6 bg-white/90 backdrop-blur-sm px-2 py-1 sm:px-3 sm:py-1.5 md:px-4 md:py-2 rounded-full">
            <span className="text-xs sm:text-sm font-semibold text-gray-700">
              {getGenerationLabel(member.generation)}
            </span>
          </div>

          {codeInfo.isSpouse && (
            <div className="absolute top-3 right-3 sm:top-6 sm:right-6 bg-white/90 backdrop-blur-sm px-2 py-1 sm:px-3 sm:py-1.5 md:px-4 md:py-2 rounded-full">
              <span className="text-xs sm:text-sm font-semibold text-purple-700">
                💍 {codeInfo.spouseType === 'husband' ? 'Suami' : 'Istri'} ke-{codeInfo.spouseNumber}
              </span>
            </div>
          )}
        </div>

        {/* Foto profil - DIPERKECIL UNTUK HP */}
        <div className="relative px-4 sm:px-6 md:px-8 flex flex-col sm:flex-row items-start sm:items-end gap-3 sm:gap-4 md:gap-6">
          {/* Foto profil */}
          <div className={`
            w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 lg:w-35 lg:h-35 
            rounded-full border-4 sm:border-6 md:border-8 border-white shadow-xl overflow-hidden shrink-0 
            -mt-10 sm:-mt-14 md:-mt-20
            ${isMale ? 'bg-blue-100' : 'bg-green-100'}
            flex items-center justify-center
          `}>
            <PhotoDisplay 
              filePath={member.photo_url || null}
              alt={member.name}
              className="w-full h-full object-cover"
              fallbackIcon={isDeceased ? '🌸' : isMale ? '👨' : '👩'}
            />
          </div>

          {/* Nama - DIPERKECIL UNTUK HP */}
          <div className="flex flex-col pb-2 sm:pb-4 md:pb-8 flex-1 min-w-0">
            <h1 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 break-words">
              {member.name}
            </h1>
            {member.phone && (
              <h2 className="text-xs sm:text-sm font-bold text-gray-900 break-words">
                📱 {member.phone}
              </h2>
            )}
          </div>
        </div>

        {/* Info Utama - MODIFIED GRID UNTUK HP */}
        <div className="p-3 sm:p-4 md:p-6 lg:p-8 pt-2 sm:pt-3 md:pt-4 lg:pt-6">
          {/* Info Grid - RESPONSIF */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3 md:gap-4 mb-4 sm:mb-6 md:mb-8">
            {/* Status */}
            <div className="sm:col-span-1">
              <InfoItem 
                icon="💍" 
                label="Status" 
                value={getMaritalStatus()}
              />
            </div>

            {/* Jenis Kelamin */}
            <div className="sm:col-span-1">
              <InfoItem 
                icon="👤" 
                label="Jenis Kelamin" 
                value={
                  member.gender === 'male' || member.gender === 'L' ? 'Laki-laki' : 
                  member.gender === 'female' || member.gender === 'P' ? 'Perempuan' : 
                  member.gender || '-'
                } 
              />
            </div>

            {/* Pasangan - full width di HP */}
            {memberSpouses.length > 0 && (
              <div className="sm:col-span-2 lg:col-span-1">
                <div className="bg-gray-50 rounded-xl p-3 sm:p-4 border border-gray-100 h-full">
                  <div className="flex items-center gap-3">
                    <div className="text-xl sm:text-2xl">💑</div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wide">Pasangan</div>
                      {memberSpouses.map((spouse: any) => (
                        <div key={spouse.code} className="font-semibold text-gray-800 text-sm sm:text-base truncate">
                          {spouse.name}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tempat & Tanggal Lahir - full width di HP */}
            {(member.birth_place || member.birth_date) && (
              <div className="sm:col-span-1 lg:col-span-1">
                <InfoItem 
                  icon="🎂"
                  label="Tempat & Tanggal Lahir"
                  value={[
                    member.birth_place,
                    member.birth_date ? new Date(member.birth_date).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    }) : null
                  ].filter(Boolean).join(', ')}
                />
              </div>
            )}

            {/* Alamat Rumah - full width di HP */}
            {(member.address_initial || member.address_next || member.city_initial || member.province_initial) && (
              <div className="sm:col-span-1 lg:col-span-2">
                <div className="bg-gray-50 rounded-xl p-3 sm:p-4 border border-gray-100 h-full">
                  <div className="flex items-start gap-3">
                    <div className="text-xl sm:text-2xl">🏠</div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wide">Alamat Rumah</div>
                      {member.address_initial && (
                        <div className="text-sm sm:text-base text-gray-800 break-words">
                          {[
                            member.address_initial,
                            member.city_initial,
                            member.province_initial,
                          ].filter(Boolean).join(', ')}
                        </div>
                      )}
                      {member.address_next && (
                        <div className="text-sm sm:text-base text-gray-800 break-words pt-1 border-t border-gray-200 mt-1">
                          {[
                            member.address_next,
                            member.city_next,
                            member.province_next,
                          ].filter(Boolean).join(', ')}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tanggal Meninggal */}
            {member.death_date && (
              <div className="sm:col-span-1 lg:col-span-1">
                <InfoItem 
                  icon="🕯️"
                  label="Tanggal Meninggal"
                  value={[
                    member.death_place,
                    member.death_date ? new Date(member.death_date).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    }) : null
                  ].filter(Boolean).join(', ')}
                />
              </div>
            )}

            {/* Alamat Makam */}
            {member.cemetery_address && (
              <div className="sm:col-span-1 lg:col-span-2">
                <InfoItem 
                  icon="🪦"
                  label="Alamat Makam"
                  value={member.cemetery_address}
                />
              </div>
            )}
          </div>

          {/* Biografi */}
          {member.biography && (
            <div className="mb-4 sm:mb-6 md:mb-8">
              <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-2 sm:mb-3 flex items-center gap-2">
                📖 Biografi
              </h3>
              <div className="bg-amber-50 border-l-4 border-amber-400 p-4 sm:p-6 rounded-r-lg">
                <p className="text-sm sm:text-base text-gray-700 whitespace-pre-line leading-relaxed">
                  {member.biography}
                </p>
              </div>
            </div>
          )}

          {/* Hubungan Keluarga */}
          <div className="space-y-4 sm:space-y-6">
            {(parent || otherParent || mainMember || memberSpouses.length > 0) && (
              <RelationSection title="👨‍👩‍👧‍👦 Orang Tua">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3 md:gap-4">
                  {parent && (
                    <div className="flex flex-col gap-2">
                      <RelationCard member={parent} />
                    </div>
                  )}
                  {otherParent && (
                    <div className="flex flex-col gap-2">
                      <RelationCard member={otherParent} />
                    </div>
                  )}
                  {mainMember && (
                    <div className="flex flex-col gap-2">
                      <RelationCard member={mainMember} />
                    </div>
                  )}
                </div>
              </RelationSection>
            )}

            {/* Anak-anak */}
            {children && children.length > 0 && (
              <RelationSection title={`👶 Anak (${children.length})`}>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3 md:gap-4">
                  {children.map((child: any) => (
                    <RelationCard key={child.code} member={child} />
                  ))}
                </div>
              </RelationSection>
            )}
          </div>

          {/* Tombol Kembali */}
          <div className="mt-8 sm:mt-10 md:mt-12 pt-6 sm:pt-8 border-t border-gray-200">
            <Link 
              href="/family" 
              className="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-medium text-sm sm:text-base w-full sm:w-auto justify-center sm:justify-start"
            >
              ← Kembali ke Silsilah Keluarga
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

// MODIFIKASI InfoItem - lebih compact di HP
function InfoItem({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="bg-gray-50 rounded-xl p-3 sm:p-4 border border-gray-100 h-full">
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="text-xl sm:text-2xl shrink-0">{icon}</div>
        <div className="min-w-0 flex-1">
          <div className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wide">{label}</div>
          <div className="font-semibold text-gray-800 text-sm sm:text-base break-words">{value}</div>
        </div>
      </div>
    </div>
  )
}

// Komponen Section Hubungan
function RelationSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-800 mb-3">{title}</h3>
      {children}
    </div>
  )
}

// MODIFIKASI RelationCard - lebih kecil di HP
function RelationCard({ member }: { member: any }) {
  const isMale = member.gender === 'pria'
  const isDeceased = !!member.death_date

  return (
    <Link 
      href={`/family/${member.code}`}
      className="block bg-white border-2 border-gray-100 hover:border-amber-300 rounded-xl p-3 sm:p-4 transition-all hover:shadow-lg group"
    >
      <div className="flex items-center gap-2 sm:gap-3">
        <div className={`
          w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 
          rounded-full flex items-center justify-center text-lg sm:text-xl md:text-2xl
          ${isDeceased ? 'bg-gray-100' : isMale ? 'bg-blue-100' : 'bg-pink-100'}
          overflow-hidden shrink-0
        `}>
          {member.photo_url ? (
            <PhotoDisplay 
              filePath={member.photo_url}
              alt={member.name}
              className="w-full h-full object-cover"
              fallbackIcon={isDeceased ? '🕊️' : isMale ? '👨' : '👩'}
            />
          ) : (
            isDeceased ? '🕊️' : isMale ? '👨' : '👩'
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-gray-900 group-hover:text-amber-700 truncate text-sm sm:text-base">
            {member.name}
          </div>
          <div className="text-[10px] sm:text-xs text-gray-500">
            {getGenerationLabel(member.generation)}
          </div>
        </div>
        <div className="text-gray-400 group-hover:text-amber-600 text-sm sm:text-base">→</div>
      </div>
    </Link>
  )
}