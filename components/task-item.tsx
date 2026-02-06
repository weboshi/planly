'use client'

import { Task } from '@/types/database'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Trash2, Calendar } from 'lucide-react'
import { useUpdateTask, useDeleteTask } from '@/hooks/use-trips'
import { format } from 'date-fns'

interface TaskItemProps {
  task: Task
}

const categoryColors = {
  accommodation: 'bg-purple-100 text-purple-800',
  transportation: 'bg-blue-100 text-blue-800',
  activity: 'bg-green-100 text-green-800',
  food: 'bg-orange-100 text-orange-800',
  other: 'bg-gray-100 text-gray-800',
}

export function TaskItem({ task }: TaskItemProps) {
  const updateTask = useUpdateTask()
  const deleteTask = useDeleteTask()

  const handleToggle = () => {
    updateTask.mutate({
      id: task.id,
      completed: !task.completed,
    })
  }

  const handleDelete = () => {
    deleteTask.mutate({
      id: task.id,
      tripId: task.trip_id,
    })
  }

  return (
    <div className="group flex items-start gap-3 p-4 rounded-lg border bg-white hover:bg-gray-50 transition-colors">
      <Checkbox
        checked={task.completed}
        onCheckedChange={handleToggle}
        className="mt-1"
      />
      
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <h4 className={`font-medium ${task.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
              {task.title}
            </h4>
            {task.description && (
              <p className="text-sm text-gray-600 mt-1">{task.description}</p>
            )}
          </div>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDelete}
            className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
          >
            <Trash2 className="h-4 w-4 text-red-600" />
          </Button>
        </div>
        
        <div className="flex items-center gap-2 mt-2">
          <span className={`text-xs px-2 py-1 rounded-full ${categoryColors[task.category]}`}>
            {task.category}
          </span>
          
          {task.due_date && (
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Calendar className="h-3 w-3" />
              {format(new Date(task.due_date), 'MMM dd')}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
