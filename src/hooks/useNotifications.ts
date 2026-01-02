'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import { useAuth } from './useAuth'

export function useNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>('default')
  const [subscription, setSubscription] = useState<PushSubscription | null>(null)
  const { user } = useAuth()
  const supabase = createClient()

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermission(Notification.permission)
    }
  }, [])

  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) {
      console.log('This browser does not support notifications')
      return false
    }

    const result = await Notification.requestPermission()
    setPermission(result)
    return result === 'granted'
  }, [])

  const subscribeToPush = useCallback(async () => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      console.log('Push notifications not supported')
      return null
    }

    try {
      const registration = await navigator.serviceWorker.ready
      
      // This would need a VAPID key from the server
      // For now, we'll use local notifications
      const sub = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        // applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
      })

      setSubscription(sub)
      return sub
    } catch (error) {
      console.error('Failed to subscribe to push:', error)
      return null
    }
  }, [])

  const showNotification = useCallback((title: string, options?: NotificationOptions) => {
    if (permission !== 'granted') {
      console.log('Notification permission not granted')
      return
    }

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(registration => {
        registration.showNotification(title, {
          icon: '/icons/icon-192x192.svg',
          badge: '/icons/icon-72x72.svg',
          vibrate: [200, 100, 200],
          ...options,
        })
      })
    } else {
      new Notification(title, options)
    }
  }, [permission])

  // Subscribe to real-time updates
  const subscribeToUpdates = useCallback(() => {
    if (!user) return null

    // Subscribe to new check-ins for residents
    const checkInSubscription = supabase
      .channel('check_ins')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'check_ins',
        },
        (payload) => {
          showNotification('Visitor Check-in', {
            body: 'A visitor has checked in',
            tag: 'check-in',
          })
        }
      )
      .subscribe()

    return () => {
      checkInSubscription.unsubscribe()
    }
  }, [user, supabase, showNotification])

  return {
    permission,
    subscription,
    requestPermission,
    subscribeToPush,
    showNotification,
    subscribeToUpdates,
  }
}
