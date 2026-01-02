import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date) {
  return new Date(date).toLocaleDateString('en-MY', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatDateTime(date: string | Date) {
  return new Date(date).toLocaleString('en-MY', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-MY', {
    style: 'currency',
    currency: 'MYR',
  }).format(amount)
}

export function generatePassCode(): string {
  return `VP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
}

export function isOvernightParking(checkInTime: Date, checkOutTime: Date): boolean {
  // Overnight is defined as parking between 12:00 AM - 6:00 AM
  const overnightStart = 0 // 12:00 AM
  const overnightEnd = 6 // 6:00 AM

  const start = new Date(checkInTime)
  const end = new Date(checkOutTime)

  // Check each hour between check-in and check-out
  const current = new Date(start)
  while (current <= end) {
    const hour = current.getHours()
    if (hour >= overnightStart && hour < overnightEnd) {
      return true
    }
    current.setHours(current.getHours() + 1)
  }

  return false
}

export function calculateOvernightHours(checkInTime: Date, checkOutTime: Date): number {
  const overnightStart = 0 // 12:00 AM
  const overnightEnd = 6 // 6:00 AM

  let overnightHours = 0
  const current = new Date(checkInTime)
  const end = new Date(checkOutTime)

  while (current < end) {
    const hour = current.getHours()
    if (hour >= overnightStart && hour < overnightEnd) {
      overnightHours++
    }
    current.setHours(current.getHours() + 1)
  }

  return overnightHours
}
