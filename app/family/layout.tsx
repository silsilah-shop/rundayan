// File: app/family/layout.tsx
import type { Metadata } from 'next'
import { FamilyNavbar } from '@/components/Public/FamilyNavbar'

export const metadata: Metadata = {
  title: 'Silsilah Keluarga',
  description: 'Pohon silsilah keluarga besar kami',
}

export default function FamilyLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
      <FamilyNavbar />
      {/* ✨ PENTING: pt-16 = 64px (tinggi navbar) agar konten tidak tertutup */}
      <main className="pt-16">
        {children}
      </main>
    </div>
  )
}