import { useRef, useState } from 'react'
import { Outlet } from 'react-router-dom'
import type { Word } from '../../shared/supabase/database.types'
import { defaultReviewLimit, submitReview } from './api'
import type { TrainingSettings } from './api'
import { TrainingContext } from './trainingContext'
import type { TrainingSession } from './trainingContext'

export function TrainingProvider() {
  const [settings, setSettings] = useState<TrainingSettings>({ mode: 'today', direction: 'en_to_ru', limit: defaultReviewLimit })
  const [session, setSession] = useState<TrainingSession | null>(null)
  const sessionId = useRef(0)
  const savingSession = useRef<number | null>(null)

  function startSession(options: TrainingSettings, words: Word[]) {
    sessionId.current += 1
    setSettings(options)
    setSession({ id: sessionId.current, settings: options, words, answered: 0, correct: 0, answer: null })
  }

  async function saveAnswer(correct: boolean) {
    if (!session || savingSession.current === session.id) return

    const word = session.words[session.answered]
    if (!word) return

    const { id, settings: { direction } } = session
    savingSession.current = id
    setSession((current) => current?.id === id ? { ...current, answer: { status: 'saving', correct } } : current)

    try {
      await submitReview(word.id, direction, correct)
      setSession((current) => current?.id === id ? {
        ...current,
        answered: current.answered + 1,
        correct: current.correct + Number(correct),
        answer: null,
      } : current)
    } catch {
      setSession((current) => current?.id === id ? { ...current, answer: { status: 'failed', correct } } : current)
    } finally {
      if (savingSession.current === id) savingSession.current = null
    }
  }

  return (
    <TrainingContext value={{ settings, setSettings, session, startSession, clearSession: () => setSession(null), saveAnswer }}>
      <Outlet />
    </TrainingContext>
  )
}
