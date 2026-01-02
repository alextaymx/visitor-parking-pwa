'use client'

import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { useAllPasses } from '@/hooks/usePasses'
import { ParkingPassWithResident } from '@/types/database'
import { formatDateTime } from '@/lib/utils'
import { Search, Car, User, Clock, AlertCircle } from 'lucide-react'

interface ManualLookupProps {
  onSelectPass: (pass: ParkingPassWithResident) => void
}

export function ManualLookup({ onSelectPass }: ManualLookupProps) {
  const { findByLicensePlate } = useAllPasses()
  const [searchQuery, setSearchQuery] = useState('')
  const [results, setResults] = useState<ParkingPassWithResident[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSearch = async () => {
    if (!searchQuery.trim()) return

    setLoading(true)
    setError(null)
    setSearched(true)

    const { data, error } = await findByLicensePlate(searchQuery)

    if (error) {
      setError(error)
    } else {
      setResults(data || [])
    }

    setLoading(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>License Plate Lookup</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex gap-3 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <Input
              placeholder="Enter license plate..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value.toUpperCase())}
              onKeyDown={handleKeyDown}
              className="pl-10 uppercase"
            />
          </div>
          <Button onClick={handleSearch} loading={loading}>
            Search
          </Button>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        {searched && results.length === 0 && !loading && !error && (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-600" />
            </div>
            <p className="text-gray-400">No active passes found for "{searchQuery}"</p>
          </div>
        )}

        {results.length > 0 && (
          <div className="space-y-3">
            {results.map((pass) => (
              <button
                key={pass.id}
                onClick={() => onSelectPass(pass)}
                className="w-full p-4 bg-gray-800/50 hover:bg-gray-800 rounded-lg transition-colors text-left"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-sky-500/20 rounded-lg flex items-center justify-center">
                      <Car className="w-5 h-5 text-sky-400" />
                    </div>
                    <div>
                      <p className="font-medium text-white">{pass.license_plate}</p>
                      <p className="text-sm text-gray-400">{pass.vehicle_description}</p>
                    </div>
                  </div>
                  <Badge variant="success">Active</Badge>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-3 pt-3 border-t border-gray-700/50">
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <User className="w-4 h-4" />
                    {pass.visitor_name}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Clock className="w-4 h-4" />
                    Until {formatDateTime(pass.valid_until)}
                  </div>
                </div>
                <div className="mt-2 text-xs text-gray-500">
                  Registered by: {pass.profiles?.full_name} ({pass.profiles?.unit_number || 'No unit'})
                </div>
              </button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
