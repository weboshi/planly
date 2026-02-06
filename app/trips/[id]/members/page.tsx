'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useTrip, useTripMembers } from '@/hooks/use-trips'
import { MembersList } from '@/components/members-list'
import { InviteMemberDialog } from '@/components/invite-member-dialog'
import { PendingInvitesList } from '@/components/pending-invites-list'
import { SidebarNav } from '@/components/sidebar-nav'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function MembersPage() {
  const params = useParams()
  const router = useRouter()
  const supabase = createClient()
  const tripId = params.id as string
  const [userId, setUserId] = useState<string | undefined>()

  const { data: trip, isLoading: tripLoading } = useTrip(tripId)
  const { data: members, isLoading: membersLoading } = useTripMembers(tripId)

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setUserId(user.id)
      } else {
        router.push('/login')
      }
    }
    getUser()
  }, [router, supabase.auth])

  if (tripLoading || membersLoading || !userId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    )
  }

  if (!trip) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-black mb-2">Trip not found</h2>
          <Link href="/">
            <Button>Go back home</Button>
          </Link>
        </div>
      </div>
    )
  }

  const isOwner = members?.some(m => m.user_id === userId && m.role === 'owner') || false

  const ownersCount = members?.filter(m => m.role === 'owner').length || 0
  const membersWithRoles = members?.filter(m => m.fun_role).length || 0

  return (
    <div className="min-h-screen bg-white flex">
      <SidebarNav tripId={tripId} />

      <div className="flex-1 flex flex-col">
        <header className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <Link href="/">
              <Button variant="ghost" className="mb-4 gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Trips
              </Button>
            </Link>

            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-black mb-2">{trip.title}</h1>
                <p className="text-gray-600">Manage your travel crew</p>
              </div>
              {isOwner && <InviteMemberDialog tripId={tripId} currentUserId={userId} />}
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
                <p className="text-sm text-blue-600 font-medium mb-1">Total Members</p>
                <p className="text-3xl font-bold text-blue-900">{members?.length || 0}</p>
              </div>
              <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-4 border border-yellow-200">
                <p className="text-sm text-yellow-600 font-medium mb-1">Owners</p>
                <p className="text-3xl font-bold text-yellow-900">{ownersCount}</p>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 border border-purple-200">
                <p className="text-sm text-purple-600 font-medium mb-1">Roles Assigned</p>
                <p className="text-3xl font-bold text-purple-900">{membersWithRoles}</p>
              </div>
            </div>

            <PendingInvitesList tripId={tripId} isOwner={isOwner} />

            <div className="mb-6">
              <h2 className="text-xl font-semibold text-black mb-2">Your Travel Crew</h2>
              <p className="text-gray-600">
                Click the pencil icon to assign fun roles to your team members!
              </p>
            </div>

            <MembersList tripId={tripId} currentUserId={userId} isOwner={isOwner} />
          </div>
        </main>
      </div>
    </div>
  )
}
