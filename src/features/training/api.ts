import { getSupabase } from '../../shared/supabase/client'
import type { ReviewDirection, TrainingMode, Word, WordProgress } from '../../shared/supabase/database.types'

export const defaultReviewLimit = 10
export const trainingTimeZone = 'Europe/Moscow'
export const reviewLimits = [10, 20, 40] as const

export type TrainingSettings = {
  mode: TrainingMode
  direction: ReviewDirection
  limit: number
}

type TrainingOptions = Omit<TrainingSettings, 'limit'> & {
  limit?: TrainingSettings['limit']
  signal?: AbortSignal
}

const moscowDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: trainingTimeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZoneName: 'longOffset',
})

export async function getTrainingAvailability(signal: AbortSignal) {
  const { year, month, day, timeZoneName } = Object.fromEntries(
    moscowDate.formatToParts(new Date()).map(({ type, value }) => [type, value]),
  )
  const midnight = new Date(`${year}-${month}-${day}T00:00:00${timeZoneName.slice(3)}`)
  const start = midnight.toISOString()
  const end = new Date(midnight.getTime() + 86_400_000).toISOString()
  const supabase = getSupabase()

  const [today, review] = await Promise.all([
    supabase.from('words').select('id', { count: 'exact', head: true })
      .gte('created_at', start).lt('created_at', end).abortSignal(signal).throwOnError(),
    supabase.from('words').select('id', { count: 'exact', head: true })
      .lt('created_at', start).abortSignal(signal).throwOnError(),
  ])

  return { today: today.count ?? 0, review: review.count ?? 0 }
}

export async function getTrainingWords({ mode, direction, limit = defaultReviewLimit, signal }: TrainingOptions) {
  const supabase = getSupabase()
  const args = { p_mode: mode, p_direction: direction, p_limit: limit, p_timezone: trainingTimeZone }

  if (mode === 'review') {
    const query = supabase.rpc('get_words_for_review', args)
    if (signal) query.abortSignal(signal)
    const { data } = await query.throwOnError()
    return data
  }

  // Today has no session limit, but the Data API limits rows per request.
  const words: Word[] = []
  const pageSize = 1000
  let afterId: Word['id'] | undefined

  while (true) {
    const query = supabase.rpc('get_words_for_review', args).order('id').limit(pageSize)
    if (afterId !== undefined) query.gt('id', afterId)
    if (signal) query.abortSignal(signal)
    const { data } = await query.throwOnError()
    const lastWord = data.at(-1)
    if (!lastWord) return words

    words.push(...data)
    afterId = lastWord.id
  }
}

export async function submitReview(wordId: Word['id'], direction: ReviewDirection, isCorrect: boolean) {
  const { data } = await getSupabase()
    .rpc('submit_review', { p_word_id: wordId, p_direction: direction, p_is_correct: isCorrect })
    .single<WordProgress>()
    .throwOnError()

  return data
}
