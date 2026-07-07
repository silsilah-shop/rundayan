//File: components/Admin/MemberForm.tsx
'use client'

import { useState, useEffect } from 'react'
import { FamilyMember, FamilyMemberInput } from '@/types/family'
import { 
  generateChildCode, 
  generateRootCode, 
  generateSpouseCode,
  getGenerationFromCode,
  getGenerationLabel,
  parseCodeInfo
} from '@/lib/utils/family-code'
import PhotoUpload from './PhotoUpload'  // ← TAMBAHKAN INI
import PhotoDisplay from './PhotoDisplay' // ← TAMBAHKAN INI

interface MemberFormProps {
  initialData?: Partial<FamilyMember>
  onSubmit: (data: FamilyMemberInput) => Promise<void>
  onCancel: () => void
  familyMembers: FamilyMember[]
}

// ✨ HELPER: Konversi string kosong ke null dan filter field yang valid
function cleanFormData(data: FamilyMemberInput): FamilyMemberInput {
  // Field yang valid (hanya yang ada di database)
  const validFields: Array<keyof FamilyMemberInput> = [
    'code', 'name', 'generation', 'parent_code', 'gender', 
    'marriage_sequence', 'spouse_parent_code', 'photo_url', 
    'birth_place', 'birth_date', 'death_date', 'biography',
    'address_initial', 'city_initial', 'province_initial',
    'address_next', 'city_next', 'province_next', 'phone',
    'cemetery_address'
  ]
  
  const cleaned: Partial<FamilyMemberInput> = {}
  
  validFields.forEach(field => {
    const value = data[field]
    // Konversi string kosong ke null, pertahankan nilai lain
    Object.assign(cleaned, {
      [field]: value === '' || value === undefined ? null : value,
    })
  })
  
  return cleaned as FamilyMemberInput
}

