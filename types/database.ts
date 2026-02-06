export interface Trip {
  id: string
  user_id: string
  title: string
  destination: string
  start_date: string | null
  end_date: string | null
  description: string | null
  created_at: string
  updated_at: string
}

export interface Task {
  id: string
  trip_id: string
  title: string
  description: string | null
  completed: boolean
  due_date: string | null
  category: 'accommodation' | 'transportation' | 'activity' | 'food' | 'other'
  created_at: string
  updated_at: string
}

export interface TripMember {
  id: string
  trip_id: string
  user_id: string
  role: 'owner' | 'member'
  fun_role: string | null
  created_at: string
}

export interface PendingInvite {
  id: string
  trip_id: string
  email: string
  invited_by: string
  fun_role: string | null
  status: 'pending' | 'accepted' | 'declined'
  created_at: string
  expires_at: string
}

export interface Message {
  id: string
  trip_id: string
  user_id: string
  content: string
  created_at: string
}

export interface Profile {
  id: string
  username: string | null
  email: string | null
  created_at: string
  updated_at: string
}

export type ItineraryCategory = 'food' | 'sightseeing' | 'travel' | 'accommodation' | 'activity' | 'entertainment' | 'shopping' | 'other'

export interface ItineraryEvent {
  id: string
  trip_id: string
  title: string
  description: string | null
  location: string | null
  category: ItineraryCategory
  start_time: string
  end_time: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}

export interface Database {
  public: {
    Tables: {
      trips: {
        Row: Trip
        Insert: Omit<Trip, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Trip, 'id' | 'created_at' | 'updated_at'>>
      }
      tasks: {
        Row: Task
        Insert: Omit<Task, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Task, 'id' | 'created_at' | 'updated_at'>>
      }
      trip_members: {
        Row: TripMember
        Insert: Omit<TripMember, 'id' | 'created_at'>
        Update: Partial<Omit<TripMember, 'id' | 'created_at'>>
      }
      pending_invites: {
        Row: PendingInvite
        Insert: Omit<PendingInvite, 'id' | 'created_at' | 'expires_at' | 'status'>
        Update: Partial<Omit<PendingInvite, 'id' | 'created_at' | 'expires_at'>>
      }
      messages: {
        Row: Message
        Insert: Omit<Message, 'id' | 'created_at'>
        Update: Partial<Omit<Message, 'id' | 'created_at'>>
      }
    }
  }
}
