'use client'

import { useEffect, useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { createClient } from '@/lib/supabase'
import { ParkingCharge, ChargeStatus, Profile } from '@/types/database'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import {
  Receipt,
  Search,
  CheckCircle2,
  Download,
  Filter,
} from 'lucide-react'

interface ChargeWithResident extends ParkingCharge {
  profiles: Profile
}

export default function ChargesPage() {
  const [charges, setCharges] = useState<ChargeWithResident[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<ChargeStatus | 'all'>('all')
  const supabase = createClient()

  useEffect(() => {
    fetchCharges()
  }, [])

  const fetchCharges = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('parking_charges')
      .select(`
        *,
        profiles (*)
      `)
      .order('created_at', { ascending: false })

    setCharges(data as ChargeWithResident[] || [])
    setLoading(false)
  }

  const filteredCharges = charges.filter(charge => {
    const matchesSearch = 
      charge.profiles?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      charge.profiles?.unit_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      charge.charge_type.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || charge.status === statusFilter
    
    return matchesSearch && matchesStatus
  })

  const handleMarkPaid = async (chargeId: string) => {
    const { error } = await supabase
      .from('parking_charges')
      .update({ status: 'paid' })
      .eq('id', chargeId)

    if (!error) {
      setCharges(charges.map(c => 
        c.id === chargeId ? { ...c, status: 'paid' } : c
      ))
    }
  }

  const handleExportCSV = () => {
    const headers = ['Date', 'Resident', 'Unit', 'Type', 'Amount', 'Status']
    const rows = filteredCharges.map(c => [
      formatDateTime(c.created_at),
      c.profiles?.full_name || 'N/A',
      c.profiles?.unit_number || 'N/A',
      c.charge_type,
      c.amount.toString(),
      c.status,
    ])

    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `parking-charges-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  const pendingTotal = charges.filter(c => c.status === 'pending').reduce((sum, c) => sum + Number(c.amount), 0)
  const paidTotal = charges.filter(c => c.status === 'paid').reduce((sum, c) => sum + Number(c.amount), 0)

  return (
    <DashboardLayout title="Parking Charges" subtitle="Manage overnight parking charges">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center">
                <Receipt className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Pending</p>
                <p className="text-2xl font-bold text-white">{formatCurrency(pendingTotal)}</p>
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
                <p className="text-sm text-gray-400">Collected</p>
                <p className="text-2xl font-bold text-white">{formatCurrency(paidTotal)}</p>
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

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <Input
            placeholder="Search by resident, unit, or type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <div className="flex bg-gray-800 rounded-lg p-1">
            {(['all', 'pending', 'paid'] as (ChargeStatus | 'all')[]).map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors capitalize ${
                  statusFilter === status
                    ? 'bg-sky-500 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
          <Button variant="outline" onClick={handleExportCSV}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Charges List */}
      <Card>
        <CardHeader>
          <CardTitle>All Charges ({filteredCharges.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-20 bg-gray-800/50 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : filteredCharges.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-gray-400 text-sm border-b border-gray-800">
                    <th className="pb-3 font-medium">Date</th>
                    <th className="pb-3 font-medium">Resident</th>
                    <th className="pb-3 font-medium">Type</th>
                    <th className="pb-3 font-medium">Amount</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {filteredCharges.map((charge) => (
                    <tr key={charge.id} className="hover:bg-gray-800/30">
                      <td className="py-4 text-gray-300">
                        {formatDateTime(charge.created_at)}
                      </td>
                      <td className="py-4">
                        <div>
                          <p className="font-medium text-white">{charge.profiles?.full_name}</p>
                          <p className="text-sm text-gray-400">Unit {charge.profiles?.unit_number || 'N/A'}</p>
                        </div>
                      </td>
                      <td className="py-4 text-gray-300">{charge.charge_type}</td>
                      <td className="py-4 font-semibold text-white">
                        {formatCurrency(Number(charge.amount))}
                      </td>
                      <td className="py-4">
                        <Badge variant={charge.status === 'pending' ? 'warning' : 'success'}>
                          {charge.status}
                        </Badge>
                      </td>
                      <td className="py-4 text-right">
                        {charge.status === 'pending' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleMarkPaid(charge.id)}
                          >
                            <CheckCircle2 className="w-4 h-4 mr-2" />
                            Mark Paid
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <Receipt className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">No charges found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}
