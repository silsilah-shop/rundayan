// File: lib/utils/family-code.ts
export const ROOT_CODE = '100000000000000'
export const CODE_LENGTH = 15
export const MEMBER_CATEGORIES = [
  'Bapa/Indung',
  'Anak',
  'Incu',
  'Buyut',
  'Bao',
  'Udeg-Udeg',
  'Canggah',
  'Pasangan',
] as const

const GENERATION_CATEGORY_MAP: Record<number, string> = {
  1: 'Bapa/Indung',
  2: 'Anak',
  3: 'Incu',
  4: 'Buyut',
  5: 'Bao',
  6: 'Udeg-Udeg',
  7: 'Canggah',
}

/**
 * Hitung generasi dari kode
 */
export function getGenerationFromCode(code: string): number {
  if (!code || code.length < CODE_LENGTH) return 1
  
  const baseCode = code.split('-')[0]
  let generation = 1
  
  // Mulai dari index 1 (setelah digit pertama '1')
  // Setiap 2 digit menunjukkan 1 generasi
  for (let i = 1; i < baseCode.length; i += 2) {
    const pair = baseCode.substring(i, i + 2)
    if (pair === '00' || pair === '') break
    generation++
  }
  
  return generation
}

/**
 * Generate kode untuk anak baru
 */
export function generateChildCode(parentCode: string, childNumber: number): string {
  if (!parentCode) return ROOT_CODE
  
  const generation = getGenerationFromCode(parentCode)
  
  if (generation >= 7) {
    throw new Error('Maksimal 7 generasi didukung')
  }
  
  // Posisi untuk menulis nomor anak
  // G1 → G2: index 1 (digit 2-3)
  // G2 → G3: index 3 (digit 4-5)
  // G3 → G4: index 5 (digit 6-7)
  const position = (generation - 1) * 2 + 1
  const childStr = String(childNumber).padStart(2, '0')
  
  let newCode = parentCode.substring(0, position)
  newCode += childStr
  newCode += parentCode.substring(position + 2)
  
  return newCode
}

/**
 * Generate kode untuk pasangan (istri atau suami)
 */
export function generateSpouseCode(
  memberCode: string, 
  spouseNumber: number,
  memberGender: 'pria' | 'perempuan'
): string {
  const baseCode = memberCode.split('-')[0]
  
  const suffix = memberGender === 'perempuan' 
    ? `M${spouseNumber}` 
    : `${spouseNumber}`
  
  return `${baseCode}-${suffix}`
}

/**
 * Generate kode untuk anggota generasi pertama (Bapa/Indung)
 */
export function generateRootCode(familyNumber: number = 0): string {
  return `1${String(familyNumber).padStart(2, '0')}000000000000`
}

/**
 * Dapatkan label generasi
 */
export function getGenerationLabel(generation: number): string {
  const labels: Record<number, string> = {
    0: 'Generasi 0 (Aki/Nini)', 
    1: 'Generasi 1 (👑 Bapa/Indung)',
    2: 'Generasi 2 (👧  👦 Anak)',
    3: 'Generasi 3 (👶 Incu)',
    4: 'Generasi 4 (🐥 Buyut)',
    5: 'Generasi 5 (🥚 Bao)',
    6: 'Generasi 6 (🌀 Udeg-Udeg)',
    7: 'Generasi 7 (👤 Canggah)',
    8: '💍 Pasangan',
  }
  return labels[generation] || `Generasi ${generation}`
}

/**
 * Parse informasi dari kode
 */
