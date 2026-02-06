'use client'

import { useState } from 'react'
import { useAddTripMember, useCreateInvite } from '@/hooks/use-trips'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { UserPlus, Sparkles, Mail, CheckCircle, AlertCircle } from 'lucide-react'

interface InviteMemberDialogProps {
  tripId: string
  currentUserId: string
}

const funRoleSuggestions = [
  'Navigator',
  'Photographer',
  'Chef',
  'DJ',
  'Activity Planner',
  'Budget Manager',
  'Translator',
  'Historian',
  'Comedian',
  'Emergency Contact',
]

export function InviteMemberDialog({ tripId, currentUserId }: InviteMemberDialogProps) {
  const [open, setOpen] = useState(false)
  const [inviteType, setInviteType] = useState<'user-id' | 'email'>('email')
  const [userId, setUserId] = useState('')
  const [email, setEmail] = useState('')
  const [funRole, setFunRole] = useState('')
  const [status, setStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({ type: null, message: '' })
  const addMember = useAddTripMember()
  const createInvite = useCreateInvite()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus({ type: null, message: '' })

    try {
      if (inviteType === 'user-id') {
        // Add existing user directly
        if (!userId.trim()) return

        await addMember.mutateAsync({
          trip_id: tripId,
          user_id: userId.trim(),
          role: 'member',
          fun_role: funRole.trim() || null,
        })
        setStatus({ type: 'success', message: 'Member added successfully!' })
        setTimeout(() => {
          setUserId('')
          setEmail('')
          setFunRole('')
          setStatus({ type: null, message: '' })
          setOpen(false)
        }, 2000)
      } else {
        // Send email invite
        if (!email.trim()) return

        const inviteEmail = email.trim().toLowerCase()

        // Try to send invite via Edge Function
        try {
          const { data, error } = await supabase.functions.invoke('send-invite', {
            body: {
              email: inviteEmail,
              tripId: tripId,
              funRole: funRole.trim() || null,
              redirectUrl: `${window.location.origin}/trips/${tripId}/members`
            }
          })

          if (error) {
            console.log('Edge function error:', error)
            setStatus({ type: 'error', message: 'Failed to send invite. Please try again.' })
            return
          }

          // Check if user already exists (email_exists error from the function)
          if (data?.code === 'email_exists') {
            setStatus({
              type: 'error',
              message: 'This email is already registered. Ask them to log in, or use their User ID to add them directly.'
            })
            return
          }

          if (data?.error && data?.code !== 'email_exists') {
            console.log('Invite error:', data.error)
            // Still create pending invite even if email fails
          }

          // Create pending invite in database (only if user doesn't exist)
          await createInvite.mutateAsync({
            trip_id: tripId,
            email: inviteEmail,
            invited_by: currentUserId,
            fun_role: funRole.trim() || null,
          })

          setStatus({
            type: 'success',
            message: data?.success
              ? 'Invite sent! They\'ll receive an email to join.'
              : 'Invite created! They\'ll be added when they sign up with this email.'
          })

        } catch (emailError) {
          console.log('Email service not available:', emailError)
          // Fallback: create pending invite without email
          await createInvite.mutateAsync({
            trip_id: tripId,
            email: inviteEmail,
            invited_by: currentUserId,
            fun_role: funRole.trim() || null,
          })
          setStatus({
            type: 'success',
            message: 'Invite created! They\'ll be added when they sign up with this email.'
          })
        }

        setTimeout(() => {
          setUserId('')
          setEmail('')
          setFunRole('')
          setStatus({ type: null, message: '' })
          setOpen(false)
        }, 2500)
      }
    } catch (error) {
      console.error('Failed to add member or send invite:', error)
      setStatus({ type: 'error', message: 'Failed to process invite. Please try again.' })
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button onClick={() => setOpen(true)} className="gap-2">
        <UserPlus className="h-4 w-4" />
        Invite Member
      </Button>

      {open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold text-black mb-4 flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Invite Member
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Invite Type Selector */}
              <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setInviteType('email')}
                  className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    inviteType === 'email'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Mail className="h-4 w-4" />
                  Email Invite
                </button>
                <button
                  type="button"
                  onClick={() => setInviteType('user-id')}
                  className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    inviteType === 'user-id'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <UserPlus className="h-4 w-4" />
                  User ID
                </button>
              </div>

              {inviteType === 'email' ? (
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-black mb-2">
                    Email Address
                  </label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="friend@example.com"
                    required
                    className="text-black"
                  />
                  <p className="mt-2 text-sm text-gray-500">
                    If they don't have an account, they'll be invited to join!
                  </p>
                </div>
              ) : (
                <div>
                  <label htmlFor="userId" className="block text-sm font-medium text-black mb-2">
                    User ID
                  </label>
                  <Input
                    id="userId"
                    type="text"
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    placeholder="Enter user ID"
                    required
                    className="text-black"
                  />
                  <p className="mt-2 text-sm text-gray-500">
                    Enter the Supabase user ID of an existing member
                  </p>
                </div>
              )}

              <div>
                <label htmlFor="funRole" className="block text-sm font-medium text-black mb-2 flex items-center gap-1">
                  <Sparkles className="h-4 w-4 text-blue-500" />
                  Fun Role (Optional)
                </label>
                <Input
                  id="funRole"
                  type="text"
                  value={funRole}
                  onChange={(e) => setFunRole(e.target.value)}
                  placeholder="e.g., Navigator, Photographer, Chef..."
                  className="text-black"
                />
                <div className="mt-2 flex flex-wrap gap-2">
                  {funRoleSuggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => setFunRole(suggestion)}
                      className="px-2 py-1 text-xs bg-gray-100 hover:bg-blue-100 text-gray-700 hover:text-blue-700 rounded transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>

              {status.type && (
                <div className={`flex items-center gap-2 p-3 rounded-lg ${
                  status.type === 'success'
                    ? 'bg-green-50 text-green-800 border border-green-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}>
                  {status.type === 'success' ? (
                    <CheckCircle className="h-5 w-5" />
                  ) : (
                    <AlertCircle className="h-5 w-5" />
                  )}
                  <p className="text-sm font-medium">{status.message}</p>
                </div>
              )}

              <div className="flex gap-3 justify-end pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setOpen(false)
                    setUserId('')
                    setEmail('')
                    setFunRole('')
                    setStatus({ type: null, message: '' })
                  }}
                  disabled={addMember.isPending || createInvite.isPending}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={addMember.isPending || createInvite.isPending || status.type === 'success'}
                >
                  {addMember.isPending || createInvite.isPending ? 'Sending...' : 'Send Invite'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Dialog>
  )
}
