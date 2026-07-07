// components/Admin/PhotoDisplay.tsx
'use client'

import { useState, useEffect } from 'react'

interface PhotoDisplayProps {
  filePath: string | null
  alt: string
  className?: string
  fallbackIcon?: string
}

export default function PhotoDisplay({ 
  filePath, 
  alt, 
  className = 'w-12 h-12 rounded-full object-cover',
  fallbackIcon = '👤'
}: PhotoDisplayProps) {
  const [signedUrl, setSignedUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!filePath) {
      setLoading(false)
      return
    }

    const fetchSignedUrl = async () => {
      try {
        const response = await fetch('/api/admin/photo?action=get', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ filePath }),
          credentials: 'include'
        })

        if (!response.ok) {
          throw new Error('Failed to fetch photo')
        }

        const data = await response.json()
        setSignedUrl(data.signedUrl)
        
        // Auto-refresh signed URL 5 menit sebelum expired (55 menit)
        setTimeout(() => {
          fetchSignedUrl()
        }, 55 * 60 * 1000)

      } catch (error) {
        console.error('Error fetching photo:', error)
        setError(true)
      } finally {
        setLoading(false)
      }
    }

    fetchSignedUrl()
  }, [filePath])

  if (loading) {
    return (
      <div className={`${className} bg-gray-200 animate-pulse flex items-center justify-center`}>
        <span className="text-gray-400">⏳</span>
      </div>
    )
  }

  if (error || !signedUrl) {
    return (
      <div className={`${className} bg-gray-100 flex items-center justify-center`}>
        <span className="text-2xl">{fallbackIcon}</span>
      </div>
    )
  }

  return (
    <img 
      src={signedUrl}
      alt={alt}
      className={className}
      onError={() => setError(true)}
    />
  )
}