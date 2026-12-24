import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { paths } from '../../app/paths'
import { getTrainingWords } from './api'
import type { TrainingSettings } from './api'
import { useTraining } from './trainingContext'

type StartStatus = 'idle' | 'loading' | 'empty' | 'failed'

export function useTrainingStart({ replace = false } = {}) {
  const { startSession } = useTraining()
  const navigate = useNavigate()
  const [status, setStatus] = useState<StartStatus>('idle')
  const request = useRef<AbortController | null>(null)

  useEffect(() => () => request.current?.abort(), [])

  async function start(settings: TrainingSettings) {
    if (request.current) return

    const controller = new AbortController()
    request.current = controller
    setStatus('loading')

    try {
      const words = await getTrainingWords({ ...settings, signal: controller.signal })
      if (controller.signal.aborted) return

      if (!words.length) {
        setStatus('empty')
        return
      }

      startSession(settings, words)
      void navigate(paths.trainingSession, { replace })
    } catch {
      if (!controller.signal.aborted) setStatus('failed')
    } finally {
      request.current = null
    }
  }

  return { start, status, reset: () => setStatus('idle') }
}
