'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { Car, Loader2 } from 'lucide-react'

export default function HomePage() {
  const router = useRouter()
  const { profile, loading } = useAuth()

  useEffect(() => {
    if (!loading && profile) {
      // Redirect based on role
      switch (profile.role) {
        case 'admin':
          router.push('/admin')
          break
        case 'guard':
          router.push('/guard')
          break
        default:
          router.push('/resident')
      }
    } else if (!loading && !profile) {
      router.push('/login')
    }
  }, [profile, loading, router])

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-sky-900/20 via-gray-950 to-gray-950" />
      
      <div className="relative text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-sky-500 rounded-2xl mb-6 shadow-lg shadow-sky-500/25 animate-pulse">
          <Car className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">VisitorPark</h1>
        <p className="text-gray-400 mb-8">Visitor Parking Management</p>
        <Loader2 className="w-6 h-6 text-sky-500 animate-spin mx-auto" />
      </div>
    </div>
  )
}
