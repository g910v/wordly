import { getSupabase } from '../../shared/supabase/client'
import type { ReviewDirection, TrainingMode, Word, WordProgress } from '../../shared/supabase/database.types'

export const defaultReviewLimit = 10
export const trainingTimeZone = 'Europe/Moscow'

type TrainingOptions = {
  mode: TrainingMode
  direction: ReviewDirection
  limit?: number
  signal?: AbortSignal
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
