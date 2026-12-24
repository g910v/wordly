import { ActionIcon, Alert, Button, Modal, Stack, Text, VisuallyHidden } from '@mantine/core'
import { Check, CircleAlert, RotateCw, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { paths } from '../../app/paths'
import { useTraining } from './trainingContext'
import type { TrainingSession } from './trainingContext'
import classes from './training.module.css'

type CardProps = {
  session: TrainingSession
  onAnswer: (correct: boolean) => Promise<void>
}

const ratingLabels = { remember: 'Помню', repeat: 'Нужно повторить' }

function TrainingCard({ session, onAnswer }: CardProps) {
  const [revealed, setRevealed] = useState(session.answer !== null)
  const card = useRef<HTMLButtonElement>(null)
  const { answer, settings, words, answered } = session
  const word = words[answered]
  const isEnglish = (settings.direction === 'en_to_ru') !== revealed
  const saving = answer?.status === 'saving'
  const canRate = revealed && answer === null

  useEffect(() => {
    if (window.matchMedia('(pointer: fine)').matches) card.current?.focus({ preventScroll: true })
  }, [])

  return (
    <Stack gap="md" aria-busy={saving}>
      <button
        ref={card}
        type="button"
        className={classes.flashcard}
        data-revealed={revealed || undefined}
        disabled={saving}
        onClick={() => setRevealed((value) => !value)}
      >
        <span className={classes.language}>{isEnglish ? 'English' : 'Русский'}</span>
        <span className={classes.cardWord} lang={isEnglish ? 'en' : 'ru'}>{isEnglish ? word.english : word.russian}</span>
        <span className={classes.flipHint}>
          <RotateCw size={17} strokeWidth={1.8} aria-hidden="true" />
          {revealed ? 'Показать слово' : 'Показать перевод'}
        </span>
      </button>
      <div className={classes.ratings} aria-label="Оценка ответа" role="group">
        <Button
          className={`${classes.rating} ${classes.incorrect}`}
          classNames={{ label: classes.ratingLabel }}
          disabled={!canRate}
          loading={saving && !answer.correct}
          leftSection={<X size={18} aria-hidden="true" />}
          onClick={() => void onAnswer(false)}
        >
          {ratingLabels.repeat}
        </Button>
        <Button
          className={`${classes.rating} ${classes.correct}`}
          disabled={!canRate}
          loading={saving && answer.correct}
          leftSection={<Check size={18} aria-hidden="true" />}
          onClick={() => void onAnswer(true)}
        >
          {ratingLabels.remember}
        </Button>
      </div>
      {answer?.status === 'failed' ? (
        <Alert className={classes.error} title="Не удалось сохранить ответ" icon={<CircleAlert size={18} aria-hidden="true" />}>
          <Text size="sm">Твоя оценка: «{answer.correct ? ratingLabels.remember : ratingLabels.repeat}».</Text>
          <Button mt="xs" variant="outline" onClick={() => void onAnswer(answer.correct)}>Повторить сохранение</Button>
        </Alert>
      ) : (
        <Text c="dimmed" size="xs" ta="center">
          {saving ? 'Сохраняем ответ…' : revealed ? 'Удалось вспомнить это слово?' : 'Сначала открой перевод.'}
        </Text>
      )}
    </Stack>
  )
}

export function TrainingSessionPage() {
  const { session, saveAnswer, clearSession } = useTraining()
  const [confirmExit, setConfirmExit] = useState(false)

  if (!session) return <Navigate to={paths.training} replace />
  if (session.answered >= session.words.length) return <Navigate to={paths.trainingResult} replace />

  const { answered, words } = session
  const saving = session.answer?.status === 'saving'

  return (
    <Stack gap="md">
      <VisuallyHidden component="h1">Карточки</VisuallyHidden>
      <header className={classes.sessionHeader}>
        <ActionIcon variant="subtle" aria-label="Выйти из тренировки" disabled={saving} onClick={() => setConfirmExit(true)}>
          <X size={21} strokeWidth={1.8} aria-hidden="true" />
        </ActionIcon>
        <Text fw={700} aria-live="polite">{answered + 1} из {words.length}</Text>
      </header>
      <div
        className={classes.progress}
        role="progressbar"
        aria-label="Прогресс тренировки"
        aria-valuemin={0}
        aria-valuemax={words.length}
        aria-valuenow={answered}
      >
        <div className={classes.progressFill} style={{ width: `${answered / words.length * 100}%` }} />
      </div>
      <TrainingCard key={`${session.id}:${answered}`} session={session} onAnswer={saveAnswer} />
      <Modal
        opened={confirmExit}
        onClose={() => setConfirmExit(false)}
        title="Выйти из тренировки?"
        closeButtonProps={{ 'aria-label': 'Закрыть' }}
        centered
        radius="xl"
      >
        <Stack gap="md">
          <Text size="sm">Уже сохранённые ответы будут учтены в следующих тренировках.</Text>
          <div className={classes.ratings}>
            <Button variant="outline" data-autofocus onClick={() => setConfirmExit(false)}>Продолжить</Button>
            <Button onClick={clearSession}>Выйти</Button>
          </div>
        </Stack>
      </Modal>
    </Stack>
  )
}
