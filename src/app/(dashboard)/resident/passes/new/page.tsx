'use client'

import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { PassForm } from '@/components/passes/PassForm'
import { usePasses } from '@/hooks/usePasses'

export default function NewPassPage() {
  const router = useRouter()
  const { createPass } = usePasses()

  const handleSubmit = async (data: Parameters<typeof createPass>[0]) => {
    const result = await createPass(data)
    
    if (!result.error) {
      router.push('/resident/passes')
    }
    
    return result
  }

  return (
    <DashboardLayout title="Create Visitor Pass" subtitle="Register a new visitor vehicle">
      <div className="max-w-2xl">
        <PassForm 
          onSubmit={handleSubmit}
          onCancel={() => router.back()}
        />
      </div>
    </DashboardLayout>
  )
}
