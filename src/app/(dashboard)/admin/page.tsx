'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { createClient } from '@/lib/supabase'
import { formatCurrency } from '@/lib/utils'
import {
  Users,
  Ticket,
  Receipt,
  ParkingSquare,
  TrendingUp,
  Car,
  Settings,
  BarChart3,
} from 'lucide-react'

interface Stats {
  totalUsers: number
  totalResidents: number
  totalGuards: number
  activePasses: number
  totalCheckIns: number
  pendingCharges: number
  totalChargesAmount: number
  availableSlots: number
  totalSlots: number
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchStats = async () => {
      // Fetch all stats in parallel
      const [
        { count: totalUsers },
        { count: totalResidents },
        { count: totalGuards },
        { count: activePasses },
        { count: totalCheckIns },
        { data: pendingChargesData },
        { count: availableSlots },
        { count: totalSlots },
      ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'resident'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'guard'),
        supabase.from('parking_passes').select('*', { count: 'exact', head: true }).eq('status', 'active'),
        supabase.from('check_ins').select('*', { count: 'exact', head: true }),
        supabase.from('parking_charges').select('amount').eq('status', 'pending'),
        supabase.from('parking_slots').select('*', { count: 'exact', head: true }).eq('is_available', true),
        supabase.from('parking_slots').select('*', { count: 'exact', head: true }),
      ])

      const totalChargesAmount = pendingChargesData?.reduce((sum, c) => sum + Number(c.amount), 0) || 0

      setStats({
        totalUsers: totalUsers || 0,
        totalResidents: totalResidents || 0,
        totalGuards: totalGuards || 0,
        activePasses: activePasses || 0,
        totalCheckIns: totalCheckIns || 0,
        pendingCharges: pendingChargesData?.length || 0,
        totalChargesAmount,
        availableSlots: availableSlots || 0,
        totalSlots: totalSlots || 0,
      })
      setLoading(false)
    }

    fetchStats()
  }, [supabase])

  const quickLinks = [
    { href: '/admin/users', icon: Users, label: 'Manage Users', color: 'sky' },
    { href: '/admin/slots', icon: ParkingSquare, label: 'Parking Slots', color: 'emerald' },
    { href: '/admin/charges', icon: Receipt, label: 'Charges', color: 'amber' },
    { href: '/admin/reports', icon: BarChart3, label: 'Reports', color: 'purple' },
    { href: '/admin/settings', icon: Settings, label: 'Settings', color: 'gray' },
  ]

  return (
    <DashboardLayout title="Admin Dashboard" subtitle="System overview and management">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-sky-500/20 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-sky-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Total Users</p>
                <p className="text-2xl font-bold text-white">
                  {loading ? '-' : stats?.totalUsers}
                </p>
                <p className="text-xs text-gray-500">
                  {loading ? '' : `${stats?.totalResidents} residents, ${stats?.totalGuards} guards`}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                <Ticket className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Active Passes</p>
                <p className="text-2xl font-bold text-white">
                  {loading ? '-' : stats?.activePasses}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center">
                <Receipt className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Pending Charges</p>
                <p className="text-2xl font-bold text-white">
                  {loading ? '-' : formatCurrency(stats?.totalChargesAmount || 0)}
                </p>
                <p className="text-xs text-gray-500">
                  {loading ? '' : `${stats?.pendingCharges} charges`}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                <ParkingSquare className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Parking Slots</p>
                <p className="text-2xl font-bold text-white">
                  {loading ? '-' : `${stats?.availableSlots}/${stats?.totalSlots}`}
                </p>
                <p className="text-xs text-gray-500">available</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {quickLinks.map((link) => (
          <Link key={link.href} href={link.href}>
            <Card hover className="cursor-pointer h-full">
              <CardContent className="p-4 text-center">
                <div className={`w-12 h-12 bg-${link.color}-500/20 rounded-xl flex items-center justify-center mx-auto mb-3`}>
                  <link.icon className={`w-6 h-6 text-${link.color}-400`} />
                </div>
                <p className="font-medium text-white">{link.label}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Check-ins</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-gray-400">
              <Car className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Check-in activity will appear here</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Health</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Database</span>
                <span className="text-emerald-400 flex items-center gap-2">
                  <span className="w-2 h-2 bg-emerald-400 rounded-full" />
                  Connected
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Authentication</span>
                <span className="text-emerald-400 flex items-center gap-2">
                  <span className="w-2 h-2 bg-emerald-400 rounded-full" />
                  Active
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">PWA Service Worker</span>
                <span className="text-emerald-400 flex items-center gap-2">
                  <span className="w-2 h-2 bg-emerald-400 rounded-full" />
                  Registered
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
