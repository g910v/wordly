import { createContext, useContext } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import type { Word } from '../../shared/supabase/database.types'
import type { TrainingSettings } from './api'

export type TrainingSession = {
  id: number
  settings: TrainingSettings
  words: Word[]
  answered: number
  correct: number
  answer: { status: 'saving' | 'failed'; correct: boolean } | null
}

type TrainingContextValue = {
  settings: TrainingSettings
  setSettings: Dispatch<SetStateAction<TrainingSettings>>
  session: TrainingSession | null
  startSession: (settings: TrainingSettings, words: Word[]) => void
  clearSession: () => void
  saveAnswer: (correct: boolean) => Promise<void>
}

export const TrainingContext = createContext<TrainingContextValue | null>(null)

export function useTraining() {
  const training = useContext(TrainingContext)
  if (!training) throw new Error('Training routes require TrainingProvider')
  return training
}
