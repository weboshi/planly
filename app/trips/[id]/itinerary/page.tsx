'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useTrip, useItineraryEvents, useDeleteItineraryEvent } from '@/hooks/use-trips'
import { SidebarNav } from '@/components/sidebar-nav'
import { AddEventDialog } from '@/components/add-event-dialog'
import { Button } from '@/components/ui/button'
import { ArrowLeft, MapPin, Clock, Trash2 } from 'lucide-react'
import { format, isSameDay } from 'date-fns'
import Link from 'next/link'
import { ItineraryEvent, ItineraryCategory } from '@/types/database'

const categoryConfig: Record<ItineraryCategory, { emoji: string; color: string; bgColor: string }> = {
  food: { emoji: '🍽️', color: 'text-orange-600', bgColor: 'bg-orange-100' },
  sightseeing: { emoji: '📸', color: 'text-purple-600', bgColor: 'bg-purple-100' },
  travel: { emoji: '✈️', color: 'text-blue-600', bgColor: 'bg-blue-100' },
  accommodation: { emoji: '🏨', color: 'text-green-600', bgColor: 'bg-green-100' },
  activity: { emoji: '🎯', color: 'text-red-600', bgColor: 'bg-red-100' },
  entertainment: { emoji: '🎭', color: 'text-pink-600', bgColor: 'bg-pink-100' },
  shopping: { emoji: '🛍️', color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
  other: { emoji: '📌', color: 'text-gray-600', bgColor: 'bg-gray-100' },
}

export default function ItineraryPage() {
  const params = useParams()
  const router = useRouter()
  const supabase = createClient()
  const tripId = params.id as string
  const [userId, setUserId] = useState<string | undefined>()

  const { data: trip, isLoading: tripLoading } = useTrip(tripId)
  const { data: events, isLoading: eventsLoading } = useItineraryEvents(tripId)
  const deleteEvent = useDeleteItineraryEvent()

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

  if (tripLoading || eventsLoading || !userId) {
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

  // Group events by date
  const eventsByDate = events?.reduce((acc, event) => {
    const dateKey = format(new Date(event.start_time), 'yyyy-MM-dd')
    if (!acc[dateKey]) {
      acc[dateKey] = []
    }
    acc[dateKey].push(event)
    return acc
  }, {} as Record<string, ItineraryEvent[]>) || {}

  const sortedDates = Object.keys(eventsByDate).sort()

  const handleDelete = async (eventId: string) => {
    if (confirm('Are you sure you want to delete this event?')) {
      await deleteEvent.mutateAsync({ id: eventId, tripId })
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <SidebarNav tripId={tripId} />

      <div className="flex-1 flex flex-col">
        <header className="bg-white shrink-0">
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
                <p className="text-gray-600">Itinerary</p>
              </div>
              <AddEventDialog tripId={tripId} userId={userId} />
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8 overflow-y-auto">
          <div className="max-w-4xl mx-auto">
            {events?.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg">
                <p className="text-gray-500 mb-4">No events planned yet.</p>
                <p className="text-gray-400 text-sm">Add your first event to start building your itinerary!</p>
              </div>
            ) : (
              <div className="space-y-8">
                {sortedDates.map((dateKey) => {
                  const dayEvents = eventsByDate[dateKey]
                  const date = new Date(dateKey)

                  return (
                    <div key={dateKey}>
                      {/* Date Header */}
                      <div className="flex items-center gap-4 mb-6">
                        <div className="bg-blue-600 text-white rounded-lg px-4 py-2 text-center min-w-[80px]">
                          <div className="text-xs uppercase">{format(date, 'EEE')}</div>
                          <div className="text-2xl font-bold">{format(date, 'd')}</div>
                          <div className="text-xs">{format(date, 'MMM')}</div>
                        </div>
                        <div className="flex-1 h-px bg-gray-300" />
                      </div>

                      {/* Timeline */}
                      <div className="relative">
                        {/* Center line */}
                        <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-gray-200 -translate-x-1/2" />

                        {/* Events */}
                        <div className="space-y-6">
                          {dayEvents.map((event, index) => {
                            const isLeft = index % 2 === 0
                            const config = categoryConfig[event.category]

                            return (
                              <div key={event.id} className="relative flex items-start">
                                {/* Left side content */}
                                <div className={`w-[calc(50%-20px)] ${isLeft ? 'pr-4' : ''}`}>
                                  {isLeft && (
                                    <EventCard
                                      event={event}
                                      config={config}
                                      onDelete={() => handleDelete(event.id)}
                                    />
                                  )}
                                </div>

                                {/* Center dot */}
                                <div className="absolute left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-white border-4 border-gray-200 flex items-center justify-center z-10">
                                  <span className="text-lg">{config.emoji}</span>
                                </div>

                                {/* Right side content */}
                                <div className={`w-[calc(50%-20px)] ${!isLeft ? 'pl-4' : ''}`}>
                                  {!isLeft && (
                                    <EventCard
                                      event={event}
                                      config={config}
                                      onDelete={() => handleDelete(event.id)}
                                    />
                                  )}
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

function EventCard({
  event,
  config,
  onDelete,
}: {
  event: ItineraryEvent
  config: { emoji: string; color: string; bgColor: string }
  onDelete: () => void
}) {
  const startTime = format(new Date(event.start_time), 'h:mm a')
  const endTime = event.end_time ? format(new Date(event.end_time), 'h:mm a') : null

  return (
    <div className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow group">
      <div className="flex items-start gap-2">
        <div className="flex-1">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className="font-semibold text-gray-900">{event.title}</h3>
            <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${config.bgColor} ${config.color} shrink-0`}>
              <span>{config.emoji}</span>
              <span className="capitalize">{event.category}</span>
            </div>
          </div>
          <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
            <Clock className="h-3 w-3" />
            <span>{startTime}{endTime ? ` - ${endTime}` : ''}</span>
          </div>
          {event.location && (
            <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
              <MapPin className="h-3 w-3" />
              <span>{event.location}</span>
            </div>
          )}
          {event.description && (
            <p className="text-sm text-gray-600 mt-2">{event.description}</p>
          )}
        </div>
        <button
          onClick={onDelete}
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-50 rounded text-red-500"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
