//File: app/page.tsx
import Link from 'next/link'
import { Users, ShoppingBag, ArrowRight } from 'lucide-react'
import { Suspense } from 'react'

// Komponen loading sederhana
function HomePageSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white animate-pulse">
      <div className="container mx-auto px-4 py-20">
        <div className="text-center max-w-3xl mx-auto">
          <div className="h-16 bg-gray-200 rounded-lg mb-4"></div>
          <div className="h-8 bg-gray-200 rounded-lg mb-8 w-2/3 mx-auto"></div>
          <div className="flex justify-center gap-4">
            <div className="h-12 w-32 bg-gray-200 rounded-lg"></div>
            <div className="h-12 w-32 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Komponen utama dengan dynamic import untuk mengurangi bundle size
export default function HomePage() {
  return (
    <Suspense fallback={<HomePageSkeleton />}>
      <HomePageContent />
    </Suspense>
  )
}

function HomePageContent() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white">
      <div className="container mx-auto px-4 py-12 sm:py-20">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-amber-900 mb-4 sm:mb-6">
            ᮖᮙᮤᮜ᮪ᮚ᮪ ᮔ᮪ ᮞ᮪ᮠᮧᮕ᮪
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 mb-6 sm:mb-8">
            Silsilah Keluarga Besar & Ruang Usaha Virtual
          </p>
          
          {/* Tombol dengan ukuran responsif */}
          <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
            <Link
              href="/family"
              prefetch={true} // ✅ Prefetch untuk navigasi lebih cepat
              className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg hover:bg-indigo-700 transition-colors text-sm sm:text-base"
            >
              <Users className="w-4 h-4 sm:w-5 sm:h-5" />
              Lihat Silsilah
            </Link>
            <Link
              href="/shop"
              prefetch={true}
              className="inline-flex items-center gap-2 bg-white text-indigo-600 px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg border-2 border-indigo-600 hover:bg-indigo-50 transition-colors text-sm sm:text-base"
            >
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
              Kunjungi Ruang Usaha
            </Link>
          </div>
        </div>

        {/* Features dengan responsive grid */}
        <div className="grid sm:grid-cols-2 gap-4 sm:gap-8 mt-12 sm:mt-16 max-w-4xl mx-auto">
          <FeatureCard 
            title="📜 7 Generasi"
            description="Telusuri silsilah keluarga hingga 7 generasi dengan visualisasi interaktif"
            subText="ᮒᮨᮜᮥᮞᮥᮛᮤ ᮞᮤᮜ᮪ᮞᮤᮜᮂ ᮊᮨᮜᮥᮃᮁᮌ ᮠᮤᮀᮌ |᮶| ᮌᮨᮔᮨᮛᮞᮤ ᮓᮨᮍᮔ᮪ ᮗᮤᮞᮥᮃᮜᮤᮞᮞᮤ ᮄᮔ᮪ᮒᮨᮛᮊ᮪ᮒᮤᮖ᮪"
          />
          <FeatureCard 
            title="🛒 Ruang Usaha Virtual"
            description="Temukan berbagai produk menarik di ruang usaha virtual yang dikelola oleh keluarga besar"
            subText="ᮒᮨᮙᮥᮊᮔ᮪ ᮘᮨᮁᮘᮌᮄ ᮕᮢᮧᮓᮥᮊ᮪ ᮙᮨᮔᮛᮤᮊ᮪ ᮓᮤ ᮛᮥᮃᮀ ᮅᮞᮠ ᮗᮤᮁᮒᮥᮃᮜ᮪ ᮚᮀ ᮓᮤᮊᮨᮜᮧᮜ ᮇᮜᮨᮂ ᮊᮨᮜᮥᮃᮁᮌ ᮘᮨᮞᮁ"
          />
        </div>
      </div>
    </div>
  )
}

// Komponen Feature Card terpisah
function FeatureCard({ title, description, subText }: { title: string; description: string; subText: string }) {
  return (
    <div className="bg-white p-5 sm:p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow">
      <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">{title}</h3>
      <p className="text-sm sm:text-base text-gray-600 flex flex-col space-y-2">
        <span>{description}</span>
        <span className="text-amber-900 text-xs sm:text-sm break-words">{subText}</span>
      </p>
    </div>
  )
}