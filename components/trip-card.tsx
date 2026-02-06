'use client'

import { Trip } from '@/types/database'
import { Button } from '@/components/ui/button'
import { MapPin, Calendar, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import Link from 'next/link'

interface TripCardProps {
  trip: Trip
  onDelete: (id: string) => void
}

export function TripCard({ trip, onDelete }: TripCardProps) {
  const formatDate = (date: string | null) => {
    if (!date) return 'Not set'
    return format(new Date(date), 'MMM dd, yyyy')
  }

  return (
    <div className="group relative border rounded-lg p-6 bg-white hover:shadow-lg transition-shadow">
      <Link href={`/trips/${trip.id}`}>
        <div className="space-y-3">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">{trip.title}</h3>
            <div className="flex items-center gap-2 mt-2 text-gray-600">
              <MapPin className="h-4 w-4" />
              <span className="text-sm">{trip.destination}</span>
            </div>
          </div>
          
          {trip.description && (
            <p className="text-sm text-gray-600 line-clamp-2">{trip.description}</p>
          )}
          
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Calendar className="h-4 w-4" />
            <span>
              {formatDate(trip.start_date)} - {formatDate(trip.end_date)}
            </span>
          </div>
        </div>
      </Link>
      
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={(e) => {
          e.preventDefault()
          onDelete(trip.id)
        }}
      >
        <Trash2 className="h-4 w-4 text-red-600" />
      </Button>
    </div>
  )
}
