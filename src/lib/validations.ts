import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  unitNumber: z.string().optional(),
  phone: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

export const parkingPassSchema = z.object({
  visitorName: z.string().min(2, 'Visitor name is required'),
  licensePlate: z.string().min(2, 'License plate is required').max(15, 'License plate too long'),
  vehicleDescription: z.string().optional(),
  validFrom: z.string(),
  validUntil: z.string(),
})

export const checkInSchema = z.object({
  passId: z.string().uuid(),
  notes: z.string().optional(),
})

export const checkOutSchema = z.object({
  checkInId: z.string().uuid(),
  notes: z.string().optional(),
})

export const profileSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  role: z.enum(['admin', 'resident', 'guard']),
  unitNumber: z.string().optional(),
  phone: z.string().optional(),
})

export const parkingSlotSchema = z.object({
  slotNumber: z.string().min(1, 'Slot number is required'),
  slotType: z.enum(['visitor', 'reserved', 'handicap']),
  isAvailable: z.boolean(),
})

export const settingSchema = z.object({
  key: z.string(),
  value: z.string(),
})

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type ParkingPassInput = z.infer<typeof parkingPassSchema>
export type CheckInInput = z.infer<typeof checkInSchema>
export type CheckOutInput = z.infer<typeof checkOutSchema>
export type ProfileInput = z.infer<typeof profileSchema>
export type ParkingSlotInput = z.infer<typeof parkingSlotSchema>
export type SettingInput = z.infer<typeof settingSchema>
