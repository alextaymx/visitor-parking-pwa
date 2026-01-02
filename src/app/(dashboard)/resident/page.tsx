'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { PassCard } from '@/components/passes/PassCard'
import { usePasses } from '@/hooks/usePasses'
import { useAuth } from '@/hooks/useAuth'
import { createClient } from '@/lib/supabase'
import { ParkingCharge } from '@/types/database'
import { formatCurrency } from '@/lib/utils'
import {
  Plus,
  Ticket,
  Receipt,
  Clock,
  TrendingUp,
  AlertCircle,
} from 'lucide-react'

export default function ResidentDashboard() {
  const { profile } = useAuth()
  const { passes, loading: passesLoading, cancelPass } = usePasses()
  const [charges, setCharges] = useState<ParkingCharge[]>([])
  const [chargesLoading, setChargesLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchCharges = async () => {
      const { data } = await supabase
        .from('parking_charges')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: false })
        .limit(5)

      setCharges(data || [])
      setChargesLoading(false)
    }

    fetchCharges()
  }, [supabase])

  const activePasses = passes.filter(p => p.status === 'active' && new Date(p.valid_until) > new Date())
  const expiringSoon = activePasses.filter(p => {
    const validUntil = new Date(p.valid_until)
    const dayFromNow = new Date(Date.now() + 24 * 60 * 60 * 1000)
    return validUntil < dayFromNow
  })
  const pendingCharges = charges.filter(c => c.status === 'pending')
  const totalPendingAmount = pendingCharges.reduce((sum, c) => sum + Number(c.amount), 0)

  const handleCancelPass = async (id: string) => {
    if (confirm('Are you sure you want to cancel this pass?')) {
      await cancelPass(id)
    }
  }

  return (
    <DashboardLayout 
      title={`Welcome, ${profile?.full_name?.split(' ')[0] || 'Resident'}`}
      subtitle={profile?.unit_number ? `Unit ${profile.unit_number}` : 'Resident Portal'}
    >
      {/* Quick Actions */}
      <div className="mb-8">
        <Link href="/resident/passes/new">
          <Button size="lg" className="shadow-lg shadow-sky-500/25">
            <Plus className="w-5 h-5 mr-2" />
            Create New Visitor Pass
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-sky-500/20 rounded-xl flex items-center justify-center">
                <Ticket className="w-6 h-6 text-sky-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Active Passes</p>
                <p className="text-2xl font-bold text-white">{activePasses.length}</p>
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
                <p className="text-sm text-gray-400">Expiring Soon</p>
                <p className="text-2xl font-bold text-white">{expiringSoon.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Total This Month</p>
                <p className="text-2xl font-bold text-white">{passes.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center">
                <Receipt className="w-6 h-6 text-red-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Pending Charges</p>
                <p className="text-2xl font-bold text-white">{formatCurrency(totalPendingAmount)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Passes */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Active Passes</CardTitle>
            <Link href="/resident/passes">
              <Button variant="ghost" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {passesLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-20 bg-gray-800/50 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : activePasses.length > 0 ? (
              <div className="space-y-4">
                {activePasses.slice(0, 3).map(pass => (
                  <PassCard
                    key={pass.id}
                    pass={pass}
                    compact
                    showQR
                    onCancel={handleCancelPass}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Ticket className="w-8 h-8 text-gray-600" />
                </div>
                <p className="text-gray-400 mb-4">No active passes</p>
                <Link href="/resident/passes/new">
                  <Button size="sm">Create a Pass</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pending Charges */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Pending Charges</CardTitle>
            <Link href="/resident/charges">
              <Button variant="ghost" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {chargesLoading ? (
              <div className="space-y-4">
                {[1, 2].map(i => (
                  <div key={i} className="h-16 bg-gray-800/50 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : pendingCharges.length > 0 ? (
              <div className="space-y-3">
                {pendingCharges.slice(0, 5).map(charge => (
                  <div
                    key={charge.id}
                    className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-amber-500/20 rounded-lg flex items-center justify-center">
                        <Receipt className="w-5 h-5 text-amber-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{charge.charge_type}</p>
                        <p className="text-xs text-gray-400">
                          {new Date(charge.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-white">{formatCurrency(Number(charge.amount))}</p>
                      <Badge variant="warning" size="sm">Pending</Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Receipt className="w-8 h-8 text-gray-600" />
                </div>
                <p className="text-gray-400">No pending charges</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Alerts */}
      {expiringSoon.length > 0 && (
        <div className="mt-6 p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-amber-400">Passes Expiring Soon</p>
            <p className="text-sm text-gray-400 mt-1">
              You have {expiringSoon.length} pass{expiringSoon.length > 1 ? 'es' : ''} expiring within 24 hours.
            </p>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
