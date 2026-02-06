'use client'

import { useState } from 'react'
import { usePendingInvites, useDeleteInvite } from '@/hooks/use-trips'
import { Button } from '@/components/ui/button'
import { Mail, X, Clock, AlertCircle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface PendingInvitesListProps {
  tripId: string
  isOwner: boolean
}

export function PendingInvitesList({ tripId, isOwner }: PendingInvitesListProps) {
  const { data: invites, isLoading } = usePendingInvites(tripId)
  const deleteInvite = useDeleteInvite()
  const [cancellingInvite, setCancellingInvite] = useState<{ id: string; email: string } | null>(null)

  const handleCancelClick = (inviteId: string, email: string) => {
    setCancellingInvite({ id: inviteId, email })
  }

  const confirmCancel = () => {
    if (cancellingInvite) {
      deleteInvite.mutate({ id: cancellingInvite.id, tripId })
      setCancellingInvite(null)
    }
  }

  if (isLoading) {
    return null
  }

  if (!invites || invites.length === 0) {
    return null
  }

  return (
    <div className="mb-6">
      <h3 className="text-lg font-semibold text-black mb-3 flex items-center gap-2">
        <Mail className="h-5 w-5 text-blue-600" />
        Pending Invitations ({invites.length})
      </h3>
      <div className="space-y-2">
        {invites.map((invite) => (
          <div
            key={invite.id}
            className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg"
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="h-10 w-10 rounded-full bg-blue-200 flex items-center justify-center flex-shrink-0">
                <Mail className="h-5 w-5 text-blue-700" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-black truncate">{invite.email}</p>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  {invite.fun_role && (
                    <span className="text-blue-600 font-medium">{invite.fun_role}</span>
                  )}
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Invited {formatDistanceToNow(new Date(invite.created_at), { addSuffix: true })}
                  </span>
                </div>
              </div>
            </div>

            {isOwner && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleCancelClick(invite.id, invite.email)}
                className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 ml-4"
              >
                <X className="h-4 w-4" />
                Cancel
              </Button>
            )}
          </div>
        ))}
      </div>
      <p className="text-sm text-gray-500 mt-2">
        These people will automatically join when they sign up with their invited email
      </p>

      {/* Confirmation Modal */}
      {cancellingInvite && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                <AlertCircle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-black">Cancel Invitation</h3>
                <p className="text-sm text-gray-600">Are you sure you want to cancel this invitation?</p>
              </div>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-6">
              <p className="text-sm text-gray-600">Invitation to:</p>
              <p className="font-medium text-black">{cancellingInvite.email}</p>
            </div>

            <div className="flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={() => setCancellingInvite(null)}
              >
                Keep Invitation
              </Button>
              <Button
                onClick={confirmCancel}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Yes, Cancel Invitation
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