export default function MemberForm({ 
  initialData, 
  onSubmit, 
  onCancel,
  familyMembers 
}: MemberFormProps) {
  const [formData, setFormData] = useState<FamilyMemberInput>({
    name: initialData?.name || '',
    gender: initialData?.gender || 'pria',
    birth_date: initialData?.birth_date || '',
    death_date: initialData?.death_date || '',
    birth_place: initialData?.birth_place || '',
    photo_url: initialData?.photo_url || '',
    biography: initialData?.biography || '',
    parent_code: initialData?.parent_code || '',
    code: initialData?.code || '',
    generation: initialData?.generation || 1,
    marriage_sequence: initialData?.marriage_sequence || 1,
    spouse_parent_code: initialData?.spouse_parent_code ?? null,
    city_initial: initialData?.city_initial || '',
    province_initial: initialData?.province_initial || '',
    address_initial: initialData?.address_initial || '',
    city_next: initialData?.city_next || '',
    province_next: initialData?.province_next || '',
    address_next: initialData?.address_next || '',
    phone: initialData?.phone || '',
    cemetery_address: initialData?.cemetery_address || '',
  })

  const [loading, setLoading] = useState(false)
  const [memberType, setMemberType] = useState<'child' | 'spouse' | 'root'>(() => {
  if (initialData?.code) {
    const info = parseCodeInfo(initialData.code)
    if (info.isSpouse) return 'spouse'
    if (initialData.generation === 1) return 'root'
    return 'child'
  }
  return 'child'
  })
  const [autoCode, setAutoCode] = useState<string>('')
  const [autoGeneration, setAutoGeneration] = useState<number>(1)
  const [availableMarriages, setAvailableMarriages] = useState<Array<{
    sequence: number
    spouseName: string
    spouseCode: string
  }>>([])
  const [isPhotoUploading, setIsPhotoUploading] = useState(false) // ← TAMBAHKAN

  useEffect(() => {
      if (initialData?.code) {
        setAutoCode(initialData.code)
        setAutoGeneration(initialData.generation || getGenerationFromCode(initialData.code))
        return
      }
  
      if (memberType === 'root') {
        const rootCount = familyMembers.filter(m => {
          const info = parseCodeInfo(m.code)
          return info.generation === 1 && !info.isSpouse
        }).length
        
        let rootNumber = rootCount
        let newCode = generateRootCode(rootNumber)
        
        // Amankan jika kode root sudah ada
        while (familyMembers.some(m => m.code === newCode)) {
          rootNumber++
          newCode = generateRootCode(rootNumber)
        }
        
        setAutoCode(newCode)
        setAutoGeneration(1)
      } 
      else if (memberType === 'spouse' && formData.spouse_parent_code) {
        const spouse = familyMembers.find(m => m.code === formData.spouse_parent_code)
        if (spouse) {
          const existingSpouses = familyMembers.filter(m => {
            const info = parseCodeInfo(m.code)
            return info.baseCode === spouse.code && info.isSpouse
          })
          
          let spouseNumber = existingSpouses.length + 1
          let newCode = generateSpouseCode(spouse.code, spouseNumber, spouse.gender)
          
          // ✨ FIX: Amankan jika kode pasangan sudah terpakai
          while (familyMembers.some(m => m.code === newCode)) {
            spouseNumber++
            newCode = generateSpouseCode(spouse.code, spouseNumber, spouse.gender)
          }
          
          setAutoCode(newCode)
          setAutoGeneration(spouse.generation || 1)
        }
      }
      else if (memberType === 'child' && formData.parent_code) {
        const parent = familyMembers.find(m => m.code === formData.parent_code)
        if (parent) {
          const existingChildren = familyMembers.filter(m => m.parent_code === parent.code)
          
          let childNumber = existingChildren.length + 1
          let newCode = generateChildCode(parent.code, childNumber)
          
          // ✨ FIX: Amankan jika kode anak sudah terpakai
          while (familyMembers.some(m => m.code === newCode)) {
            childNumber++
            newCode = generateChildCode(parent.code, childNumber)
          }
          
          const newGeneration = (parent.generation || 1) + 1
          
          setAutoCode(newCode)
          setAutoGeneration(newGeneration)
  
          const parentSpouses = familyMembers.filter(m => {
            const info = parseCodeInfo(m.code)
            return info.baseCode === parent.code && info.isSpouse
          })
  
          const marriages = parentSpouses.map((spouse, index) => ({
            sequence: index + 1,
            spouseName: spouse.name,
            spouseCode: spouse.code
          }))
  
          if (marriages.length === 0) {
            marriages.push({
              sequence: 1,
              spouseName: '(Tidak ada pasangan tercatat)',
              spouseCode: ''
            })
          }
  
          setAvailableMarriages(marriages)
          
          if (!formData.marriage_sequence || formData.marriage_sequence === 1) {
            setFormData(prev => ({
              ...prev,
              marriage_sequence: 1,
              spouse_parent_code: marriages[0]?.spouseCode || null
            }))
          }
        }
      }
      else {
        setAutoCode('')
        setAutoGeneration(1)
        setAvailableMarriages([])
      }
    }, [memberType, formData.parent_code, formData.spouse_parent_code, initialData, familyMembers])
  
    useEffect(() => {
      if (formData.marriage_sequence && availableMarriages.length > 0) {
        const marriage = availableMarriages.find(m => m.sequence === formData.marriage_sequence)
        if (marriage) {
          setFormData(prev => ({
            ...prev,
            spouse_parent_code: marriage.spouseCode || null
          }))
        }
      }
    }, [formData.marriage_sequence, availableMarriages])
  
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault()
      setLoading(true)
      try {
        const finalData = {
          ...formData,
          code: autoCode,
          generation: autoGeneration,
          marriage_sequence: formData.marriage_sequence || 1,
        }
        
        // ✨ Clean data sebelum submit (hapus field yang tidak valid)
        const cleanedData = cleanFormData(finalData)
        
        await onSubmit(cleanedData)
      } catch (error) {
        console.error('Error submitting form:', error)
      } finally {
        setLoading(false)
      }
    }
  
    const selectedParent = familyMembers.find(m => m.code === formData.parent_code)
    const selectedSpouse = familyMembers.find(m => m.code === formData.spouse_parent_code)

    const handlePhotoUploadSuccess = (filePath: string) => {
      setFormData(prev => ({ ...prev, photo_url: filePath }))
    }

    const handlePhotoRemove = () => {
      setFormData(prev => ({ ...prev, photo_url: '' }))
    }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Pilihan Tipe Anggota */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <label className="block text-sm font-semibold text-purple-900 mb-3">
          Hubungan / Tipe Anggota Keluarga
        </label>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              setMemberType('root')
              setFormData({ ...formData, parent_code: '', spouse_parent_code: null })
            }}
            className={`p-3 rounded-lg border-2 transition-all ${
              memberType === 'root'
                ? 'border-purple-600 bg-purple-100'
                : 'border-gray-300 bg-white hover:border-purple-400'
            }`}
          >
            <div className="text-2xl mb-1">👑</div>
            <div className="text-xs font-medium">Kepala Keluarga</div>
          </button>
          <button
            type="button"
            onClick={() => {
              setMemberType('child')
              setFormData({ ...formData, spouse_parent_code: null })
            }}
            className={`p-3 rounded-lg border-2 transition-all ${
              memberType === 'child'
                ? 'border-purple-600 bg-purple-100'
                : 'border-gray-300 bg-white hover:border-purple-400'
            }`}
          >
            <div className="text-2xl mb-1">👶</div>
            <div className="text-xs font-medium">Anak/Cucu</div>
          </button>
          <button
            type="button"
            onClick={() => {
              setMemberType('spouse')
              setFormData({ ...formData, parent_code: '' })
            }}
            className={`p-3 rounded-lg border-2 transition-all ${
              memberType === 'spouse'
                ? 'border-purple-600 bg-purple-100'
                : 'border-gray-300 bg-white hover:border-purple-400'
            }`}
          >
            <div className="text-2xl mb-1">💍</div>
            <div className="text-xs font-medium">Pasangan</div>
          </button>
        </div>
      </div>

      {/* Info Code Otomatis */}
      {autoCode && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <span className="text-2xl">🔢</span>
            <div className="flex-1">
              <p className="text-sm font-semibold text-blue-900">
                Kode akan di-generate otomatis
              </p>
              <div className="mt-2 space-y-1 text-sm">
                <div>
                  <span className="text-blue-700">Kode:</span>{' '}
                  <span className="font-mono font-bold text-blue-900">{autoCode}</span>
                </div>
                <div>
                  <span className="text-blue-700">Generasi:</span>{' '}
                  <span className="font-bold text-blue-900">
                    {autoGeneration} - {getGenerationLabel(autoGeneration)}
                  </span>
                </div>
                {memberType === 'spouse' && selectedSpouse && (
                  <div className="text-xs text-blue-600 mt-1">
                    ✓ {selectedSpouse.gender === 'pria' ? 'Istri' : 'Suami'} dari <strong>{selectedSpouse.name}</strong>
                  </div>
                )}
                {memberType === 'child' && selectedParent && (
                  <div className="text-xs text-blue-600 mt-1">
                    ✓ Anak dari <strong>{selectedParent.name}</strong>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700">Nama Lengkap</label>
        <input
          type="text"
          required
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Jenis Kelamin</label>
        <select
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          value={formData.gender}
          onChange={(e) => setFormData({ ...formData, gender: e.target.value as 'pria' | 'perempuan' })}
        >
          <option value="pria">Pria</option>
          <option value="perempuan">Perempuan</option>
        </select>
      </div>

      {memberType === 'child' && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Orang Tua <span className="text-red-500">*</span>
            </label>
            <select
              required
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              value={formData.parent_code || ''}
              onChange={(e) => setFormData({ ...formData, parent_code: e.target.value, marriage_sequence: 1 })}
            >
              <option value="">Pilih orang tua...</option>
              <option value="">Pilih pasangan...</option>
              {familyMembers
                .filter(m => {
                  const info = parseCodeInfo(m.code)
                  return !info.isSpouse && m.id !== initialData?.id
                })
                .map((member) => (
                  <option key={member.code} value={member.code}>
                    {member.name} - {getGenerationLabel(member.generation || 1)}
                  </option>
                ))}
            </select>
          </div>

          {selectedParent && availableMarriages.length > 1 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <label className="block text-sm font-medium text-yellow-900 mb-2">
                Dari Pernikahan Ke-berapa? <span className="text-red-500">*</span>
              </label>
              <select
                required
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                value={formData.marriage_sequence || 1}
                onChange={(e) => setFormData({ ...formData, marriage_sequence: parseInt(e.target.value) })}
              >
                {availableMarriages.map((marriage) => (
                  <option key={marriage.sequence} value={marriage.sequence}>
                    Pernikahan ke-{marriage.sequence} - dengan {marriage.spouseName}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs text-yellow-700">
                💡 Pilih pernikahan mana yang menghasilkan anak ini
              </p>
            </div>
          )}

          {selectedParent && availableMarriages.length === 1 && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
              <p className="text-sm text-gray-700">
                ✓ Anak dari pernikahan {selectedParent.gender === 'pria' ? 'dengan istri' : 'dengan suami'}: 
                {' '}<strong>{availableMarriages[0]?.spouseName || '(belum ada pasangan tercatat)'}</strong>
              </p>
            </div>
          )}
        </>
      )}

      {memberType === 'spouse' && (
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Pasangan (Suami/Istri) <span className="text-red-500">*</span>
          </label>
          <select
            required
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            value={formData.spouse_parent_code || ''}
            onChange={(e) => setFormData({ ...formData, spouse_parent_code: e.target.value })}
          >
            <option value="">Pilih pasangan...</option>
            {familyMembers
              .filter(m => {
                const info = parseCodeInfo(m.code)
                return !info.isSpouse && m.id !== initialData?.id
              })
              .map((member) => (
                <option key={member.code} value={member.code}>
                  {member.name} - {getGenerationLabel(member.generation || 1)} ({member.gender === 'pria' ? 'L' : 'P'})
                </option>
              ))}
          </select>
          {selectedSpouse && (
            <p className="mt-1 text-xs text-gray-600">
              {selectedSpouse.gender === 'pria' 
                ? '💡 Akan ditambahkan sebagai ISTRI' 
                : '💡 Akan ditambahkan sebagai SUAMI'}
            </p>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Tanggal Lahir</label>
          <input
            type="date"
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            value={formData.birth_date || ''}
            onChange={(e) => setFormData({ ...formData, birth_date: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Tanggal Meninggal</label>
          <input
            type="date"
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            value={formData.death_date || ''}
            onChange={(e) => setFormData({ ...formData, death_date: e.target.value })}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Tempat Lahir</label>
        <input
          type="text"
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          value={formData.birth_place || ''}
          onChange={(e) => setFormData({ ...formData, birth_place: e.target.value })}
        />
      </div>

      <div className="border-t border-gray-200 pt-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Alamat Awal</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Kab/Kota Awal</label>
            <input
              type="text"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              value={formData.city_initial || ''}
              onChange={(e) => setFormData({ ...formData, city_initial: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Provinsi Awal</label>
            <input
              type="text"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              value={formData.province_initial || ''}
              onChange={(e) => setFormData({ ...formData, province_initial: e.target.value })}
            />
          </div>
        </div>
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700">Alamat Awal</label>
          <textarea
            rows={2}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            value={formData.address_initial || ''}
            onChange={(e) => setFormData({ ...formData, address_initial: e.target.value })}
          />
        </div>
      </div>

      <div className="border-t border-gray-200 pt-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Alamat Akhir</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Kab/Kota Akhir</label>
            <input
              type="text"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              value={formData.city_next || ''}
              onChange={(e) => setFormData({ ...formData, city_next: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Provinsi Akhir</label>
            <input
              type="text"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              value={formData.province_next || ''}
              onChange={(e) => setFormData({ ...formData, province_next: e.target.value })}
            />
          </div>
        </div>
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700">Alamat Akhir</label>
          <textarea
            rows={2}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            value={formData.address_next || ''}
            onChange={(e) => setFormData({ ...formData, address_next: e.target.value })}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">No HP</label>
          <input
            type="tel"
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            value={formData.phone || ''}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Alamat Makam</label>
          <input
            type="text"
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            value={formData.cemetery_address || ''}
            onChange={(e) => setFormData({ ...formData, cemetery_address: e.target.value })}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">URL Foto</label>
        <input
          type="url"
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          value={formData.photo_url || ''}
          onChange={(e) => setFormData({ ...formData, photo_url: e.target.value })}
        />
      </div>

      <div className="border-t border-gray-200 pt-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">📸 Foto</h3>
        <PhotoUpload
          currentPhotoUrl={formData.photo_url || null}
          memberCode={autoCode || formData.code || ''}
          memberName={formData.name || 'Anggota'}
          onUploadSuccess={handlePhotoUploadSuccess}
          onRemove={handlePhotoRemove}
          isUploading={isPhotoUploading}
          setIsUploading={setIsPhotoUploading}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Biografi</label>
        <textarea
          rows={4}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          value={formData.biography || ''}
          onChange={(e) => setFormData({ ...formData, biography: e.target.value })}
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={loading || isPhotoUploading}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? 'Menyimpan...' : 'Simpan'}
        </button>
      </div>
    </form>
  )
}