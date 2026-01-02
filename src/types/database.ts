export type UserRole = 'admin' | 'resident' | 'guard'
export type PassStatus = 'active' | 'expired' | 'cancelled'
export type ChargeStatus = 'pending' | 'paid'
export type SlotType = 'visitor' | 'reserved' | 'handicap'

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string
          role: UserRole
          unit_number: string | null
          phone: string | null
          created_at: string
        }
        Insert: {
          id: string
          email: string
          full_name: string
          role: UserRole
          unit_number?: string | null
          phone?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string
          role?: UserRole
          unit_number?: string | null
          phone?: string | null
          created_at?: string
        }
      }
      parking_passes: {
        Row: {
          id: string
          resident_id: string
          visitor_name: string
          license_plate: string
          vehicle_description: string | null
          valid_from: string
          valid_until: string
          qr_code: string
          status: PassStatus
          created_at: string
        }
        Insert: {
          id?: string
          resident_id: string
          visitor_name: string
          license_plate: string
          vehicle_description?: string | null
          valid_from: string
          valid_until: string
          qr_code: string
          status?: PassStatus
          created_at?: string
        }
        Update: {
          id?: string
          resident_id?: string
          visitor_name?: string
          license_plate?: string
          vehicle_description?: string | null
          valid_from?: string
          valid_until?: string
          qr_code?: string
          status?: PassStatus
          created_at?: string
        }
      }
      check_ins: {
        Row: {
          id: string
          pass_id: string
          guard_id: string
          checked_in_at: string
          checked_out_at: string | null
          notes: string | null
        }
        Insert: {
          id?: string
          pass_id: string
          guard_id: string
          checked_in_at?: string
          checked_out_at?: string | null
          notes?: string | null
        }
        Update: {
          id?: string
          pass_id?: string
          guard_id?: string
          checked_in_at?: string
          checked_out_at?: string | null
          notes?: string | null
        }
      }
      parking_slots: {
        Row: {
          id: string
          slot_number: string
          slot_type: SlotType
          is_available: boolean
        }
        Insert: {
          id?: string
          slot_number: string
          slot_type?: SlotType
          is_available?: boolean
        }
        Update: {
          id?: string
          slot_number?: string
          slot_type?: SlotType
          is_available?: boolean
        }
      }
      system_settings: {
        Row: {
          id: string
          key: string
          value: string
          updated_at: string
        }
        Insert: {
          id?: string
          key: string
          value: string
          updated_at?: string
        }
        Update: {
          id?: string
          key?: string
          value?: string
          updated_at?: string
        }
      }
      parking_charges: {
        Row: {
          id: string
          check_in_id: string
          resident_id: string
          charge_type: string
          amount: number
          status: ChargeStatus
          created_at: string
        }
        Insert: {
          id?: string
          check_in_id: string
          resident_id: string
          charge_type: string
          amount: number
          status?: ChargeStatus
          created_at?: string
        }
        Update: {
          id?: string
          check_in_id?: string
          resident_id?: string
          charge_type?: string
          amount?: number
          status?: ChargeStatus
          created_at?: string
        }
      }
    }
  }
}

// Helper types
export type Profile = Database['public']['Tables']['profiles']['Row']
export type ParkingPass = Database['public']['Tables']['parking_passes']['Row']
export type CheckIn = Database['public']['Tables']['check_ins']['Row']
export type ParkingSlot = Database['public']['Tables']['parking_slots']['Row']
export type SystemSetting = Database['public']['Tables']['system_settings']['Row']
export type ParkingCharge = Database['public']['Tables']['parking_charges']['Row']

// Extended types with relations
export type ParkingPassWithResident = ParkingPass & {
  profiles: Profile
}

export type CheckInWithDetails = CheckIn & {
  parking_passes: ParkingPassWithResident
  guard: Profile
}

export type ParkingChargeWithDetails = ParkingCharge & {
  check_ins: CheckInWithDetails
  profiles: Profile
}
