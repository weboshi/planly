'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { Trip, Task, TripMember, PendingInvite, Message, Profile, ItineraryEvent } from '@/types/database'

const supabase = createClient()

// Trips hooks
export function useTrips(userId: string | undefined) {
  return useQuery({
    queryKey: ['trips', userId],
    queryFn: async () => {
      if (!userId) return []
      const { data, error } = await supabase
        .from('trip_members')
        .select('trip_id, trips(*)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data.map(item => item.trips).filter(Boolean) as Trip[]
    },
    enabled: !!userId,
  })
}

export function useTrip(tripId: string | undefined) {
  return useQuery({
    queryKey: ['trip', tripId],
    queryFn: async () => {
      if (!tripId) return null
      const { data, error } = await supabase
        .from('trips')
        .select('*')
        .eq('id', tripId)
        .single()
      
      if (error) throw error
      return data as Trip
    },
    enabled: !!tripId,
  })
}

export function useCreateTrip() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (trip: Omit<Trip, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('trips')
        .insert(trip)
        .select()
        .single()
      
      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['trips', data.user_id] })
    },
  })
}

export function useUpdateTrip() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Trip> & { id: string }) => {
      const { data, error } = await supabase
        .from('trips')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      
      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['trip', data.id] })
      queryClient.invalidateQueries({ queryKey: ['trips', data.user_id] })
    },
  })
}

export function useDeleteTrip() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ id, userId }: { id: string; userId: string }) => {
      const { error } = await supabase
        .from('trips')
        .delete()
        .eq('id', id)
      
      if (error) throw error
      return { id, userId }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['trips', data.userId] })
    },
  })
}

// Tasks hooks
export function useTasks(tripId: string | undefined) {
  return useQuery({
    queryKey: ['tasks', tripId],
    queryFn: async () => {
      if (!tripId) return []
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('trip_id', tripId)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      return data as Task[]
    },
    enabled: !!tripId,
  })
}

export function useCreateTask() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (task: Omit<Task, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('tasks')
        .insert(task)
        .select()
        .single()
      
      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', data.trip_id] })
    },
  })
}

export function useUpdateTask() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Task> & { id: string }) => {
      const { data, error } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      
      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', data.trip_id] })
    },
  })
}

export function useDeleteTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, tripId }: { id: string; tripId: string }) => {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id)

      if (error) throw error
      return { id, tripId }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', data.tripId] })
    },
  })
}

// Trip Members hooks
export function useTripMembers(tripId: string | undefined) {
  return useQuery({
    queryKey: ['trip-members', tripId],
    queryFn: async () => {
      if (!tripId) return []
      const { data, error } = await supabase
        .from('trip_members')
        .select('*')
        .eq('trip_id', tripId)
        .order('created_at', { ascending: true })

      if (error) throw error
      return data as TripMember[]
    },
    enabled: !!tripId,
  })
}

export function useAddTripMember() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (member: Omit<TripMember, 'id' | 'created_at'>) => {
      const { data, error } = await supabase
        .from('trip_members')
        .insert(member)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['trip-members', data.trip_id] })
    },
  })
}

export function useUpdateTripMember() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, tripId, ...updates }: Partial<TripMember> & { id: string; tripId: string }) => {
      const { data, error } = await supabase
        .from('trip_members')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return { data, tripId }
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['trip-members', result.tripId] })
    },
  })
}

export function useRemoveTripMember() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, tripId }: { id: string; tripId: string }) => {
      const { error } = await supabase
        .from('trip_members')
        .delete()
        .eq('id', id)

      if (error) throw error
      return { id, tripId }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['trip-members', data.tripId] })
    },
  })
}

// Pending Invites hooks
export function usePendingInvites(tripId: string | undefined) {
  return useQuery({
    queryKey: ['pending-invites', tripId],
    queryFn: async () => {
      if (!tripId) return []
      const { data, error } = await supabase
        .from('pending_invites')
        .select('*')
        .eq('trip_id', tripId)
        .eq('status', 'pending')
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false })

      if (error) throw error
      return data as PendingInvite[]
    },
    enabled: !!tripId,
  })
}

export function useCreateInvite() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (invite: Omit<PendingInvite, 'id' | 'created_at' | 'expires_at' | 'status'>) => {
      const { data, error } = await supabase
        .from('pending_invites')
        .insert(invite)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['pending-invites', data.trip_id] })
    },
  })
}

export function useDeleteInvite() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, tripId }: { id: string; tripId: string }) => {
      const { error } = await supabase
        .from('pending_invites')
        .delete()
        .eq('id', id)

      if (error) throw error
      return { id, tripId }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['pending-invites', data.tripId] })
    },
  })
}

// Messages hooks
export function useMessages(tripId: string | undefined) {
  return useQuery({
    queryKey: ['messages', tripId],
    queryFn: async () => {
      if (!tripId) return []
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('trip_id', tripId)
        .order('created_at', { ascending: true })

      if (error) throw error
      return data as Message[]
    },
    enabled: !!tripId,
    refetchInterval: 5000, // Poll every 5 seconds for new messages
  })
}

export function useSendMessage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (message: Omit<Message, 'id' | 'created_at'>) => {
      const { data, error } = await supabase
        .from('messages')
        .insert(message)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['messages', data.trip_id] })
    },
  })
}

export function useDeleteMessage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, tripId }: { id: string; tripId: string }) => {
      const { error } = await supabase
        .from('messages')
        .delete()
        .eq('id', id)

      if (error) throw error
      return { id, tripId }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['messages', data.tripId] })
    },
  })
}

// Profiles hooks
export function useProfiles(userIds: string[]) {
  return useQuery({
    queryKey: ['profiles', userIds],
    queryFn: async () => {
      if (userIds.length === 0) return []
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .in('id', userIds)

      if (error) throw error
      return data as Profile[]
    },
    enabled: userIds.length > 0,
  })
}

// Itinerary hooks
export function useItineraryEvents(tripId: string | undefined) {
  return useQuery({
    queryKey: ['itinerary-events', tripId],
    queryFn: async () => {
      if (!tripId) return []
      const { data, error } = await supabase
        .from('itinerary_events')
        .select('*')
        .eq('trip_id', tripId)
        .order('start_time', { ascending: true })

      if (error) throw error
      return data as ItineraryEvent[]
    },
    enabled: !!tripId,
  })
}

export function useCreateItineraryEvent() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (event: Omit<ItineraryEvent, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('itinerary_events')
        .insert(event)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['itinerary-events', data.trip_id] })
    },
  })
}

export function useUpdateItineraryEvent() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, tripId, ...updates }: Partial<ItineraryEvent> & { id: string; tripId: string }) => {
      const { data, error } = await supabase
        .from('itinerary_events')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return { data, tripId }
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['itinerary-events', result.tripId] })
    },
  })
}

export function useDeleteItineraryEvent() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, tripId }: { id: string; tripId: string }) => {
      const { error } = await supabase
        .from('itinerary_events')
        .delete()
        .eq('id', id)

      if (error) throw error
      return { id, tripId }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['itinerary-events', data.tripId] })
    },
  })
}
