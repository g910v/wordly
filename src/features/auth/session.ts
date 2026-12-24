import { createContext, useContext } from 'react'
import type { Session } from '@supabase/supabase-js'
import { getSupabase } from '../../shared/supabase/client'

export const SessionContext = createContext<Session | null | undefined>(undefined)

export function useSession() {
  return useContext(SessionContext)
}

export async function signIn(email: string, password: string) {
  const { data, error } = await getSupabase().auth.signInWithPassword({ email, password })
  if (error) throw error
  return data.session
}

export async function register(email: string, password: string, emailRedirectTo: string) {
  const { data, error } = await getSupabase().auth.signUp({ email, password, options: { emailRedirectTo } })
  if (error) throw error
  return data.session
}

export async function signOut() {
  const { error } = await getSupabase().auth.signOut({ scope: 'local' })
  if (error) throw error
}
