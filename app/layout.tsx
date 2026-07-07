//File: app/layout.tsx
import type { Metadata } from 'next'
import { Inter, Poppins } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
})

const poppins = Poppins({
  weight: ['400', '600', '700'],
  subsets: ['latin'],
  variable: '--font-poppins',
})

export const metadata: Metadata = {
  title: 'Family n Shop - Silsilah & Toko Keluarga',
  description: 'Website silsilah keluarga 7 generasi dan toko online',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    // ✅ TAMBAHKAN atribut data-scroll-behavior="smooth" di sini
    <html lang="id" data-scroll-behavior="smooth">
      {/* ⚠️ PERHATIAN: Gunakan className dengan benar jika ingin menggabungkan font */}
      <body className={`${inter.className} ${poppins.variable}`}>
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  )
}