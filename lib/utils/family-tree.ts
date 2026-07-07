//File: lib/utils/family-tree.ts
import { FamilyMember } from '@/types/family'
import { parseCodeInfo } from './family-code'
import type { Node, Edge } from '@xyflow/react'

export interface FamilyUnit {
  main: FamilyMember
  spouses: FamilyMember[]
  children: FamilyMember[]
}

/**
 * Konversi data anggota ke format react-flow (nodes & edges)
 */
export function buildFamilyTree(members: FamilyMember[]): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = []
  const edges: Edge[] = []
  
  if (!members || members.length === 0) {
    return { nodes, edges }
  }

  const NODE_WIDTH = 220
  const NODE_HEIGHT = 120
  const COUPLE_GAP = 30
  const SIBLING_GAP = 80
  const ROOT_GAP = 140
  const GENERATION_GAP = 190

  // 🔥 Fungsi untuk mendeteksi pasangan dari CODE
  function isSpouse(code: string): boolean {
    if (!code) return false
    return code.includes('-M1') || 
           code.includes('-1') ||
           /-\d+$/.test(code)
  }

  // 🔥 Fungsi untuk mendapatkan base code (tanpa suffix)
  function getBaseCode(code: string): string {
    if (!code) return ''
    return code.replace(/-\w+$/, '').replace(/-\d+$/, '')
  }

  // Pisahkan main members dan spouses
  const mainMembers = members.filter(m => !isSpouse(m.code))
  const spouseMembers = members.filter(m => isSpouse(m.code))

  // Map untuk menyimpan relasi
  const spousesByBase = new Map<string, FamilyMember[]>()
  const childrenByParent = new Map<string, FamilyMember[]>()

  // Kelompokkan spouses berdasarkan base code
  spouseMembers.forEach(spouse => {
    const baseCode = getBaseCode(spouse.code)
    if (!spousesByBase.has(baseCode)) {
      spousesByBase.set(baseCode, [])
    }
    spousesByBase.get(baseCode)!.push(spouse)
  })

  // Kelompokkan children berdasarkan parent_code
  members.forEach(member => {
    if (member.parent_code) {
      if (!childrenByParent.has(member.parent_code)) {
        childrenByParent.set(member.parent_code, [])
      }
      childrenByParent.get(member.parent_code)!.push(member)
    }
  })

  // Sort children by code
  childrenByParent.forEach(children => {
    children.sort((a, b) => a.code.localeCompare(b.code))
  })

  const getFamilyWidth = (member: FamilyMember) => {
    const spouses = spousesByBase.get(member.code) || []
    return NODE_WIDTH + spouses.length * (NODE_WIDTH + COUPLE_GAP)
  }

  const widthCache = new Map<string, number>()

  const getSubtreeWidth = (member: FamilyMember): number => {
    const cachedWidth = widthCache.get(member.code)
    if (cachedWidth) return cachedWidth

    const children = childrenByParent.get(member.code) || []
    const childrenWidth = children.reduce((total, child, index) => {
      return total + getSubtreeWidth(child) + (index > 0 ? SIBLING_GAP : 0)
    }, 0)
    const subtreeWidth = Math.max(getFamilyWidth(member), childrenWidth, NODE_WIDTH)

    widthCache.set(member.code, subtreeWidth)
    return subtreeWidth
  }

  const addCoupleEdges = (member: FamilyMember, spouses: FamilyMember[]) => {
    spouses.forEach(spouse => {
      // 🔥 PERBAIKAN: Pastikan source dan target valid dan bertipe string
      const sourceId = String(member.id || member.code)
      const targetId = String(spouse.id || spouse.code)
      
      if (sourceId && targetId) {
        edges.push({
          id: `couple-${sourceId}-${targetId}`,
          source: sourceId,
          target: targetId,

          sourceHandle: 'right', // Garis keluar dari samping kanan node utama (Suami)
          targetHandle: 'left',  // Garis masuk ke samping kiri node pasangan (Istri)

          type: 'smoothstep',
          animated: false,
          style: { stroke: '#ec4899', strokeWidth: 2, strokeDasharray: '5,5' },
          label: '💍',
          labelStyle: { fontSize: 12 },
        })
      }
    })
  }

  const positionSubtree = (member: FamilyMember, left: number, depth: number) => {
    const subtreeWidth = getSubtreeWidth(member)
    const spouses = spousesByBase.get(member.code) || []
    const familyWidth = getFamilyWidth(member)
    const familyLeft = left + (subtreeWidth - familyWidth) / 2
    const y = depth * (NODE_HEIGHT + GENERATION_GAP)

    // 🔥 PERBAIKAN: Konversi id ke string
    const memberId = String(member.id || member.code)

    // Node utama
    nodes.push({
      id: memberId,
      type: 'familyNode',
      position: { x: familyLeft, y },
      data: {
        member,
        role: 'main'
      },
    })

    // Node pasangan
    spouses.forEach((spouse, index) => {
      const spouseId = String(spouse.id || spouse.code)
      nodes.push({
        id: spouseId,
        type: 'familyNode',
        position: { x: familyLeft + NODE_WIDTH + COUPLE_GAP + index * (NODE_WIDTH + COUPLE_GAP), y },
        data: {
          member: spouse,
          role: 'spouse',
          spouseNumber: index + 1
        },
      })
    })

    // Tambahkan edge antara main dan spouse
    addCoupleEdges(member, spouses)

    // Proses children
    const children = childrenByParent.get(member.code) || []
    const totalChildrenWidth = children.reduce((total, child, index) => {
      return total + getSubtreeWidth(child) + (index > 0 ? SIBLING_GAP : 0)
    }, 0)
    let childLeft = left + (subtreeWidth - totalChildrenWidth) / 2

    children.forEach(child => {
      positionSubtree(child, childLeft, depth + 1)
      
      // 🔥 PERBAIKAN: Konversi id ke string
      const sourceId = String(member.id || member.code)
      const targetId = String(child.id || child.code)
      
      if (sourceId && targetId) {
        edges.push({
          id: `parent-${sourceId}-${targetId}`,
          source: sourceId,
          target: targetId,
          type: 'smoothstep',
          style: { stroke: '#6366f1', strokeWidth: 2 },
          animated: false,
        })
      }
      
      childLeft += getSubtreeWidth(child) + SIBLING_GAP
    })
  }

  // Tentukan root (anggota tanpa parent)
  let roots = mainMembers.filter(member => {
    return !member.parent_code || !mainMembers.some(m => m.code === member.parent_code)
  })

  // Jika tidak ada root, ambil generasi terkecil
  if (roots.length === 0 && mainMembers.length > 0) {
    const minGeneration = Math.min(...mainMembers.map(member => member.generation || 1))
    roots = mainMembers.filter(member => member.generation === minGeneration)
  }

  // Jika masih tidak ada root, gunakan semua main members
  if (roots.length === 0) {
    roots = mainMembers
  }

  let currentX = 0

  roots.forEach(root => {
    positionSubtree(root, currentX, 0)
    currentX += getSubtreeWidth(root) + ROOT_GAP
  })

  // 🔥 Log untuk debugging
  //console.log('✅ Tree built:', nodes.length, 'nodes,', edges.length, 'edges')

  return { nodes, edges }
}

/**
 * Hitung depth maksimal tree (untuk zoom to fit)
 */
export function getTreeDepth(members: FamilyMember[]): number {
  if (!members || members.length === 0) return 0
  return Math.max(...members.map(m => m.generation || 1))
}