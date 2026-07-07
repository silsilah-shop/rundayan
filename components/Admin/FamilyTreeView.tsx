// File: components/Admin/FamilyTreeView.tsx
'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  BackgroundVariant,
  Panel,
  type NodeMouseHandler,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { FamilyMember } from '@/types/family'
import { buildFamilyTree, getTreeDepth } from '@/lib/utils/family-tree'
import FamilyNode from './FamilyNode'

const nodeTypes = {
  familyNode: FamilyNode,
  default: FamilyNode,
}

interface FamilyTreeViewProps {
  members: FamilyMember[]
  onMemberClick?: (member: FamilyMember) => void
}

export default function FamilyTreeView({ members, onMemberClick }: FamilyTreeViewProps) {
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null)

  // 1. Hitung data skema awal dari utils
  const treeData = useMemo(
    () => buildFamilyTree(members),
    [members]
  )

  // 2. Gunakan state dinamis agar React Flow bisa menghitung posisi Handle samping
  const [nodes, setNodes, onNodesChange] = useNodesState(treeData.nodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(treeData.edges)

  // 3. Sinkronisasikan state lokal HANYA ketika data dari database berubah
  useEffect(() => {
    setNodes(treeData.nodes)
    setEdges(treeData.edges)
  }, [treeData, setNodes, setEdges])

  const onNodeClick = useCallback<NodeMouseHandler>(
    (_event, node) => {
      const member = node.data.member as FamilyMember
      setSelectedMember(member)
      onMemberClick?.(member)
    },
    [onMemberClick]
  )

  const treeDepth = getTreeDepth(members)

  if (members.length === 0) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50 rounded-lg">
        <p>Pohon keluarga kosong</p>
      </div>
    )
  }

  return (
    <div className="w-full h-[calc(100vh-200px)] bg-white rounded-lg shadow overflow-hidden border border-gray-200">
      <ReactFlow
        nodes={nodes} // 💡 Menggunakan state dinamis kembali
        edges={edges} // 💡 Menggunakan state dinamis kembali
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{
          padding: 0.2,
          minZoom: 0.1,
          maxZoom: 2,
        }}
        minZoom={0.1}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#e5e7eb" />
        <Controls className="!bg-white !border-gray-200 !shadow-lg" showInteractive={false} />
        
        {/* ... Sisa Panel Info, Legend, dan Detail Anda di bawah tetap sama persis ... */}
      </ReactFlow>
    </div>
  )
}