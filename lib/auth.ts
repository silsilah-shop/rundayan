//File: lib/auth.ts
export const getAuthToken = () => {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('token')
}

export const setAuthToken = (token: string) => {
  if (typeof window === 'undefined') return
  localStorage.setItem('token', token)
  // Set cookie juga
  document.cookie = `token=${token}; path=/; max-age=86400`
}

export const removeAuthToken = () => {
  if (typeof window === 'undefined') return
  localStorage.removeItem('token')
  document.cookie = 'token=; path=/; max-age=0'
}

// Tambahkan fungsi logout yang lengkap
export const logoutUser = () => {
  if (typeof window === 'undefined') return
  
  // Hapus dari localStorage
  localStorage.removeItem('token')
  localStorage.removeItem('user') // Jika ada user data
  
  // Hapus dari cookie
  document.cookie = 'token=; path=/; max-age=0'
  document.cookie = 'family_token=; path=/; max-age=0'
  document.cookie = 'family_user=; path=/; max-age=0'
  
  // Redirect ke halaman utama
  window.location.href = '/'
}

// Cek status login
export const isAuthenticated = () => {
  if (typeof window === 'undefined') return false
  return !!localStorage.getItem('token')
}

// Ambil data user dari localStorage atau cookie
export const getUserData = () => {
  if (typeof window === 'undefined') return null
  
  try {
    const userData = localStorage.getItem('user')
    if (userData) {
      return JSON.parse(userData)
    }
    
    // Coba dari cookie
    const userCookie = document.cookie.split(';').find(c => c.trim().startsWith('family_user='))
    if (userCookie) {
      return JSON.parse(decodeURIComponent(userCookie.split('=')[1]))
    }
  } catch (e) {
    console.error('Error parsing user data:', e)
  }
  return null
}