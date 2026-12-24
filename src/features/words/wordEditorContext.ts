import type { Word } from '../../shared/supabase/database.types'

export type WordEditorContext = {
  openWordEditor: (word?: Word) => void
  wordsRevision: number
  creationCount: number
}
