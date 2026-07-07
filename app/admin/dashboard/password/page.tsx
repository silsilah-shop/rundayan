//File: app/admin/dashboard/password/page.tsx
'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function AdminControlPasswordPage() {
  const [currentAdmin, setCurrentAdmin] = useState<string>('')

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser)
        setCurrentAdmin(parsed.username)
      } catch {
        setCurrentAdmin('')
      }
    }
  }, [])

  const [targetRole, setTargetRole] = useState<'family' | 'admin'>('family')
  const [targetUsername, setTargetUsername] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [adminPassword, setAdminPassword] = useState('')

  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<{ type: 'success' | 'error' | null; msg: string }>({ type: null, msg: '' })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!currentAdmin) {
      setStatus({ type: 'error', msg: 'Sesi admin tidak ditemukan, silakan login ulang.' })
      return
    }

    setLoading(true)
    setStatus({ type: null, msg: '' })

    try {
      const res = await fetch('/api/admin/manage-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminUsername: currentAdmin,
          adminPassword,
          targetUsername,
          newPassword,
          targetRole
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal memperbarui password')

      setStatus({ type: 'success', msg: `✅ ${data.message}` })
      setTargetUsername('')
      setNewPassword('')
      setAdminPassword('')
    } catch (err: any) {
      setStatus({ type: 'error', msg: err.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 max-w-xl mx-auto">
      <div className="mb-4">
        <Link
          href="/admin/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-indigo-600 transition-colors"
        >
          ⬅️ Kembali ke Panel Admin
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6">
        <div className="border-b border-gray-100 pb-4 mb-6">
          <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            🛡️ Panel Kontrol Password
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Hak akses khusus Admin untuk mereset/mengganti password akun keluarga atau sesama admin.
          </p>
        </div>

        {status.type && (
          <div className={`p-4 rounded-lg text-sm mb-6 border ${
            status.type === 'success' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'
          }`}>
            {status.type === 'error' && '⚠️ '} {status.msg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-gray-600 uppercase mb-2">Tipe Akun Target</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTargetRole('family')}
                className={`py-2 px-4 rounded-lg border text-sm font-medium transition-all ${
                  targetRole === 'family' ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                }`}
              >
                👨‍👩‍👧‍👦 Akun Famili
              </button>
              <button
                type="button"
                onClick={() => setTargetRole('admin')}
                className={`py-2 px-4 rounded-lg border text-sm font-medium transition-all ${
                  targetRole === 'admin' ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                }`}
              >
                💼 Akun Admin
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Username Target yang Ingin Diganti</label>
            <input
              type="text"
              required
              value={targetUsername}
              onChange={(e) => setTargetUsername(e.target.value)}
              className="w-full px-4 py-2.5 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder={`Masukkan username ${targetRole === 'family' ? 'famili' : 'admin'} target`}
            />
          </div>

          <div className="relative">
            <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Password Baru</label>
            <input
              type={showPass ? 'text' : 'password'}
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-2.5 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500 pr-10"
              placeholder="Ketik password baru (min. 6 karakter)"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
            >
              {showPass ? '🙈' : '👁️'}
            </button>
          </div>

          <div className="border-t border-dashed border-gray-200 my-6 pt-4"></div>

          <div className="bg-amber-50/50 border border-amber-100 p-4 rounded-xl">
            <label className="block text-xs font-bold text-amber-800 uppercase mb-1.5">
              🔑 Konfirmasi Password Anda ({currentAdmin || '...'})
            </label>
            <p className="text-[11px] text-amber-600 mb-2">
              Wajib diisi untuk memastikan Anda adalah pemilik sah panel ini (mencegah pembajakan HP).
            </p>
            <input
              type="password"
              required
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              className="w-full px-4 py-2.5 border border-amber-200 bg-white rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-500"
              placeholder="Masukkan password ADMIN Anda saat ini"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-lg font-semibold text-sm hover:from-indigo-700 hover:to-blue-700 transition-all shadow-md disabled:opacity-50"
          >
            {loading ? '🔄 Memproses Enkripsi & Database...' : '🔒 Sahkan & Update Password'}
          </button>
        </form>
      </div>
    </div>
  )
}