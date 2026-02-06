'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CheckSquare, MessageSquare, FileText, Users, MapPin, Plane } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SidebarNavProps {
  tripId: string
}

const navItems = [
  {
    title: 'Tasks',
    href: '',
    icon: CheckSquare,
  },
  {
    title: 'Messages',
    href: '/messages',
    icon: MessageSquare,
  },
  {
    title: 'Notes',
    href: '/notes',
    icon: FileText,
  },
  {
    title: 'Members',
    href: '/members',
    icon: Users,
  },
  {
    title: 'Itinerary',
    href: '/itinerary',
    icon: MapPin,
  },
]

export function SidebarNav({ tripId }: SidebarNavProps) {
  const pathname = usePathname()

  return (
    <nav className="w-64 bg-white border-r h-screen sticky top-0 flex flex-col">
      {/* Header section - matches the height of the main header */}
      <div className="p-6 border-b">
        <Link href="/" className="flex items-center gap-2 text-gray-900 hover:text-blue-600 transition-colors">
          <Plane className="h-6 w-6" />
          <span className="font-semibold">Trip Planner</span>
        </Link>
      </div>

      {/* Navigation items */}
      <div className="flex-1 p-4">
        <div className="space-y-1">
          {navItems.map((item) => {
            const href = `/trips/${tripId}${item.href}`
            const isActive = pathname === href
            const Icon = item.icon

            return (
              <Link
                key={item.href}
                href={href}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                )}
              >
                <Icon className="h-5 w-5" />
                {item.title}
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
