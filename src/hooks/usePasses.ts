'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import { ParkingPass, ParkingPassWithResident } from '@/types/database'
import { useAuth } from './useAuth'

export function usePasses() {
  const [passes, setPasses] = useState<ParkingPass[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()
  const supabase = createClient()

  const fetchPasses = useCallback(async () => {
    if (!user) return

    setLoading(true)
    setError(null)

    const { data, error } = await supabase
      .from('parking_passes')
      .select('*')
      .eq('resident_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      setError(error.message)
    } else {
      setPasses(data || [])
    }

    setLoading(false)
  }, [user, supabase])

  useEffect(() => {
    fetchPasses()
  }, [fetchPasses])

  const createPass = async (passData: Omit<ParkingPass, 'id' | 'resident_id' | 'created_at'>) => {
    if (!user) return { error: 'Not authenticated' }

    const { data, error } = await supabase
      .from('parking_passes')
      .insert({
        ...passData,
        resident_id: user.id,
      })
      .select()
      .single()

    if (error) {
      return { error: error.message }
    }

    setPasses(prev => [data, ...prev])
    return { data }
  }

  const updatePass = async (id: string, updates: Partial<ParkingPass>) => {
    const { data, error } = await supabase
      .from('parking_passes')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return { error: error.message }
    }

    setPasses(prev => prev.map(p => p.id === id ? data : p))
    return { data }
  }

  const cancelPass = async (id: string) => {
    return updatePass(id, { status: 'cancelled' })
  }

  const deletePass = async (id: string) => {
    const { error } = await supabase
      .from('parking_passes')
      .delete()
      .eq('id', id)

    if (error) {
      return { error: error.message }
    }

    setPasses(prev => prev.filter(p => p.id !== id))
    return { success: true }
  }

  return {
    passes,
    loading,
    error,
    fetchPasses,
    createPass,
    updatePass,
    cancelPass,
    deletePass,
  }
}

export function useAllPasses() {
  const [passes, setPasses] = useState<ParkingPassWithResident[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  const fetchPasses = useCallback(async () => {
    setLoading(true)
    setError(null)

    const { data, error } = await supabase
      .from('parking_passes')
      .select(`
        *,
        profiles (*)
      `)
      .order('created_at', { ascending: false })

    if (error) {
      setError(error.message)
    } else {
      setPasses(data as ParkingPassWithResident[] || [])
    }

    setLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchPasses()
  }, [fetchPasses])

  const findByLicensePlate = async (licensePlate: string) => {
    const { data, error } = await supabase
      .from('parking_passes')
      .select(`
        *,
        profiles (*)
      `)
      .ilike('license_plate', `%${licensePlate}%`)
      .eq('status', 'active')

    if (error) {
      return { error: error.message }
    }

    return { data: data as ParkingPassWithResident[] }
  }

  const findByQRCode = async (qrCode: string) => {
    const { data, error } = await supabase
      .from('parking_passes')
      .select(`
        *,
        profiles (*)
      `)
      .eq('qr_code', qrCode)
      .single()

    if (error) {
      return { error: error.message }
    }

    return { data: data as ParkingPassWithResident }
  }

  return {
    passes,
    loading,
    error,
    fetchPasses,
    findByLicensePlate,
    findByQRCode,
  }
}
