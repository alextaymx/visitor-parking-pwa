'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import { CheckIn, CheckInWithDetails } from '@/types/database'
import { useAuth } from './useAuth'
import { isOvernightParking } from '@/lib/utils'

export function useCheckIns() {
  const [checkIns, setCheckIns] = useState<CheckInWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()
  const supabase = createClient()

  const fetchCheckIns = useCallback(async () => {
    setLoading(true)
    setError(null)

    const { data, error } = await supabase
      .from('check_ins')
      .select(`
        *,
        parking_passes (
          *,
          profiles (*)
        )
      `)
      .is('checked_out_at', null)
      .order('checked_in_at', { ascending: false })

    if (error) {
      setError(error.message)
    } else {
      setCheckIns(data as unknown as CheckInWithDetails[] || [])
    }

    setLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchCheckIns()
  }, [fetchCheckIns])

  const checkIn = async (passId: string, notes?: string) => {
    if (!user) return { error: 'Not authenticated' }

    // Check if already checked in
    const { data: existing } = await supabase
      .from('check_ins')
      .select('id')
      .eq('pass_id', passId)
      .is('checked_out_at', null)
      .single()

    if (existing) {
      return { error: 'This pass is already checked in' }
    }

    const { data, error } = await supabase
      .from('check_ins')
      .insert({
        pass_id: passId,
        guard_id: user.id,
        notes,
      })
      .select(`
        *,
        parking_passes (
          *,
          profiles (*)
        )
      `)
      .single()

    if (error) {
      return { error: error.message }
    }

    setCheckIns(prev => [data as unknown as CheckInWithDetails, ...prev])
    return { data }
  }

  const checkOut = async (checkInId: string, notes?: string) => {
    if (!user) return { error: 'Not authenticated' }

    // Get check-in details
    const { data: checkInData, error: fetchError } = await supabase
      .from('check_ins')
      .select(`
        *,
        parking_passes (
          *,
          profiles (*)
        )
      `)
      .eq('id', checkInId)
      .single()

    if (fetchError) {
      return { error: fetchError.message }
    }

    const now = new Date()
    const checkInTime = new Date(checkInData.checked_in_at)

    // Update check-out time
    const { data, error } = await supabase
      .from('check_ins')
      .update({
        checked_out_at: now.toISOString(),
        notes: notes || checkInData.notes,
      })
      .eq('id', checkInId)
      .select()
      .single()

    if (error) {
      return { error: error.message }
    }

    // Check for overnight parking and create charge if applicable
    if (isOvernightParking(checkInTime, now)) {
      // Get overnight rate from settings
      const { data: setting } = await supabase
        .from('system_settings')
        .select('value')
        .eq('key', 'overnight_parking_rate')
        .single()

      const rate = setting?.value ? parseFloat(setting.value) : 10.00
      const pass = checkInData.parking_passes as any

      // Create parking charge
      await supabase
        .from('parking_charges')
        .insert({
          check_in_id: checkInId,
          resident_id: pass.resident_id,
          charge_type: 'Overnight Parking',
          amount: rate,
          status: 'pending',
        })
    }

    // Remove from active check-ins list
    setCheckIns(prev => prev.filter(c => c.id !== checkInId))
    
    return { data }
  }

  const getActiveCheckIn = async (passId: string) => {
    const { data, error } = await supabase
      .from('check_ins')
      .select(`
        *,
        parking_passes (
          *,
          profiles (*)
        )
      `)
      .eq('pass_id', passId)
      .is('checked_out_at', null)
      .single()

    if (error && error.code !== 'PGRST116') {
      return { error: error.message }
    }

    return { data: data as unknown as CheckInWithDetails | null }
  }

  return {
    checkIns,
    loading,
    error,
    fetchCheckIns,
    checkIn,
    checkOut,
    getActiveCheckIn,
  }
}
