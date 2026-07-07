//Foto: components/Admin/PhotoUpload.tsx
'use client'

import { useState, useRef, useEffect } from 'react'
import PhotoDisplay from './PhotoDisplay'

interface PhotoUploadProps {
  currentPhotoUrl: string | null | undefined
  memberCode: string
  memberName: string
  onUploadSuccess: (filePath: string) => void
  onRemove: () => void
  isUploading?: boolean
  setIsUploading?: (loading: boolean) => void
}

export default function PhotoUpload({
  currentPhotoUrl,
  memberCode,
  memberName,
  onUploadSuccess,
  onRemove,
  isUploading: externalIsUploading,
  setIsUploading: externalSetIsUploading
}: PhotoUploadProps) {
  const [internalIsUploading, setInternalIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // 📍 LOGGING 1: Component Mount
  //console.log('🔵 PhotoUpload mounted:', {
    //memberCode,
    //memberName,
    //hasPhoto: !!currentPhotoUrl,
    //currentPhotoUrl
  //})

  const isUploading = externalIsUploading !== undefined ? externalIsUploading : internalIsUploading
  const setIsUploading = externalSetIsUploading || setInternalIsUploading

  useEffect(() => {
    if (error) {
      console.log('🔴 Error set:', error)
      const timer = setTimeout(() => setError(null), 8000)
      return () => clearTimeout(timer)
    }
  }, [error])

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    
    // 📍 LOGGING 2: File Selected
    //console.log('📸 File selected:', {
      //hasFile: !!file,
      //fileName: file?.name,
      //fileType: file?.type,
      //fileSize: file?.size,
      //memberCode
    //})
    
    if (!file) return

    // Validasi file
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if (!validTypes.includes(file.type)) {
      console.log('❌ Invalid file type:', file.type)
      setError('Format file tidak didukung. Gunakan JPG, PNG, GIF, atau WEBP')
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      console.log('❌ File too large:', file.size)
      setError('Ukuran foto maksimal 5MB')
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    if (!memberCode || memberCode === 'new' || memberCode === '') {
      console.log('❌ Invalid memberCode:', memberCode)
      setError('Kode anggota belum tersedia. Simpan data anggota terlebih dahulu.')
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    setError(null)
    setIsUploading(true)
    setUploadProgress(0)

    try {
      // 📍 LOGGING 3: Starting Upload
      //console.log('📤 Starting upload process...')

      // Upload ke Supabase Storage via API
      const formData = new FormData()
      formData.append('file', file)
      formData.append('memberCode', memberCode)

      // 📍 LOGGING 4: Request Details
      //console.log('📤 Request details:', {
        //url: '/api/admin/photo?action=upload',
        //method: 'POST',
        //memberCode,
        //fileName: file.name,
        //fileSize: file.size
      //})

      const response = await fetch('/api/admin/photo?action=upload', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      })

      // 📍 LOGGING 5: Response Received
      //console.log('📥 Response received:', {
        //status: response.status,
        //statusText: response.statusText,
        //ok: response.ok,
        //headers: Object.fromEntries(response.headers)
      //})

      // Baca response sebagai text dulu untuk debug
      const responseText = await response.text()
      
      // 📍 LOGGING 6: Response Body
      //console.log('📥 Response body:', {
        //text: responseText.substring(0, 200),
        //length: responseText.length
      //})

      // Parse JSON
      let responseData
      try {
        responseData = JSON.parse(responseText)
        //console.log('✅ Response parsed:', responseData)
      } catch (parseError) {
        console.error('❌ Failed to parse JSON:', parseError)
        throw new Error(`Server returned invalid response: ${responseText.substring(0, 100)}`)
      }

      if (!response.ok) {
        console.error('❌ Response not OK:', responseData)
        throw new Error(responseData.error || `Upload failed: ${response.status}`)
      }

      // 📍 LOGGING 7: Upload Success
      //console.log('✅ Upload success:', {
        //filePath: responseData.filePath,
        //message: responseData.message
      //})

      // Panggil callback dengan filePath
      onUploadSuccess(responseData.filePath)
      
      // Reset input file
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }

    } catch (error) {
      // 📍 LOGGING 8: Upload Error
      console.error('❌ Upload error:', {
        error: error instanceof Error ? error.message : error,
        stack: error instanceof Error ? error.stack : undefined
      })
      setError(error instanceof Error ? error.message : 'Gagal upload foto. Silakan coba lagi.')
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } finally {
      setIsUploading(false)
      setUploadProgress(0)
      // 📍 LOGGING 9: Upload Complete
      //console.log('🏁 Upload process complete')
    }
  }

  const handleRemove = async () => {
    // 📍 LOGGING 10: Remove Photo
    //console.log('🗑️ Remove photo requested:', {
      //memberCode,
      //memberName,
      //currentPhotoUrl
    //})

    if (!confirm(`Yakin ingin menghapus foto ${memberName}?`)) {
      console.log('❌ Delete cancelled by user')
      return
    }

    if (!currentPhotoUrl) {
      //console.log('❌ No photo to delete')
      return
    }

    setIsUploading(true)
    try {
      //console.log('📤 Sending delete request...')

      const response = await fetch('/api/admin/photo?action=delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          filePath: currentPhotoUrl,
          memberCode 
        }),
        credentials: 'include'
      })

      //console.log('📥 Delete response:', {
        //status: response.status,
        //ok: response.ok
      //})

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(errorData.error || 'Delete failed')
      }

      //console.log('✅ Photo deleted successfully')
      onRemove()
      
    } catch (error) {
      console.error('❌ Delete error:', error)
      setError(error instanceof Error ? error.message : 'Gagal menghapus foto')
    } finally {
      setIsUploading(false)
    }
  }

  const hasPhoto = currentPhotoUrl && currentPhotoUrl.trim() !== ''

  // 📍 LOGGING 11: Render
  //console.log('🔄 Rendering PhotoUpload:', {
    //hasPhoto,
    //isUploading,
    //error: error?.substring(0, 50)
  //})

  return (
    <div className="space-y-3">
      {/* Error message */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg animate-fadeIn">
          <p className="text-sm text-red-800">❌ {error}</p>
        </div>
      )}

      {/* Progress bar */}
      {isUploading && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-gray-600">
            <span>Mengupload...</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Preview foto yang sudah ada */}
      {hasPhoto && (
        <div className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
          <div className="relative">
            <PhotoDisplay 
              filePath={currentPhotoUrl} 
              alt={memberName}
              className="w-20 h-20 rounded-lg object-cover border-2 border-gray-200"
            />
            <button
              type="button"
              onClick={handleRemove}
              disabled={isUploading}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow-lg transition-colors disabled:opacity-50"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-700">✅ Foto sudah diupload</p>
            <p className="text-xs text-gray-500 truncate max-w-[200px]">{currentPhotoUrl}</p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-xs text-indigo-600 hover:text-indigo-800 mt-1"
              disabled={isUploading}
            >
              Ganti foto
            </button>
          </div>
        </div>
      )}

      {/* Upload button */}
      <div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileUpload}
          disabled={isUploading}
        />
        <button
          type="button"
          onClick={() => {
            //console.log('🖱️ Upload button clicked')
            fileInputRef.current?.click()
          }}
          disabled={isUploading || !memberCode || memberCode === 'new'}
          className={`w-full px-4 py-2 border-2 border-dashed rounded-lg transition-colors ${
            isUploading || !memberCode || memberCode === 'new'
              ? 'border-gray-300 bg-gray-50 text-gray-400 cursor-not-allowed'
              : 'border-gray-300 hover:border-indigo-500 hover:bg-indigo-50 text-gray-700 hover:text-indigo-700'
          }`}
        >
          {isUploading ? (
            <span className="flex items-center justify-center space-x-2">
              <svg className="animate-spin h-5 w-5 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Mengupload...</span>
            </span>
          ) : (
            <span className="flex items-center justify-center space-x-2">
              <span className="text-2xl">📸</span>
              <span>
                {!memberCode || memberCode === 'new' 
                  ? 'Simpan anggota terlebih dahulu' 
                  : hasPhoto ? 'Ganti Foto' : 'Upload Foto'
                }
              </span>
            </span>
          )}
        </button>
        <p className="mt-1 text-xs text-gray-500">
          Format: JPG, PNG, GIF, WEBP • Maksimal 5MB
        </p>
        {(!memberCode || memberCode === 'new') && (
          <p className="mt-1 text-xs text-yellow-600">
            ⚠️ Silakan simpan data anggota terlebih dahulu sebelum upload foto
          </p>
        )}
      </div>
    </div>
  )
}