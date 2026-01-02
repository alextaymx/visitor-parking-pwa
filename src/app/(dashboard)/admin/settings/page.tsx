'use client'

import { useEffect, useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { createClient } from '@/lib/supabase'
import { SystemSetting } from '@/types/database'
import { formatCurrency } from '@/lib/utils'
import {
  Settings,
  DollarSign,
  Clock,
  Save,
  CheckCircle2,
} from 'lucide-react'

export default function SettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('system_settings')
      .select('*')

    if (data) {
      const settingsMap: Record<string, string> = {}
      data.forEach(s => {
        settingsMap[s.key] = s.value
      })
      setSettings(settingsMap)
    }
    setLoading(false)
  }

  const handleSave = async () => {
    setSaving(true)
    setSaved(false)

    // Update each setting
    for (const [key, value] of Object.entries(settings)) {
      await supabase
        .from('system_settings')
        .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: 'key' })
    }

    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const updateSetting = (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  return (
    <DashboardLayout title="System Settings" subtitle="Configure system-wide settings">
      <div className="max-w-2xl space-y-6">
        {/* Overnight Parking Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-amber-400" />
              Overnight Parking Charges
            </CardTitle>
            <CardDescription>
              Configure overnight parking rates and time thresholds
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-16 bg-gray-800/50 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">
                    Overnight Parking Rate (RM)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">RM</span>
                    <Input
                      type="number"
                      step="0.50"
                      min="0"
                      value={settings.overnight_parking_rate || '10.00'}
                      onChange={(e) => updateSetting('overnight_parking_rate', e.target.value)}
                      className="pl-12"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Current rate: {formatCurrency(parseFloat(settings.overnight_parking_rate || '10'))}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">
                      Overnight Start Hour
                    </label>
                    <Input
                      type="number"
                      min="0"
                      max="23"
                      value={settings.overnight_start_hour || '0'}
                      onChange={(e) => updateSetting('overnight_start_hour', e.target.value)}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {settings.overnight_start_hour || '0'}:00 ({parseInt(settings.overnight_start_hour || '0') === 0 ? '12 AM' : `${settings.overnight_start_hour} AM`})
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">
                      Overnight End Hour
                    </label>
                    <Input
                      type="number"
                      min="0"
                      max="23"
                      value={settings.overnight_end_hour || '6'}
                      onChange={(e) => updateSetting('overnight_end_hour', e.target.value)}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {settings.overnight_end_hour || '6'}:00 ({settings.overnight_end_hour || '6'} AM)
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                  <p className="text-sm text-amber-400">
                    <strong>Overnight hours:</strong> {settings.overnight_start_hour || '0'}:00 - {settings.overnight_end_hour || '6'}:00
                    <br />
                    Visitors parked during these hours will be charged {formatCurrency(parseFloat(settings.overnight_parking_rate || '10'))}
                  </p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Pass Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-sky-400" />
              Pass Settings
            </CardTitle>
            <CardDescription>
              Configure parking pass defaults and limits
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <div className="h-16 bg-gray-800/50 rounded-lg animate-pulse" />
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Maximum Pass Duration (days)
                </label>
                <Input
                  type="number"
                  min="1"
                  max="30"
                  value={settings.max_pass_duration_days || '7'}
                  onChange={(e) => updateSetting('max_pass_duration_days', e.target.value)}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Residents can create passes valid for up to {settings.max_pass_duration_days || '7'} days
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex items-center gap-4">
          <Button onClick={handleSave} loading={saving} size="lg">
            <Save className="w-5 h-5 mr-2" />
            Save Settings
          </Button>
          {saved && (
            <span className="flex items-center gap-2 text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
              Settings saved successfully
            </span>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}
