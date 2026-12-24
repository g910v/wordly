import { getSupabase } from '../../shared/supabase/client'
import type { Word, WordInput } from '../../shared/supabase/database.types'

type ListWordsOptions = {
  page?: number
  pageSize?: number
  search?: string
  signal?: AbortSignal
}

export async function listWords({ page = 1, pageSize = 25, search, signal }: ListWordsOptions = {}) {
  const offset = (page - 1) * pageSize
  const query = getSupabase()
    .from('words')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .range(offset, offset + pageSize - 1)

  const term = search?.trim()
  if (term) {
    // Escape the literal regex first, then the quoted PostgREST filter value.
    const pattern = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const filter = `"${pattern.replace(/["\\]/g, '\\$&')}"`
    query.or(`english.imatch.${filter},russian.imatch.${filter}`)
  }

  if (signal) query.abortSignal(signal)
  const { data, count } = await query.throwOnError()
  return { words: data, total: count ?? 0 }
}

export async function countWords(signal: AbortSignal) {
  const { count } = await getSupabase()
    .from('words')
    .select('id', { count: 'exact', head: true })
    .abortSignal(signal)
    .throwOnError()

  return count ?? 0
}

export async function createWord(word: WordInput) {
  const { data } = await getSupabase().from('words').insert(word).select().single().throwOnError()
  return data
}

export async function updateWord(id: Word['id'], word: WordInput) {
  const { data } = await getSupabase().from('words').update(word).eq('id', id).select().single().throwOnError()
  return data
}

export async function deleteWord(id: Word['id']) {
  await getSupabase().from('words').delete().eq('id', id).select('id').single().throwOnError()
}
