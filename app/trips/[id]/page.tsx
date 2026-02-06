'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useTrip, useTasks } from '@/hooks/use-trips'
import { TaskItem } from '@/components/task-item'
import { NewTaskDialog } from '@/components/new-task-dialog'
import { SidebarNav } from '@/components/sidebar-nav'
import { Button } from '@/components/ui/button'
import { ArrowLeft, MapPin, Calendar } from 'lucide-react'
import { format } from 'date-fns'
import Link from 'next/link'

export default function TripDetailPage() {
  const params = useParams()
  const router = useRouter()
  const supabase = createClient()
  const tripId = params.id as string
  const [userId, setUserId] = useState<string | undefined>()
  
  const { data: trip, isLoading: tripLoading } = useTrip(tripId)
  const { data: tasks, isLoading: tasksLoading } = useTasks(tripId)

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

  if (tripLoading || tasksLoading || !userId) {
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
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Trip not found</h2>
          <Link href="/">
            <Button>Go back home</Button>
          </Link>
        </div>
      </div>
    )
  }

  const completedTasks = tasks?.filter(t => t.completed).length || 0
  const totalTasks = tasks?.length || 0
  const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0

  const formatDate = (date: string | null) => {
    if (!date) return 'Not set'
    return format(new Date(date), 'MMM dd, yyyy')
  }

  const groupedTasks = tasks?.reduce((acc, task) => {
    if (!acc[task.category]) {
      acc[task.category] = []
    }
    acc[task.category].push(task)
    return acc
  }, {} as Record<string, typeof tasks>)

  return (
    <div className="min-h-screen bg-gray-50 flex">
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

            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900 mb-3">{trip.title}</h1>
                <div className="flex flex-wrap gap-4 text-gray-600">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    <span>{trip.destination}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>{formatDate(trip.start_date)} - {formatDate(trip.end_date)}</span>
                  </div>
                </div>
                {trip.description && (
                  <p className="text-gray-600 mt-3">{trip.description}</p>
                )}
              </div>
              <NewTaskDialog tripId={tripId} />
            </div>

            {totalTasks > 0 && (
              <div className="mt-6">
                <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                  <span>Progress</span>
                  <span>{completedTasks} of {totalTasks} tasks completed</span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8">
          <div className="max-w-4xl mx-auto">
            {totalTasks === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg border">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">No tasks yet</h2>
                <p className="text-gray-600 mb-6">Add your first task to start organizing this trip</p>
                <NewTaskDialog tripId={tripId} />
              </div>
            ) : (
              <div className="space-y-8">
                {Object.entries(groupedTasks || {}).map(([category, categoryTasks]) => (
                  <div key={category}>
                    <h2 className="text-lg font-semibold text-gray-900 mb-3 capitalize">
                      {category} ({categoryTasks.length})
                    </h2>
                    <div className="space-y-2">
                      {categoryTasks.map((task) => (
                        <TaskItem key={task.id} task={task} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
