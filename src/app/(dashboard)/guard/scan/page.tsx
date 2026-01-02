'use client'

import { useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { QRScanner } from '@/components/scanner/QRScanner'
import { useAllPasses } from '@/hooks/usePasses'
import { useCheckIns } from '@/hooks/useCheckIns'
import { ParkingPassWithResident } from '@/types/database'
import { formatDateTime } from '@/lib/utils'
import {
  CheckCircle2,
  XCircle,
  Car,
  User,
  Clock,
  Home,
  LogIn,
  LogOut,
  RefreshCw,
  AlertCircle,
} from 'lucide-react'

type ScanResult = 
  | { status: 'valid'; pass: ParkingPassWithResident; isCheckedIn: boolean; checkInId?: string }
  | { status: 'invalid'; message: string }
  | { status: 'expired'; pass: ParkingPassWithResident }
  | null

export default function ScanPage() {
  const { findByQRCode } = useAllPasses()
  const { checkIn, checkOut, getActiveCheckIn } = useCheckIns()
  const [scanResult, setScanResult] = useState<ScanResult>(null)
  const [processing, setProcessing] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  const handleScan = async (qrCode: string) => {
    setProcessing(true)
    setScanResult(null)

    const { data: pass, error } = await findByQRCode(qrCode)

    if (error || !pass) {
      setScanResult({ status: 'invalid', message: 'Pass not found or invalid QR code' })
      setProcessing(false)
      return
    }

    // Check if pass is expired
    if (pass.status === 'expired' || new Date(pass.valid_until) < new Date()) {
      setScanResult({ status: 'expired', pass })
      setProcessing(false)
      return
    }

    // Check if pass is cancelled
    if (pass.status === 'cancelled') {
      setScanResult({ status: 'invalid', message: 'This pass has been cancelled' })
      setProcessing(false)
      return
    }

    // Check if not yet valid
    if (new Date(pass.valid_from) > new Date()) {
      setScanResult({ status: 'invalid', message: 'This pass is not yet valid' })
      setProcessing(false)
      return
    }

    // Check if already checked in
    const { data: activeCheckIn } = await getActiveCheckIn(pass.id)

    setScanResult({
      status: 'valid',
      pass,
      isCheckedIn: !!activeCheckIn,
      checkInId: activeCheckIn?.id,
    })
    setProcessing(false)
  }

  const handleCheckIn = async () => {
    if (scanResult?.status !== 'valid') return

    setActionLoading(true)
    const { error } = await checkIn(scanResult.pass.id)

    if (error) {
      alert(error)
    } else {
      setScanResult({
        ...scanResult,
        isCheckedIn: true,
      })
    }
    setActionLoading(false)
  }

  const handleCheckOut = async () => {
    if (scanResult?.status !== 'valid' || !scanResult.checkInId) return

    setActionLoading(true)
    const { error } = await checkOut(scanResult.checkInId)

    if (error) {
      alert(error)
    } else {
      setScanResult({
        ...scanResult,
        isCheckedIn: false,
        checkInId: undefined,
      })
    }
    setActionLoading(false)
  }

  const resetScan = () => {
    setScanResult(null)
  }

  return (
    <DashboardLayout title="Scan Pass" subtitle="Scan visitor QR code to verify">
      <div className="max-w-2xl mx-auto">
        {!scanResult ? (
          <QRScanner onScan={handleScan} />
        ) : (
          <Card>
            <CardContent className="p-6">
              {/* Status Header */}
              <div className="text-center mb-6">
                {scanResult.status === 'valid' && (
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-500/20 rounded-full mb-4">
                    <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                  </div>
                )}
                {scanResult.status === 'invalid' && (
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-red-500/20 rounded-full mb-4">
                    <XCircle className="w-10 h-10 text-red-400" />
                  </div>
                )}
                {scanResult.status === 'expired' && (
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-amber-500/20 rounded-full mb-4">
                    <AlertCircle className="w-10 h-10 text-amber-400" />
                  </div>
                )}

                <h2 className="text-xl font-bold text-white mb-1">
                  {scanResult.status === 'valid' && 'Valid Pass'}
                  {scanResult.status === 'invalid' && 'Invalid Pass'}
                  {scanResult.status === 'expired' && 'Expired Pass'}
                </h2>
                
                {scanResult.status === 'invalid' && (
                  <p className="text-gray-400">{scanResult.message}</p>
                )}

                {scanResult.status === 'valid' && (
                  <Badge variant={scanResult.isCheckedIn ? 'success' : 'info'}>
                    {scanResult.isCheckedIn ? 'Currently Parked' : 'Not Checked In'}
                  </Badge>
                )}
              </div>

              {/* Pass Details */}
              {(scanResult.status === 'valid' || scanResult.status === 'expired') && (
                <div className="bg-gray-800/50 rounded-xl p-4 mb-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <Car className="w-5 h-5 text-gray-500" />
                      <div>
                        <p className="text-xs text-gray-500">Vehicle</p>
                        <p className="font-medium text-white">{scanResult.pass.license_plate}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <User className="w-5 h-5 text-gray-500" />
                      <div>
                        <p className="text-xs text-gray-500">Visitor</p>
                        <p className="font-medium text-white">{scanResult.pass.visitor_name}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Home className="w-5 h-5 text-gray-500" />
                      <div>
                        <p className="text-xs text-gray-500">Registered By</p>
                        <p className="font-medium text-white">
                          {scanResult.pass.profiles?.full_name}
                        </p>
                        <p className="text-xs text-gray-400">
                          Unit {scanResult.pass.profiles?.unit_number || 'N/A'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock className="w-5 h-5 text-gray-500" />
                      <div>
                        <p className="text-xs text-gray-500">Valid Until</p>
                        <p className="font-medium text-white">
                          {formatDateTime(scanResult.pass.valid_until)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3">
                <Button variant="outline" onClick={resetScan} className="flex-1">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Scan Another
                </Button>

                {scanResult.status === 'valid' && !scanResult.isCheckedIn && (
                  <Button onClick={handleCheckIn} loading={actionLoading} className="flex-1">
                    <LogIn className="w-4 h-4 mr-2" />
                    Check In
                  </Button>
                )}

                {scanResult.status === 'valid' && scanResult.isCheckedIn && (
                  <Button onClick={handleCheckOut} loading={actionLoading} className="flex-1">
                    <LogOut className="w-4 h-4 mr-2" />
                    Check Out
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {processing && (
          <div className="text-center py-8">
            <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-400">Verifying pass...</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
