'use client'

import { useState } from 'react'
import Link from 'next/link'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { PassCard } from '@/components/passes/PassCard'
import { usePasses } from '@/hooks/usePasses'
import { Plus, Search, Filter } from 'lucide-react'

type FilterStatus = 'all' | 'active' | 'expired' | 'cancelled'

export default function PassesPage() {
  const { passes, loading, cancelPass } = usePasses()
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all')

  const filteredPasses = passes.filter(pass => {
    const matchesSearch = 
      pass.visitor_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pass.license_plate.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesStatus = filterStatus === 'all' || pass.status === filterStatus
    
    return matchesSearch && matchesStatus
  })

  const handleCancelPass = async (id: string) => {
    if (confirm('Are you sure you want to cancel this pass?')) {
      await cancelPass(id)
    }
  }

  return (
    <DashboardLayout title="Parking Passes" subtitle="Manage your visitor parking passes">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <Input
            placeholder="Search by name or license plate..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <div className="flex bg-gray-800 rounded-lg p-1">
            {(['all', 'active', 'expired', 'cancelled'] as FilterStatus[]).map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors capitalize ${
                  filterStatus === status
                    ? 'bg-sky-500 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
          <Link href="/resident/passes/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              New Pass
            </Button>
          </Link>
        </div>
      </div>

      {/* Passes Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-64 bg-gray-800/50 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filteredPasses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPasses.map(pass => (
            <PassCard
              key={pass.id}
              pass={pass}
              showQR
              onCancel={handleCancelPass}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <Filter className="w-10 h-10 text-gray-600" />
          </div>
          <h3 className="text-lg font-medium text-white mb-2">No passes found</h3>
          <p className="text-gray-400 mb-6">
            {searchQuery || filterStatus !== 'all'
              ? 'Try adjusting your search or filters'
              : "You haven't created any parking passes yet"}
          </p>
          <Link href="/resident/passes/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Pass
            </Button>
          </Link>
        </div>
      )}
    </DashboardLayout>
  )
}
