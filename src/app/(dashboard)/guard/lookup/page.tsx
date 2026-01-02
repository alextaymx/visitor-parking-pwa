'use client'

import { useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ManualLookup } from '@/components/scanner/ManualLookup'
import { useCheckIns } from '@/hooks/useCheckIns'
import { ParkingPassWithResident } from '@/types/database'
import { formatDateTime } from '@/lib/utils'
import {
  CheckCircle2,
  Car,
  User,
  Clock,
  Home,
  LogIn,
  LogOut,
  ArrowLeft,
} from 'lucide-react'

export default function LookupPage() {
  const { checkIn, checkOut, getActiveCheckIn } = useCheckIns()
  const [selectedPass, setSelectedPass] = useState<ParkingPassWithResident | null>(null)
  const [isCheckedIn, setIsCheckedIn] = useState(false)
  const [checkInId, setCheckInId] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  const handleSelectPass = async (pass: ParkingPassWithResident) => {
    setSelectedPass(pass)
    
    // Check if already checked in
    const { data: activeCheckIn } = await getActiveCheckIn(pass.id)
    setIsCheckedIn(!!activeCheckIn)
    setCheckInId(activeCheckIn?.id || null)
  }

  const handleCheckIn = async () => {
    if (!selectedPass) return

    setActionLoading(true)
    const { data, error } = await checkIn(selectedPass.id)

    if (error) {
      alert(error)
    } else {
      setIsCheckedIn(true)
      setCheckInId(data?.id)
    }
    setActionLoading(false)
  }

  const handleCheckOut = async () => {
    if (!checkInId) return

    setActionLoading(true)
    const { error } = await checkOut(checkInId)

    if (error) {
      alert(error)
    } else {
      setIsCheckedIn(false)
      setCheckInId(null)
    }
    setActionLoading(false)
  }

  const handleBack = () => {
    setSelectedPass(null)
    setIsCheckedIn(false)
    setCheckInId(null)
  }

  return (
    <DashboardLayout title="License Lookup" subtitle="Search by license plate number">
      <div className="max-w-2xl mx-auto">
        {!selectedPass ? (
          <ManualLookup onSelectPass={handleSelectPass} />
        ) : (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleBack}
                  className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
                >
                  <ArrowLeft className="w-5 h-5 text-gray-400" />
                </button>
                <CardTitle>Pass Details</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {/* Status */}
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-500/20 rounded-full mb-4">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                </div>
                <h2 className="text-lg font-bold text-white mb-1">Valid Pass</h2>
                <Badge variant={isCheckedIn ? 'success' : 'info'}>
                  {isCheckedIn ? 'Currently Parked' : 'Not Checked In'}
                </Badge>
              </div>

              {/* Pass Details */}
              <div className="bg-gray-800/50 rounded-xl p-4 mb-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <Car className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-xs text-gray-500">Vehicle</p>
                      <p className="font-medium text-white">{selectedPass.license_plate}</p>
                      {selectedPass.vehicle_description && (
                        <p className="text-xs text-gray-400">{selectedPass.vehicle_description}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-xs text-gray-500">Visitor</p>
                      <p className="font-medium text-white">{selectedPass.visitor_name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Home className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-xs text-gray-500">Registered By</p>
                      <p className="font-medium text-white">
                        {selectedPass.profiles?.full_name}
                      </p>
                      <p className="text-xs text-gray-400">
                        Unit {selectedPass.profiles?.unit_number || 'N/A'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-xs text-gray-500">Valid Until</p>
                      <p className="font-medium text-white">
                        {formatDateTime(selectedPass.valid_until)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <Button variant="outline" onClick={handleBack} className="flex-1">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Search
                </Button>

                {!isCheckedIn ? (
                  <Button onClick={handleCheckIn} loading={actionLoading} className="flex-1">
                    <LogIn className="w-4 h-4 mr-2" />
                    Check In
                  </Button>
                ) : (
                  <Button onClick={handleCheckOut} loading={actionLoading} className="flex-1">
                    <LogOut className="w-4 h-4 mr-2" />
                    Check Out
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
}
