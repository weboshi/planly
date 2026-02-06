'use client'

import { useState } from 'react'
import { useTripMembers, useRemoveTripMember, useUpdateTripMember } from '@/hooks/use-trips'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { UserX, Crown, Pencil, Check, X } from 'lucide-react'

interface MembersListProps {
  tripId: string
  currentUserId: string
  isOwner: boolean
}

export function MembersList({ tripId, currentUserId, isOwner }: MembersListProps) {
  const { data: members, isLoading } = useTripMembers(tripId)
  const removeMember = useRemoveTripMember()
  const updateMember = useUpdateTripMember()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingFunRole, setEditingFunRole] = useState('')

  const handleRemoveMember = (memberId: string) => {
    if (confirm('Are you sure you want to remove this member?')) {
      removeMember.mutate({ id: memberId, tripId })
    }
  }

  const handleStartEdit = (member: any) => {
    setEditingId(member.id)
    setEditingFunRole(member.fun_role || '')
  }

  const handleSaveEdit = (memberId: string) => {
    updateMember.mutate(
      { id: memberId, tripId, fun_role: editingFunRole || null },
      {
        onSuccess: () => {
          setEditingId(null)
          setEditingFunRole('')
        },
      }
    )
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditingFunRole('')
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    )
  }

  if (!members || members.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No members found
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {members.map((member) => (
        <div
          key={member.id}
          className="flex items-center justify-between p-4 bg-white border rounded-lg hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-4 flex-1">
            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0">
              <span className="text-white font-semibold text-lg">
                {member.user_id.substring(0, 2).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <p className="font-semibold text-black text-lg">
                  {member.user_id === currentUserId ? 'You' : member.user_id.substring(0, 8)}
                </p>
                {member.role === 'owner' && (
                  <div className="flex items-center gap-1 px-2 py-0.5 bg-yellow-100 rounded-full">
                    <Crown className="h-3 w-3 text-yellow-700" />
                    <span className="text-xs font-medium text-yellow-700">Owner</span>
                  </div>
                )}
              </div>

              {editingId === member.id ? (
                <div className="flex items-center gap-2 mt-2">
                  <Input
                    value={editingFunRole}
                    onChange={(e) => setEditingFunRole(e.target.value)}
                    placeholder="Navigator, Photographer, Chef..."
                    className="h-8 text-sm"
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleSaveEdit(member.id)}
                    className="h-8 w-8 p-0"
                  >
                    <Check className="h-4 w-4 text-green-600" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleCancelEdit}
                    className="h-8 w-8 p-0"
                  >
                    <X className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  {member.fun_role ? (
                    <span className="text-sm text-blue-600 font-medium">
                      {member.fun_role}
                    </span>
                  ) : (
                    <span className="text-sm text-gray-400 italic">
                      No role assigned
                    </span>
                  )}
                  <button
                    onClick={() => handleStartEdit(member)}
                    className="text-gray-400 hover:text-blue-600 transition-colors"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {isOwner && member.user_id !== currentUserId && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleRemoveMember(member.id)}
              className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 ml-4"
            >
              <UserX className="h-4 w-4" />
              Remove
            </Button>
          )}
        </div>
      ))}
    </div>
  )
}
