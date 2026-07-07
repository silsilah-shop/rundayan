// File: components/Public/FamilyHero.tsx
'use client'

interface FamilyHeroProps {
  stats: {
    totalMembers: number
    totalGenerations: number
    totalMale: number
    totalFemale: number
    totalLiving: number
    totalDeceased: number
  }
}

export default function FamilyHero({ stats }: FamilyHeroProps) {
  return (
    <section className="relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          {/* Icon Besar */}
          <div className="mb-6 inline-block">
            <div className="text-8xl mb-2">🌳</div>
          </div>

          {/* Judul */}
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4">
            Silsilah Keluarga Besar
          </h1>
          <p className="text-xl text-gray-600 mb-2">
            Menelusuri Jejak Leluhur, Merajut Kisah Keluarga
          </p>
          <p className="text-gray-500 italic mb-12">
            "Karena keluarga adalah tempat di mana kehidupan dimulai dan cinta tidak pernah berakhir"
          </p>

          {/* Statistik */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <StatCard
              icon="👥"
              label="Total Anggota"
              value={stats.totalMembers}
              color="from-blue-500 to-indigo-600"
            />
            <StatCard
              icon="🌱"
              label="Generasi"
              value={stats.totalGenerations}
              color="from-green-500 to-emerald-600"
            />
            <StatCard
              icon="❤️"
              label="Masih Hidup"
              value={stats.totalLiving}
              color="from-pink-500 to-rose-600"
            />
            <StatCard
              icon="🌸"
              label="Telah Berpulang"
              value={stats.totalDeceased}
              color="from-gray-500 to-slate-600"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

function StatCard({ icon, label, value, color }: {
  icon: string
  label: string
  value: number
  color: string
}) {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow">
      <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-2xl mb-3 mx-auto`}>
        {icon}
      </div>
      <div className="text-3xl font-bold text-gray-900 mb-1">{value}</div>
      <div className="text-sm text-gray-500">{label}</div>
    </div>
  )
}