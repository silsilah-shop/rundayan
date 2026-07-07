//File: hooks/useAuth.ts
'use client'

import { useState, useEffect } from 'react'
import { getAuthToken, getUserData, logoutUser, isAuthenticated } from '@/lib/auth'

export function useAuth() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkAuth = () => {
      const authenticated = isAuthenticated()
      setIsLoggedIn(authenticated)
      
      if (authenticated) {
        const userData = getUserData()
        setUser(userData)
      }
      setLoading(false)
    }
    
    checkAuth()
  }, [])

  const logout = () => {
    logoutUser()
  }

  return { isLoggedIn, user, loading, logout }
}