'use client'

import { useEffect, useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Badge } from '@/components/ui/Badge'
import { createClient } from '@/lib/supabase'
import { ParkingSlot, SlotType } from '@/types/database'
import {
  ParkingSquare,
  Plus,
  Edit,
  Trash2,
  X,
} from 'lucide-react'

export default function SlotsPage() {
  const [slots, setSlots] = useState<ParkingSlot[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingSlot, setEditingSlot] = useState<ParkingSlot | null>(null)
  const [formData, setFormData] = useState({
    slot_number: '',
    slot_type: 'visitor' as SlotType,
    is_available: true,
  })
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    fetchSlots()
  }, [])

  const fetchSlots = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('parking_slots')
      .select('*')
      .order('slot_number', { ascending: true })

    setSlots(data || [])
    setLoading(false)
  }

  const handleAdd = () => {
    setEditingSlot(null)
    setFormData({
      slot_number: '',
      slot_type: 'visitor',
      is_available: true,
    })
    setShowModal(true)
  }

  const handleEdit = (slot: ParkingSlot) => {
    setEditingSlot(slot)
    setFormData({
      slot_number: slot.slot_number,
      slot_type: slot.slot_type,
      is_available: slot.is_available,
    })
    setShowModal(true)
  }

  const handleSave = async () => {
    setSaving(true)

    if (editingSlot) {
      // Update existing
      const { error } = await supabase
        .from('parking_slots')
        .update(formData)
        .eq('id', editingSlot.id)

      if (!error) {
        setSlots(slots.map(s => 
          s.id === editingSlot.id ? { ...s, ...formData } : s
        ))
      }
    } else {
      // Create new
      const { data, error } = await supabase
        .from('parking_slots')
        .insert(formData)
        .select()
        .single()

      if (!error && data) {
        setSlots([...slots, data])
      }
    }

    setShowModal(false)
    setEditingSlot(null)
    setSaving(false)
  }

  const handleDelete = async (slotId: string) => {
    if (!confirm('Are you sure you want to delete this slot?')) return

    const { error } = await supabase
      .from('parking_slots')
      .delete()
      .eq('id', slotId)

    if (!error) {
      setSlots(slots.filter(s => s.id !== slotId))
    }
  }

  const toggleAvailability = async (slot: ParkingSlot) => {
    const { error } = await supabase
      .from('parking_slots')
      .update({ is_available: !slot.is_available })
      .eq('id', slot.id)

    if (!error) {
      setSlots(slots.map(s => 
        s.id === slot.id ? { ...s, is_available: !s.is_available } : s
      ))
    }
  }

  const getTypeBadge = (type: SlotType) => {
    switch (type) {
      case 'visitor':
        return <Badge variant="info">Visitor</Badge>
      case 'reserved':
        return <Badge variant="warning">Reserved</Badge>
      case 'handicap':
        return <Badge variant="success">Handicap</Badge>
    }
  }

  const availableCount = slots.filter(s => s.is_available).length
  const occupiedCount = slots.length - availableCount

  return (
    <DashboardLayout title="Parking Slots" subtitle="Manage parking slot configuration">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-sky-500/20 rounded-xl flex items-center justify-center">
                <ParkingSquare className="w-6 h-6 text-sky-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Total Slots</p>
                <p className="text-2xl font-bold text-white">{slots.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                <ParkingSquare className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Available</p>
                <p className="text-2xl font-bold text-white">{availableCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center">
                <ParkingSquare className="w-6 h-6 text-red-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Occupied</p>
                <p className="text-2xl font-bold text-white">{occupiedCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Slots Grid */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Slots</CardTitle>
            <Button onClick={handleAdd}>
              <Plus className="w-4 h-4 mr-2" />
              Add Slot
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="h-32 bg-gray-800/50 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : slots.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
              {slots.map((slot) => (
                <div
                  key={slot.id}
                  className={`relative p-4 rounded-xl border-2 transition-all ${
                    slot.is_available
                      ? 'border-emerald-500/30 bg-emerald-500/10'
                      : 'border-red-500/30 bg-red-500/10'
                  }`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-lg font-bold text-white">{slot.slot_number}</span>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleEdit(slot)}
                        className="p-1.5 hover:bg-gray-800 rounded transition-colors"
                      >
                        <Edit className="w-3.5 h-3.5 text-gray-400" />
                      </button>
                      <button
                        onClick={() => handleDelete(slot.id)}
                        className="p-1.5 hover:bg-gray-800 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-gray-400" />
                      </button>
                    </div>
                  </div>
                  {getTypeBadge(slot.slot_type)}
                  <button
                    onClick={() => toggleAvailability(slot)}
                    className={`mt-3 w-full py-1.5 text-xs font-medium rounded-lg transition-colors ${
                      slot.is_available
                        ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                        : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                    }`}
                  >
                    {slot.is_available ? 'Available' : 'Occupied'}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <ParkingSquare className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 mb-4">No parking slots configured</p>
              <Button onClick={handleAdd}>
                <Plus className="w-4 h-4 mr-2" />
                Add First Slot
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-800">
              <h2 className="text-lg font-semibold text-white">
                {editingSlot ? 'Edit Slot' : 'Add Slot'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <Input
                label="Slot Number"
                value={formData.slot_number}
                onChange={(e) => setFormData({ ...formData, slot_number: e.target.value })}
                placeholder="e.g., V-01, R-05"
              />
              <Select
                label="Slot Type"
                options={[
                  { value: 'visitor', label: 'Visitor' },
                  { value: 'reserved', label: 'Reserved' },
                  { value: 'handicap', label: 'Handicap' },
                ]}
                value={formData.slot_type}
                onChange={(e) => setFormData({ ...formData, slot_type: e.target.value as SlotType })}
              />
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="is_available"
                  checked={formData.is_available}
                  onChange={(e) => setFormData({ ...formData, is_available: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-700 bg-gray-800 text-sky-500 focus:ring-sky-500"
                />
                <label htmlFor="is_available" className="text-sm text-gray-300">
                  Available for use
                </label>
              </div>
            </div>
            <div className="flex gap-3 p-6 border-t border-gray-800">
              <Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleSave} loading={saving} className="flex-1">
                {editingSlot ? 'Save Changes' : 'Add Slot'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
