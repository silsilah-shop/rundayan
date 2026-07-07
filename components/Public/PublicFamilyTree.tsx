//File: components/Public/PublicFamilyTree.tsx
'use client'

import { useMemo, useState } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  BackgroundVariant,
  Panel,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { FamilyMember } from '@/types/family'
import { buildFamilyTree } from '@/lib/utils/family-tree'
import FamilyNode from '@/components/Admin/FamilyNode'

const nodeTypes = {
  familyNode: FamilyNode,
  default: FamilyNode, // Menambahkan fallback type agar lebih aman
}

interface PublicFamilyTreeProps {
  members: FamilyMember[];
  isMobile: boolean;
}

export default function PublicFamilyTree({ members, isMobile }: PublicFamilyTreeProps) {
  // Hooks
  const [error, setError] = useState<string | null>(null);

  // Build tree data from members
  const treeData = useMemo(() => {
    // console.log removed to avoid referencing members outside scope
    if (!members || members.length === 0) {
      return { nodes: [], edges: [] }
    }

    try {
      const result = buildFamilyTree(members)

      // Validate edges
      const validEdges = result.edges.filter(edge => {
        const hasSource = result.nodes.some(n => n.id === edge.source)
        const hasTarget = result.nodes.some(n => n.id === edge.target)
        if (!hasSource || !hasTarget) {
          console.warn(`⚠️ Edge ${edge.id} has invalid source/target:`, edge)
          return false
        }
        return true
      })

      if (validEdges.length !== result.edges.length) {
        console.warn(`⚠️ Filtered out ${result.edges.length - validEdges.length} invalid edges`)
      }

      return { nodes: result.nodes, edges: validEdges }
    } catch (err) {
      console.error('❌ Error building tree:', err)
      setError(err instanceof Error ? err.message : 'Unknown error')
      return { nodes: [], edges: [] }
    }
  }, [members])

  // Read-only handlers
  const onNodesChange = () => {}
  const onEdgesChange = () => {}

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
        <div className="text-4xl mb-4">⚠️</div>
        <h3 className="text-xl font-semibold text-red-700 mb-2">Error Membuat Pohon</h3>
        <p className="text-red-600">{error}</p>
      </div>
    )
  }

  // If members empty
  if (!members || members.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
        <div className="text-6xl mb-4">🌱</div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">
          Pohon Keluarga Sedang Tumbuh
        </h3>
        <p className="text-gray-500">
          Data anggota keluarga sedang dalam proses pengisian
        </p>
      </div>
    )
  }

  // If tree has no nodes
  if (treeData.nodes.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
        <div className="text-6xl mb-4">🌳</div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">
          Belum Ada Struktur Pohon
        </h3>
        <p className="text-gray-500">
          Data anggota belum memiliki hubungan keluarga yang terstruktur
        </p>
        <p className="text-sm text-gray-400 mt-2">
          Total anggota: {members.length}
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-amber-100">
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-4 sm:px-6 py-3 sm:py-4">
        <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-white flex items-center gap-2">
          <span className="text-base sm:text-xl">🌳</span> 
          <span className="truncate">Pohon Silsilah Keluarga</span>
        </h2>
        <p className="text-amber-50 text-xs sm:text-sm mt-1 hidden xs:block">
          Geser, zoom, dan klik untuk menjelajahi silsilah keluarga
        </p>
        {/* Menggunakan data langsung dari treeData */}
        <p className="text-amber-100 text-xs mt-1">
          {treeData.nodes.length} anggota dalam pohon keluarga
        </p>
      </div>
      
      <div className="w-full h-[400px] sm:h-[500px] md:h-[600px] lg:h-[700px] xl:h-[750px]">
        <ReactFlow
          // Membaca langsung data olahan treeData secara reaktif
          nodes={treeData.nodes}
          edges={treeData.edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.1}
          maxZoom={2}
          proOptions={{ hideAttribution: true }}
          onError={(id, message) => {
            console.warn(`[React Flow Warning ${id}]: ${message}`)
          }}
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#fde68a" />
          <Controls className="!bg-white !border-amber-200 !shadow-lg" />

          <Panel position="top-left" className="!m-2 sm:!m-4">
            <div className="bg-white/95 backdrop-blur-sm rounded-lg shadow-lg border border-amber-200 p-2 sm:p-3 md:p-4 max-w-[180px] sm:max-w-xs">
              <h3 className="font-bold text-gray-800 mb-1 sm:mb-2 text-[10px] sm:text-xs md:text-sm">💡 Cara Menjelajah</h3>
              <ul className="text-[10px] sm:text-xs text-gray-600 space-y-0.5 sm:space-y-1">
                <li>🖱️ <strong>Scroll</strong> zoom</li>
                <li>✋ <strong>Drag</strong> geser</li>
                <li className="hidden sm:block">📱 <strong>Pinch</strong> zoom (HP)</li>
              </ul>
            </div>
          </Panel>
          <Panel position="top-right" className="!m-2 sm:!m-4">
            <div className="bg-white/95 backdrop-blur-sm rounded-lg shadow-lg border border-amber-200 p-2 sm:p-3 md:p-4 max-w-[160px] sm:max-w-xs">
              <h3 className="font-semibold text-gray-700 text-[10px] sm:text-xs mb-1 sm:mb-2">Simbol:</h3>
              <ul className="text-[10px] sm:text-xs text-gray-600 space-y-0.5 sm:space-y-1.5">
                <li className="flex items-center gap-1 sm:gap-2">
                  <span className="w-3 h-3 sm:w-4 sm:h-4 rounded bg-blue-100 border border-black inline-block flex-shrink-0"></span>
                  <span className="hidden xs:inline">Pria</span>
                  <span className="xs:hidden">♂</span>
                </li>
                <li className="flex items-center gap-1 sm:gap-2">
                  <span className="w-3 h-3 sm:w-4 sm:h-4 rounded bg-green-100 border border-black inline-block flex-shrink-0"></span>
                  <span className="hidden xs:inline">Perempuan</span>
                  <span className="xs:hidden">♀</span>
                </li>
                <li className="flex items-center gap-1 sm:gap-2 hidden sm:flex">
                  <span className="w-3 h-3 sm:w-4 sm:h-4 rounded bg-blue-100 border border-pink-400 inline-block flex-shrink-0"></span>
                  <span>Pasangan Pria</span>
                </li>
                <li className="flex items-center gap-1 sm:gap-2 hidden sm:flex">
                  <span className="w-3 h-3 sm:w-4 sm:h-4 rounded bg-green-100 border border-pink-400 inline-block flex-shrink-0"></span>
                  <span>Pasangan Wanita</span>
                </li>
              </ul>
            </div>
          </Panel>
        </ReactFlow>
      </div>
    </div>
  )
}