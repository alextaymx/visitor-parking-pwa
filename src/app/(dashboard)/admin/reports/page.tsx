'use client'

import { useEffect, useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { createClient } from '@/lib/supabase'
import { formatCurrency } from '@/lib/utils'
import {
  BarChart3,
  TrendingUp,
  Users,
  Ticket,
  Receipt,
  Download,
  Calendar,
} from 'lucide-react'

interface ReportData {
  totalPasses: number
  totalCheckIns: number
  totalCharges: number
  totalRevenue: number
  passesThisMonth: number
  checkInsThisMonth: number
  revenueThisMonth: number
}

export default function ReportsPage() {
  const [data, setData] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    fetchReportData()
  }, [])

  const fetchReportData = async () => {
    setLoading(true)

    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

    const [
      { count: totalPasses },
      { count: totalCheckIns },
      { data: allCharges },
      { count: passesThisMonth },
      { count: checkInsThisMonth },
      { data: monthCharges },
    ] = await Promise.all([
      supabase.from('parking_passes').select('*', { count: 'exact', head: true }),
      supabase.from('check_ins').select('*', { count: 'exact', head: true }),
      supabase.from('parking_charges').select('amount, status'),
      supabase.from('parking_passes').select('*', { count: 'exact', head: true }).gte('created_at', startOfMonth),
      supabase.from('check_ins').select('*', { count: 'exact', head: true }).gte('checked_in_at', startOfMonth),
      supabase.from('parking_charges').select('amount').gte('created_at', startOfMonth),
    ])

    const totalRevenue = allCharges?.filter(c => c.status === 'paid').reduce((sum, c) => sum + Number(c.amount), 0) || 0
    const revenueThisMonth = monthCharges?.reduce((sum, c) => sum + Number(c.amount), 0) || 0

    setData({
      totalPasses: totalPasses || 0,
      totalCheckIns: totalCheckIns || 0,
      totalCharges: allCharges?.length || 0,
      totalRevenue,
      passesThisMonth: passesThisMonth || 0,
      checkInsThisMonth: checkInsThisMonth || 0,
      revenueThisMonth,
    })
    setLoading(false)
  }

  const handleExportReport = async () => {
    const { data: passes } = await supabase
      .from('parking_passes')
      .select(`
        *,
        profiles (full_name, unit_number)
      `)
      .order('created_at', { ascending: false })

    if (!passes) return

    const headers = ['Date', 'Visitor', 'License Plate', 'Resident', 'Unit', 'Status', 'Valid From', 'Valid Until']
    const rows = passes.map(p => [
      new Date(p.created_at).toLocaleDateString(),
      p.visitor_name,
      p.license_plate,
      (p.profiles as any)?.full_name || 'N/A',
      (p.profiles as any)?.unit_number || 'N/A',
      p.status,
      new Date(p.valid_from).toLocaleString(),
      new Date(p.valid_until).toLocaleString(),
    ])

    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `parking-report-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  return (
    <DashboardLayout title="Reports" subtitle="Analytics and system reports">
      {/* Period Stats */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5 text-gray-400" />
          <h2 className="text-lg font-semibold text-white">This Month</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-sky-500/20 rounded-xl flex items-center justify-center">
                  <Ticket className="w-6 h-6 text-sky-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Passes Created</p>
                  <p className="text-2xl font-bold text-white">
                    {loading ? '-' : data?.passesThisMonth}
                  </p>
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
                  <p className="text-sm text-gray-400">Check-ins</p>
                  <p className="text-2xl font-bold text-white">
                    {loading ? '-' : data?.checkInsThisMonth}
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
                  <p className="text-sm text-gray-400">Charges</p>
                  <p className="text-2xl font-bold text-white">
                    {loading ? '-' : formatCurrency(data?.revenueThisMonth || 0)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* All Time Stats */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-white mb-4">All Time</h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-gray-400 mb-1">Total Passes</p>
              <p className="text-2xl font-bold text-white">
                {loading ? '-' : data?.totalPasses}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-gray-400 mb-1">Total Check-ins</p>
              <p className="text-2xl font-bold text-white">
                {loading ? '-' : data?.totalCheckIns}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-gray-400 mb-1">Total Charges</p>
              <p className="text-2xl font-bold text-white">
                {loading ? '-' : data?.totalCharges}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-gray-400 mb-1">Revenue Collected</p>
              <p className="text-2xl font-bold text-white">
                {loading ? '-' : formatCurrency(data?.totalRevenue || 0)}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Export Section */}
      <Card>
        <CardHeader>
          <CardTitle>Export Data</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Button onClick={handleExportReport}>
              <Download className="w-4 h-4 mr-2" />
              Export Passes Report
            </Button>
            <Button variant="outline" onClick={() => window.location.href = '/admin/charges'}>
              <Download className="w-4 h-4 mr-2" />
              Export Charges (via Charges page)
            </Button>
          </div>
          <p className="text-sm text-gray-500 mt-4">
            Reports are exported in CSV format and can be opened in Excel or Google Sheets.
          </p>
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}
