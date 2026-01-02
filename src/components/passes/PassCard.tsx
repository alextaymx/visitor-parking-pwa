'use client'

import { ParkingPass } from '@/types/database'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatDateTime } from '@/lib/utils'
import { QRGenerator } from './QRGenerator'
import { Car, Clock, Calendar, X, QrCode, ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'

interface PassCardProps {
  pass: ParkingPass
  onCancel?: (id: string) => void
  showQR?: boolean
  compact?: boolean
}

export function PassCard({ pass, onCancel, showQR = false, compact = false }: PassCardProps) {
  const [expanded, setExpanded] = useState(false)

  const getStatusBadge = () => {
    switch (pass.status) {
      case 'active':
        const isExpiringSoon = new Date(pass.valid_until) < new Date(Date.now() + 24 * 60 * 60 * 1000)
        return isExpiringSoon 
          ? <Badge variant="warning">Expiring Soon</Badge>
          : <Badge variant="success">Active</Badge>
      case 'expired':
        return <Badge variant="danger">Expired</Badge>
      case 'cancelled':
        return <Badge variant="default">Cancelled</Badge>
      default:
        return null
    }
  }

  const isActive = pass.status === 'active' && new Date(pass.valid_until) > new Date()

  if (compact) {
    return (
      <Card className="hover:border-gray-600 transition-all duration-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-sky-500/20 rounded-lg flex items-center justify-center">
                <Car className="w-6 h-6 text-sky-400" />
              </div>
              <div>
                <h3 className="font-medium text-white">{pass.visitor_name}</h3>
                <p className="text-sm text-gray-400">{pass.license_plate}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {getStatusBadge()}
              <button
                onClick={() => setExpanded(!expanded)}
                className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
              >
                {expanded ? (
                  <ChevronUp className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                )}
              </button>
            </div>
          </div>

          {expanded && (
            <div className="mt-4 pt-4 border-t border-gray-700/50">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Valid From</p>
                  <p className="text-sm text-gray-300">{formatDateTime(pass.valid_from)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Valid Until</p>
                  <p className="text-sm text-gray-300">{formatDateTime(pass.valid_until)}</p>
                </div>
              </div>

              {showQR && isActive && (
                <div className="flex justify-center mb-4">
                  <QRGenerator value={pass.qr_code} size={150} showActions passId={pass.id} />
                </div>
              )}

              {isActive && onCancel && (
                <Button
                  variant="danger"
                  size="sm"
                  className="w-full"
                  onClick={() => onCancel(pass.id)}
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel Pass
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="overflow-hidden">
      <div className="bg-gradient-to-r from-sky-500 to-sky-600 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <Car className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-white">{pass.visitor_name}</h3>
              <p className="text-sm text-white/80">{pass.license_plate}</p>
            </div>
          </div>
          {getStatusBadge()}
        </div>
      </div>

      <CardContent className="p-4">
        {pass.vehicle_description && (
          <p className="text-sm text-gray-400 mb-4">{pass.vehicle_description}</p>
        )}

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-500" />
            <div>
              <p className="text-xs text-gray-500">From</p>
              <p className="text-sm text-gray-300">{formatDateTime(pass.valid_from)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-500" />
            <div>
              <p className="text-xs text-gray-500">Until</p>
              <p className="text-sm text-gray-300">{formatDateTime(pass.valid_until)}</p>
            </div>
          </div>
        </div>

        {showQR && isActive && (
          <div className="flex flex-col items-center py-4 border-t border-gray-700/50">
            <div className="flex items-center gap-2 mb-3 text-gray-400">
              <QrCode className="w-4 h-4" />
              <span className="text-sm">Scan to verify</span>
            </div>
            <QRGenerator value={pass.qr_code} size={180} showActions passId={pass.id} />
          </div>
        )}

        {isActive && onCancel && (
          <div className="pt-4 border-t border-gray-700/50">
            <Button
              variant="outline"
              size="sm"
              className="w-full text-red-400 border-red-500/30 hover:bg-red-500/10"
              onClick={() => onCancel(pass.id)}
            >
              <X className="w-4 h-4 mr-2" />
              Cancel Pass
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
