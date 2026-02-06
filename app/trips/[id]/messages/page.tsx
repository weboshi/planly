'use client'

import { useEffect, useState, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useTrip, useMessages, useSendMessage, useTripMembers, useProfiles } from '@/hooks/use-trips'
import { SidebarNav } from '@/components/sidebar-nav'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Send } from 'lucide-react'
import { format } from 'date-fns'
import Link from 'next/link'

export default function MessagesPage() {
  const params = useParams()
  const router = useRouter()
  const supabase = createClient()
  const tripId = params.id as string
  const [userId, setUserId] = useState<string | undefined>()
  const [newMessage, setNewMessage] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const { data: trip, isLoading: tripLoading } = useTrip(tripId)
  const { data: messages, isLoading: messagesLoading } = useMessages(tripId)
  const { data: members } = useTripMembers(tripId)
  const sendMessage = useSendMessage()

  // Get unique user IDs from messages to fetch their profiles
  const messageUserIds = [...new Set(messages?.map(m => m.user_id) || [])]
  const { data: profiles } = useProfiles(messageUserIds)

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

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (tripLoading || messagesLoading || !userId) {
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

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim()) return

    await sendMessage.mutateAsync({
      trip_id: tripId,
      user_id: userId,
      content: newMessage.trim(),
    })
    setNewMessage('')
  }

  const getMemberInfo = (oddbedUserId: string) => {
    const profile = profiles?.find(p => p.id === oddbedUserId)
    const member = members?.find(m => m.user_id === oddbedUserId)
    const username = profile?.username || profile?.email?.split('@')[0] || `User ${oddbedUserId.slice(0, 6)}`
    const funRole = member?.fun_role
    const name = funRole ? `${username} (${funRole})` : username
    // Generate a consistent color based on user ID
    const colors = [
      'bg-red-500', 'bg-orange-500', 'bg-amber-500', 'bg-yellow-500',
      'bg-lime-500', 'bg-green-500', 'bg-emerald-500', 'bg-teal-500',
      'bg-cyan-500', 'bg-sky-500', 'bg-blue-500', 'bg-indigo-500',
      'bg-violet-500', 'bg-purple-500', 'bg-fuchsia-500', 'bg-pink-500',
    ]
    const colorIndex = oddbedUserId.charCodeAt(0) % colors.length
    return { name, color: colors[colorIndex], initial: username.charAt(0).toUpperCase() }
  }

  const formatMessageTime = (dateStr: string) => {
    const date = new Date(dateStr)
    const now = new Date()
    const isToday = date.toDateString() === now.toDateString()

    if (isToday) {
      return format(date, 'h:mm a')
    }
    return format(date, 'MMM d \'at\' h:mm a')
  }

  // Check if this message should show the header (name/avatar)
  // Hide if previous message is from same user within 5 minutes
  const shouldShowHeader = (index: number) => {
    if (index === 0) return true
    const currentMsg = messages![index]
    const prevMsg = messages![index - 1]
    if (currentMsg.user_id !== prevMsg.user_id) return true
    const timeDiff = new Date(currentMsg.created_at).getTime() - new Date(prevMsg.created_at).getTime()
    return timeDiff > 5 * 60 * 1000 // 5 minutes
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <SidebarNav tripId={tripId} />

      <div className="flex-1 flex flex-col h-screen">
        <header className="bg-white shrink-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <Link href="/">
              <Button variant="ghost" className="mb-4 gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Trips
              </Button>
            </Link>

            <div>
              <h1 className="text-3xl font-bold text-black mb-2">{trip.title}</h1>
              <p className="text-gray-600"># general</p>
            </div>
          </div>
        </header>

        {/* Messages container - Slack/Discord style */}
        <div className="flex-1 overflow-y-auto flex flex-col-reverse">
          <div className="px-4 sm:px-6 lg:px-8 py-4">
            <div className="max-w-4xl mx-auto">
              {messages?.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500">No messages yet. Start the conversation!</p>
                </div>
              ) : (
                messages?.map((message, index) => {
                  const { name, color, initial } = getMemberInfo(message.user_id)
                  const showHeader = shouldShowHeader(index)
                  const isOwnMessage = message.user_id === userId

                  return (
                    <div
                      key={message.id}
                      className={`group flex gap-3 hover:bg-gray-100 px-2 py-0.5 -mx-2 rounded ${
                        showHeader ? 'mt-4' : ''
                      }`}
                    >
                      {/* Avatar column */}
                      <div className="w-10 shrink-0">
                        {showHeader && (
                          <div className={`w-10 h-10 rounded-full ${color} flex items-center justify-center text-white font-semibold text-sm`}>
                            {initial}
                          </div>
                        )}
                      </div>

                      {/* Message content */}
                      <div className="flex-1 min-w-0">
                        {showHeader && (
                          <div className="flex items-baseline gap-2">
                            <span className={`font-semibold text-gray-900 ${isOwnMessage ? 'text-blue-600' : ''}`}>
                              {name}
                              {isOwnMessage && <span className="text-gray-400 font-normal text-xs ml-1">(you)</span>}
                            </span>
                            <span className="text-xs text-gray-400">
                              {formatMessageTime(message.created_at)}
                            </span>
                          </div>
                        )}
                        <p className="text-gray-800 break-words">{message.content}</p>
                      </div>

                      {/* Timestamp on hover for grouped messages */}
                      {!showHeader && (
                        <span className="text-xs text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity self-center">
                          {format(new Date(message.created_at), 'h:mm a')}
                        </span>
                      )}
                    </div>
                  )
                })
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>
        </div>

        {/* Message input - Slack style */}
        <div className="bg-white px-4 sm:px-6 lg:px-8 py-4 shrink-0">
          <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto">
            <div className="flex gap-2 bg-gray-100 rounded-lg px-4 py-2 focus-within:ring-2 focus-within:ring-blue-500">
              <input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Message #general"
                className="flex-1 outline-none bg-transparent text-gray-900 placeholder-gray-400"
                disabled={sendMessage.isPending}
              />
              <Button
                type="submit"
                size="sm"
                disabled={sendMessage.isPending || !newMessage.trim()}
                className="shrink-0"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
