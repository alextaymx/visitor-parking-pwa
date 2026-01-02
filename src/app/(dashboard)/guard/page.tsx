'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { useCheckIns } from '@/hooks/useCheckIns'
import { useAuth } from '@/hooks/useAuth'
import { formatDateTime } from '@/lib/utils'
import {
  ScanLine,
  Search,
  Car,
  LogIn,
  LogOut,
  Clock,
  Users,
  AlertTriangle,
} from 'lucide-react'

export default function GuardDashboard() {
  const { profile } = useAuth()
  const { checkIns, loading, checkOut } = useCheckIns()

  const handleCheckOut = async (checkInId: string) => {
    if (confirm('Confirm check-out for this vehicle?')) {
      await checkOut(checkInId)
    }
  }

  // Calculate duration
  const getDuration = (checkInTime: string) => {
    const now = new Date()
    const checkIn = new Date(checkInTime)
    const diffMs = now.getTime() - checkIn.getTime()
    const hours = Math.floor(diffMs / (1000 * 60 * 60))
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
    return `${hours}h ${minutes}m`
  }

  return (
    <DashboardLayout 
      title={`Guard Station`}
      subtitle={`Welcome, ${profile?.full_name || 'Guard'}`}
    >
      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <Link href="/guard/scan">
          <Card hover className="cursor-pointer h-full">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-14 h-14 bg-sky-500/20 rounded-xl flex items-center justify-center">
                <ScanLine className="w-7 h-7 text-sky-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white text-lg">Scan Pass</h3>
                <p className="text-sm text-gray-400">Scan QR code to verify</p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/guard/lookup">
          <Card hover className="cursor-pointer h-full">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-14 h-14 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                <Search className="w-7 h-7 text-emerald-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white text-lg">License Lookup</h3>
                <p className="text-sm text-gray-400">Search by plate number</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                <Car className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Currently Parked</p>
                <p className="text-2xl font-bold text-white">{checkIns.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-sky-500/20 rounded-xl flex items-center justify-center">
                <LogIn className="w-6 h-6 text-sky-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Check-ins Today</p>
                <p className="text-2xl font-bold text-white">-</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Avg. Duration</p>
                <p className="text-2xl font-bold text-white">-</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Currently Parked Vehicles */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Currently Parked Vehicles</CardTitle>
          <Badge variant="info">{checkIns.length} vehicles</Badge>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-24 bg-gray-800/50 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : checkIns.length > 0 ? (
            <div className="space-y-4">
              {checkIns.map((checkIn) => {
                const pass = checkIn.parking_passes
                const duration = getDuration(checkIn.checked_in_at)
                const isLongStay = new Date().getTime() - new Date(checkIn.checked_in_at).getTime() > 8 * 60 * 60 * 1000

                return (
                  <div
                    key={checkIn.id}
                    className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        isLongStay ? 'bg-amber-500/20' : 'bg-emerald-500/20'
                      }`}>
                        <Car className={`w-6 h-6 ${isLongStay ? 'text-amber-400' : 'text-emerald-400'}`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-white">{pass.license_plate}</p>
                          {isLongStay && (
                            <Badge variant="warning" size="sm">Long Stay</Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-400">{pass.visitor_name}</p>
                        <p className="text-xs text-gray-500">
                          {pass.profiles?.full_name} • Unit {pass.profiles?.unit_number || 'N/A'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm text-gray-400">Duration</p>
                        <p className="font-medium text-white">{duration}</p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCheckOut(checkIn.id)}
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Check Out
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Car className="w-8 h-8 text-gray-600" />
              </div>
              <p className="text-gray-400">No vehicles currently parked</p>
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}
