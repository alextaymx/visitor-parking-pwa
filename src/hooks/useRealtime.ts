'use client'

import { useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { RealtimeChannel } from '@supabase/supabase-js'

type RealtimeCallback<T> = (payload: {
  eventType: 'INSERT' | 'UPDATE' | 'DELETE'
  new: T
  old: T
}) => void

export function useRealtime<T>(
  table: string,
  callback: RealtimeCallback<T>,
  filter?: { column: string; value: string }
) {
  const supabase = createClient()

  useEffect(() => {
    let channel: RealtimeChannel

    const setupSubscription = () => {
      const channelName = filter 
        ? `${table}-${filter.column}-${filter.value}`
        : `${table}-changes`

      channel = supabase
        .channel(channelName)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table,
            ...(filter && { filter: `${filter.column}=eq.${filter.value}` }),
          },
          (payload) => {
            callback({
              eventType: payload.eventType as 'INSERT' | 'UPDATE' | 'DELETE',
              new: payload.new as T,
              old: payload.old as T,
            })
          }
        )
        .subscribe()
    }

    setupSubscription()

    return () => {
      if (channel) {
        channel.unsubscribe()
      }
    }
  }, [table, callback, filter, supabase])
}

export function useRealtimeCheckIns(
  onCheckIn?: (data: any) => void,
  onCheckOut?: (data: any) => void
) {
  const supabase = createClient()

  useEffect(() => {
    const channel = supabase
      .channel('check-ins-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'check_ins',
        },
        (payload) => {
          onCheckIn?.(payload.new)
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'check_ins',
        },
        (payload) => {
          if (payload.new.checked_out_at && !payload.old.checked_out_at) {
            onCheckOut?.(payload.new)
          }
        }
      )
      .subscribe()

    return () => {
      channel.unsubscribe()
    }
  }, [supabase, onCheckIn, onCheckOut])
}

export function useRealtimePasses(
  residentId: string,
  onNew?: (data: any) => void,
  onUpdate?: (data: any) => void
) {
  const supabase = createClient()

  useEffect(() => {
    const channel = supabase
      .channel(`passes-${residentId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'parking_passes',
          filter: `resident_id=eq.${residentId}`,
        },
        (payload) => {
          onNew?.(payload.new)
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'parking_passes',
          filter: `resident_id=eq.${residentId}`,
        },
        (payload) => {
          onUpdate?.(payload.new)
        }
      )
      .subscribe()

    return () => {
      channel.unsubscribe()
    }
  }, [supabase, residentId, onNew, onUpdate])
}