export function parseCodeInfo(code: string) {
  const parts = code.split('-')
  const baseCode = parts[0]
  const isSpouse = parts.length > 1
  
  let spouseNumber: number | null = null
  let spouseType: 'wife' | 'husband' | null = null
  
  if (isSpouse) {
    const suffix = parts[1]
    if (suffix.startsWith('M')) {
      spouseType = 'husband'
      spouseNumber = parseInt(suffix.substring(1))
    } else {
      spouseType = 'wife'
      spouseNumber = parseInt(suffix)
    }
  }
  
  const generation = getGenerationFromCode(baseCode)
  const path: number[] = []
  
  for (let i = 1; i < baseCode.length; i += 2) {
    const pair = baseCode.substring(i, i + 2)
    if (pair === '00' || pair === '') break
    path.push(parseInt(pair))
  }
  
  return {
    generation,
    path,
    isSpouse,
    spouseNumber,
    spouseType,
    baseCode
  }
}

/**
 * Cek apakah sebuah kode adalah Bapa/Indung (root)
 */
export function isRootCode(code: string): boolean {
  return code === ROOT_CODE || code.startsWith('100')
}

/**
 * Dapatkan kode parent dari kode anak
 */
export function getParentCode(childCode: string): string | null {
  const generation = getGenerationFromCode(childCode)
  if (generation <= 1) return null
  
  const baseCode = childCode.split('-')[0]
  const position = (generation - 1) * 2 + 1
  
  let parentCode = baseCode.substring(0, position)
  parentCode += '00'
  parentCode += baseCode.substring(position + 2)
  
  return parentCode
}

/**
 * Dapatkan kategori anggota berdasarkan kode
 * 
 * Format kode:
 * - KK: 1 + 14 digit (100000000000000)
 * - Anak G2: 1 + 2 digit (01-99) + 12 digit nol (101000000000000)
 * - Cucu G3: 1 + 4 digit (0101-9999) + 10 digit nol (101010000000000)
 * - Cicit G4: 1 + 6 digit + 8 digit nol
 * - Pasangan: baseCode-suffix (100000000000000-1)
 */
export function getMemberCategory(code: string, generation?: number | null): string {
  if (!code) return 'Tidak Diketahui'
  
  // 🔥 CEK PERTAMA: Pasangan (punya suffix - atau -M)
  if (/-(?:M)?\d+$/.test(code)) {
    return 'Pasangan'
  }

  if (generation && GENERATION_CATEGORY_MAP[generation]) {
    return GENERATION_CATEGORY_MAP[generation]
  }
  
  const baseCode = code.split('-')[0]
  
  // 🔥 CEK: Bapa/Indung (root)
  if (baseCode === ROOT_CODE) {
    return 'Bapa/Indung'
  }
  
  // 🔥 CEK: Berdasarkan panjang digit setelah '1'
  // Ambil digit setelah '1' sampai sebelum '00...'
  const afterFirst = baseCode.substring(1)
  const match = afterFirst.match(/^(\d+?)0+$/)
  
  if (match) {
    const digits = match[1]
    const digitCount = digits.length
    
    // Map jumlah digit ke generasi
    // G2: 2 digit (10, 11, 12, dst) → 101000000000000
    // G3: 4 digit (1010, 1011, dst) → 101010000000000
    // G4: 6 digit → 101010100000000
    // G5: 8 digit
    // G6: 10 digit
    // G7: 12 digit
    
    const generationFromDigitCount = (digitCount / 2) + 1
    return GENERATION_CATEGORY_MAP[generationFromDigitCount] || 'Bapa/Indung'
  }
  
  return 'Tidak Diketahui'
}

/**
 * Dapatkan icon untuk kategori anggota
 */
export function getCategoryIcon(category: string): string {
  const iconMap: Record<string, string> = {
    'Aki/Nini': ' ',
    'Bapa/Indung': '👑',
    'Anak': '👧  👦',
    'Incu': '👶',
    'Buyut': '🐥',
    'Bao': '🥚',
    'Udeg-Udeg': '🌀',
    'Canggah': '👤',
    'Pasangan': '💑',
  }
  return iconMap[category] || '👤'
}

/**
 * Dapatkan daftar kategori unik dari array members
 */
export function getUniqueCategories(members: { code: string }[]): string[] {
  void members
  return [...MEMBER_CATEGORIES]
}
