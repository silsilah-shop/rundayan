export interface FamilyMember {
  role: string
  id: string | number
  code: string
  name: string
  generation: number
  parent_code: string | null
  gender: 'pria' | 'perempuan'
  marriage_sequence: number
  spouse_parent_code: string | null
  photo_url?: string | null
  birth_place?: string | null
  birth_date?: string | null
  death_date?: string | null
  biography?: string | null
  address_initial?: string | null
  city_initial?: string | null
  province_initial?: string | null
  address_next?: string | null
  city_next?: string | null
  province_next?: string | null
  phone?: string | null
  cemetery_address?: string | null
  created_at?: string
  updated_at?: string
}

export interface FamilyMemberInput {
  code: string
  name: string
  generation: number
  parent_code: string | null
  gender: 'pria' | 'perempuan'
  marriage_sequence: number
  spouse_parent_code: string | null
  photo_url?: string | null
  birth_place?: string | null
  birth_date?: string | null
  death_date?: string | null
  biography?: string | null
  address_initial?: string | null
  city_initial?: string | null
  province_initial?: string | null
  address_next?: string | null
  city_next?: string | null
  province_next?: string | null
  phone?: string | null
  cemetery_address?: string | null
}