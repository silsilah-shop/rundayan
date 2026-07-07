//File: components/family/FamilyTree/FamilyNode.tsx
'use client'

import { FamilyMember } from '@/types/family'
import { ChevronDown, ChevronRight } from 'lucide-react'

interface FamilyNodeProps {
  member: FamilyMember
  getChildren: (parentCode: string) => FamilyMember[]
  isExpanded: boolean
  onToggle: (code: string) => void
  onClick?: (member: FamilyMember) => void
  level: number
}

export default function FamilyNode({
  member,
  getChildren,
  isExpanded,
  onToggle,
  onClick,
  level
}: FamilyNodeProps) {
  const children = getChildren(member.code)
  const hasChildren = children.length > 0

  const getGenderColor = () => {
    return member.gender === 'pria' ? 'bg-blue-100 border-blue-500' : 'bg-pink-100 border-pink-500'
  }

  return (
    <div className="flex flex-col items-center relative">
      <div 
        className={`
          relative p-3 rounded-lg border-2 shadow-md cursor-pointer
          ${getGenderColor()} 
          hover:shadow-lg transition-all duration-200
          ${level === 0 ? 'bg-yellow-100 border-yellow-500' : ''}
        `}
        onClick={() => onClick?.(member)}
      >
        <div className="flex items-center gap-2">
          {hasChildren && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onToggle(member.code)
              }}
              className="p-1 hover:bg-gray-200 rounded-full transition-colors"
            >
              {isExpanded ? 
                <ChevronDown className="w-4 h-4" /> : 
                <ChevronRight className="w-4 h-4" />
              }
            </button>
          )}
          <div className="font-medium">{member.name}</div>
          <div className="text-xs text-gray-500">G{member.generation}</div>
        </div>
        {member.birth_date && (
          <div className="text-xs text-gray-600">
            {new Date(member.birth_date).getFullYear()}
            {member.death_date && ` - ${new Date(member.death_date).getFullYear()}`}
          </div>
        )}
      </div>

      {hasChildren && isExpanded && (
        <div className="flex justify-center gap-8 mt-4">
          {children.map((child, index) => (
            <div key={child.code} className="relative">
              {/* Garis penghubung */}
              {index === 0 && (
                <div className="absolute top-0 left-1/2 w-px h-4 bg-gray-400" />
              )}
              <div className="pt-4">
                <FamilyNode
                  member={child}
                  getChildren={getChildren}
                  isExpanded={isExpanded}
                  onToggle={onToggle}
                  onClick={onClick}
                  level={level + 1}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}