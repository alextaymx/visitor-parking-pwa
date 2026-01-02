'use client'

import { useEffect, useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { createClient } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { formatDateTime } from '@/lib/utils'
import { History, Car, LogIn, LogOut } from 'lucide-react'

interface HistoryEntry {
  id: string
  pass: {
    visitor_name: string
    license_plate: string
  }
  checked_in_at: string
  checked_out_at: string | null
}

export default function HistoryPage() {
  const { user } = useAuth()
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchHistory = async () => {
      if (!user) return

      const { data } = await supabase
        .from('check_ins')
        .select(`
          id,
          checked_in_at,
          checked_out_at,
          parking_passes!inner (
            visitor_name,
            license_plate,
            resident_id
          )
        `)
        .eq('parking_passes.resident_id', user.id)
        .order('checked_in_at', { ascending: false })

      if (data) {
        setHistory(data.map(item => ({
          id: item.id,
          pass: {
            visitor_name: (item.parking_passes as any).visitor_name,
            license_plate: (item.parking_passes as any).license_plate,
          },
          checked_in_at: item.checked_in_at,
          checked_out_at: item.checked_out_at,
        })))
      }
      setLoading(false)
    }

    fetchHistory()
  }, [user, supabase])

  return (
    <DashboardLayout title="Parking History" subtitle="View your visitors' check-in history">
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-20 bg-gray-800/50 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : history.length > 0 ? (
            <div className="space-y-4">
              {history.map(entry => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-sky-500/20 rounded-lg flex items-center justify-center">
                      <Car className="w-6 h-6 text-sky-400" />
                    </div>
                    <div>
                      <p className="font-medium text-white">{entry.pass.visitor_name}</p>
                      <p className="text-sm text-gray-400">{entry.pass.license_plate}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2 text-sm text-gray-400 mb-1">
                      <LogIn className="w-4 h-4 text-emerald-400" />
                      {formatDateTime(entry.checked_in_at)}
                    </div>
                    {entry.checked_out_at ? (
                      <div className="flex items-center gap-2 text-sm text-gray-400">
                        <LogOut className="w-4 h-4 text-amber-400" />
                        {formatDateTime(entry.checked_out_at)}
                      </div>
                    ) : (
                      <Badge variant="success" size="sm">Currently Parked</Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <History className="w-8 h-8 text-gray-600" />
              </div>
              <p className="text-gray-400">No check-in history yet</p>
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}
