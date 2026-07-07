//File: components/family/family%20tree/TreeView.tsx
'use client'

import { useState, useEffect } from 'react'
import { FamilyMember } from '@/types/family'
import FamilyNode from './FamilyNode'

interface TreeViewProps {
  members: FamilyMember[]
  onMemberClick?: (member: FamilyMember) => void
}

export default function TreeView({ members, onMemberClick }: TreeViewProps) {
  const [rootMembers, setRootMembers] = useState<FamilyMember[]>([])
  const [expandedMembers, setExpandedMembers] = useState<Set<string>>(new Set())

  useEffect(() => {
    // Organize members into tree structure
    const root = members.filter(m => !m.parent_code || m.parent_code === '1000000000000')
    setRootMembers(root)
  }, [members])

  const toggleExpand = (code: string) => {
    const newExpanded = new Set(expandedMembers)
    if (newExpanded.has(code)) {
      newExpanded.delete(code)
    } else {
      newExpanded.add(code)
    }
    setExpandedMembers(newExpanded)
  }

  const getChildren = (parentCode: string): FamilyMember[] => {
    return members.filter(m => m.parent_code === parentCode)
  }

  return (
    <div className="family-tree-container overflow-auto p-4">
      <div className="flex flex-col items-center">
        {rootMembers.map((member) => (
          <FamilyNode
            key={member.code}
            member={member}
            getChildren={getChildren}
            isExpanded={expandedMembers.has(member.code)}
            onToggle={toggleExpand}
            onClick={onMemberClick}
            level={0}
          />
        ))}
      </div>
    </div>
  )
}