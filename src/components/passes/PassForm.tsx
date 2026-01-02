'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { parkingPassSchema, ParkingPassInput } from '@/lib/validations'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { generatePassCode } from '@/lib/utils'
import { useState } from 'react'
import { addDays, format } from 'date-fns'

interface PassFormProps {
  onSubmit: (data: {
    visitor_name: string
    license_plate: string
    vehicle_description: string | null
    valid_from: string
    valid_until: string
    qr_code: string
    status: 'active'
  }) => Promise<{ error?: string }>
  onCancel?: () => void
}

export function PassForm({ onSubmit, onCancel }: PassFormProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const now = new Date()
  const defaultValidFrom = format(now, "yyyy-MM-dd'T'HH:mm")
  const defaultValidUntil = format(addDays(now, 1), "yyyy-MM-dd'T'HH:mm")

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ParkingPassInput>({
    resolver: zodResolver(parkingPassSchema),
    defaultValues: {
      validFrom: defaultValidFrom,
      validUntil: defaultValidUntil,
    },
  })

  const handleFormSubmit = async (data: ParkingPassInput) => {
    setLoading(true)
    setError(null)

    const passData = {
      visitor_name: data.visitorName,
      license_plate: data.licensePlate.toUpperCase(),
      vehicle_description: data.vehicleDescription || null,
      valid_from: new Date(data.validFrom).toISOString(),
      valid_until: new Date(data.validUntil).toISOString(),
      qr_code: generatePassCode(),
      status: 'active' as const,
    }

    const result = await onSubmit(passData)

    if (result.error) {
      setError(result.error)
      setLoading(false)
      return
    }

    reset()
    setLoading(false)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Visitor Pass</CardTitle>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="mb-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <Input
            label="Visitor Name"
            placeholder="John Smith"
            error={errors.visitorName?.message}
            {...register('visitorName')}
          />

          <Input
            label="License Plate"
            placeholder="ABC 1234"
            error={errors.licensePlate?.message}
            {...register('licensePlate')}
          />

          <Input
            label="Vehicle Description (Optional)"
            placeholder="Silver Honda Civic"
            error={errors.vehicleDescription?.message}
            {...register('vehicleDescription')}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Valid From"
              type="datetime-local"
              error={errors.validFrom?.message}
              {...register('validFrom')}
            />

            <Input
              label="Valid Until"
              type="datetime-local"
              error={errors.validUntil?.message}
              {...register('validUntil')}
            />
          </div>

          <div className="flex gap-3 pt-4">
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            )}
            <Button type="submit" loading={loading} className="flex-1">
              Create Pass
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
