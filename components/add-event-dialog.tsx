'use client'

import { useState } from 'react'
import { useCreateItineraryEvent } from '@/hooks/use-trips'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog } from '@/components/ui/dialog'
import { Plus, MapPin, Clock, Tag, FileText } from 'lucide-react'
import { ItineraryCategory } from '@/types/database'

interface AddEventDialogProps {
  tripId: string
  userId: string
  defaultDate?: string
}

const categories: { value: ItineraryCategory; label: string; emoji: string }[] = [
  { value: 'food', label: 'Food & Dining', emoji: '🍽️' },
  { value: 'sightseeing', label: 'Sightseeing', emoji: '📸' },
  { value: 'travel', label: 'Travel', emoji: '✈️' },
  { value: 'accommodation', label: 'Accommodation', emoji: '🏨' },
  { value: 'activity', label: 'Activity', emoji: '🎯' },
  { value: 'entertainment', label: 'Entertainment', emoji: '🎭' },
  { value: 'shopping', label: 'Shopping', emoji: '🛍️' },
  { value: 'other', label: 'Other', emoji: '📌' },
]

export function AddEventDialog({ tripId, userId, defaultDate }: AddEventDialogProps) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [category, setCategory] = useState<ItineraryCategory>('activity')
  const [date, setDate] = useState(defaultDate || '')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')

  const createEvent = useCreateItineraryEvent()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !date || !startTime) return

    const startDateTime = new Date(`${date}T${startTime}`)
    const endDateTime = endTime ? new Date(`${date}T${endTime}`) : null

    await createEvent.mutateAsync({
      trip_id: tripId,
      title: title.trim(),
      description: description.trim() || null,
      location: location.trim() || null,
      category,
      start_time: startDateTime.toISOString(),
      end_time: endDateTime?.toISOString() || null,
      created_by: userId,
    })

    // Reset form
    setTitle('')
    setDescription('')
    setLocation('')
    setCategory('activity')
    setDate(defaultDate || '')
    setStartTime('')
    setEndTime('')
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button onClick={() => setOpen(true)} className="gap-2">
        <Plus className="h-4 w-4" />
        Add Event
      </Button>

      {open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-semibold text-black mb-4 flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Add Event
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-black mb-2">
                  Event Title *
                </label>
                <Input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Lunch at local restaurant"
                  required
                  className="text-black"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2 flex items-center gap-1">
                  <Tag className="h-4 w-4" />
                  Category *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => setCategory(cat.value)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        category === cat.value
                          ? 'bg-blue-100 text-blue-700 ring-2 ring-blue-500'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <span>{cat.emoji}</span>
                      <span>{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="date" className="block text-sm font-medium text-black mb-2 flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    Date *
                  </label>
                  <Input
                    id="date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="text-black"
                  />
                </div>
                <div>
                  <label htmlFor="startTime" className="block text-sm font-medium text-black mb-2">
                    Start Time *
                  </label>
                  <Input
                    id="startTime"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                    className="text-black"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="endTime" className="block text-sm font-medium text-black mb-2">
                  End Time (Optional)
                </label>
                <Input
                  id="endTime"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="text-black"
                />
              </div>

              <div>
                <label htmlFor="location" className="block text-sm font-medium text-black mb-2 flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  Location (Optional)
                </label>
                <Input
                  id="location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., 123 Main St, City"
                  className="text-black"
                />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-black mb-2 flex items-center gap-1">
                  <FileText className="h-4 w-4" />
                  Description (Optional)
                </label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add any notes or details..."
                  rows={3}
                  className="w-full px-3 py-2 border rounded-lg text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  disabled={createEvent.isPending}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={createEvent.isPending}>
                  {createEvent.isPending ? 'Adding...' : 'Add Event'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Dialog>
  )
}
