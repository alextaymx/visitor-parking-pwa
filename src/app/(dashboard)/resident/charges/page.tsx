'use client'

import { useEffect, useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { createClient } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { ParkingCharge } from '@/types/database'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import { Receipt, Clock, CheckCircle2 } from 'lucide-react'

export default function ChargesPage() {
  const { user } = useAuth()
  const [charges, setCharges] = useState<ParkingCharge[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchCharges = async () => {
      if (!user) return

      const { data } = await supabase
        .from('parking_charges')
        .select('*')
        .eq('resident_id', user.id)
        .order('created_at', { ascending: false })

      setCharges(data || [])
      setLoading(false)
    }

    fetchCharges()
  }, [user, supabase])

  const pendingCharges = charges.filter(c => c.status === 'pending')
  const paidCharges = charges.filter(c => c.status === 'paid')
  const totalPending = pendingCharges.reduce((sum, c) => sum + Number(c.amount), 0)
  const totalPaid = paidCharges.reduce((sum, c) => sum + Number(c.amount), 0)

  return (
    <DashboardLayout title="My Charges" subtitle="View your parking charges">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Pending</p>
                <p className="text-2xl font-bold text-white">{formatCurrency(totalPending)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Paid</p>
                <p className="text-2xl font-bold text-white">{formatCurrency(totalPaid)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-sky-500/20 rounded-xl flex items-center justify-center">
                <Receipt className="w-6 h-6 text-sky-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Total Charges</p>
                <p className="text-2xl font-bold text-white">{charges.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charges List */}
      <Card>
        <CardHeader>
          <CardTitle>Charge History</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-16 bg-gray-800/50 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : charges.length > 0 ? (
            <div className="space-y-3">
              {charges.map(charge => (
                <div
                  key={charge.id}
                  className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      charge.status === 'pending' ? 'bg-amber-500/20' : 'bg-emerald-500/20'
                    }`}>
                      <Receipt className={`w-5 h-5 ${
                        charge.status === 'pending' ? 'text-amber-400' : 'text-emerald-400'
                      }`} />
                    </div>
                    <div>
                      <p className="font-medium text-white">{charge.charge_type}</p>
                      <p className="text-sm text-gray-400">{formatDateTime(charge.created_at)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-white">{formatCurrency(Number(charge.amount))}</p>
                    <Badge 
                      variant={charge.status === 'pending' ? 'warning' : 'success'} 
                      size="sm"
                    >
                      {charge.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Receipt className="w-8 h-8 text-gray-600" />
              </div>
              <p className="text-gray-400">No charges yet</p>
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}
