// Mirrors the deployed contract described in wordly-readme.md.
export type ReviewDirection = 'en_to_ru' | 'ru_to_en'
export type TrainingMode = 'today' | 'review'

export type Word = {
  id: number
  created_at: string
  english: string
  russian: string
  user_id: string
}

export type WordProgress = {
  id: number
  created_at: string
  word_id: number
  direction: ReviewDirection
  is_correct: boolean | null
  last_reviewed_at: string | null
  next_review_at: string | null
  correct_streak: number
  last_streak_increment_at: string | null
}

export type WordInput = Pick<Word, 'english' | 'russian'>

export type Database = {
  public: {
    Tables: {
      words: {
        Row: Word
        Insert: WordInput
        Update: Partial<WordInput>
        Relationships: []
      }
      word_progress: {
        Row: WordProgress
        Insert: never
        Update: never
        Relationships: [
          {
            foreignKeyName: 'word_progress_word_id_fkey'
            columns: ['word_id']
            isOneToOne: false
            referencedRelation: 'words'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: Record<never, never>
    Functions: {
      get_words_for_review: {
        Args: {
          p_mode: TrainingMode
          p_direction: ReviewDirection
          p_limit: number
          p_timezone?: string
        }
        Returns: Word[]
      }
      submit_review: {
        Args: {
          p_word_id: number
          p_direction: ReviewDirection
          p_is_correct: boolean
        }
        Returns: WordProgress
      }
    }
    Enums: Record<never, never>
    CompositeTypes: Record<never, never>
  }
}
