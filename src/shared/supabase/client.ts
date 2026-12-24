import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

function initializeSupabase() {
  if (!url || !key?.startsWith('sb_publishable_')) return null

  try {
    return createClient<Database>(url, key)
  } catch {
    return null
  }
}

export const supabase = initializeSupabase()

export function getSupabase() {
  if (!supabase) throw new Error('Подключение к Supabase не настроено')
  return supabase
}
