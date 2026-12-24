import { Alert, Button, Stack, Text, Title } from '@mantine/core'
import { Check, CircleAlert } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { paths } from '../../app/paths'
import { useTraining } from './trainingContext'
import { useTrainingStart } from './useTrainingStart'
import classes from './training.module.css'

export function TrainingResultPage() {
  const { session, clearSession } = useTraining()
  const { start, status } = useTrainingStart({ replace: true })

  if (!session) return <Navigate to={paths.training} replace />
  if (session.answered < session.words.length) return <Navigate to={paths.trainingSession} replace />

  const { answered, correct, settings } = session
  const loading = status === 'loading'

  return (
    <Stack className={classes.result} gap="md" align="center" ta="center">
      <span className={classes.resultIcon}><Check size={31} strokeWidth={1.8} aria-hidden="true" /></span>
      <header>
        <Title order={1}>Тренировка завершена!</Title>
        <Text c="dimmed" size="sm" mt={4}>Слов за тренировку: {answered}.</Text>
      </header>
      <div className={classes.resultStats}>
        <div className={`${classes.resultStat} ${classes.correct}`}>
          <Text component="strong" fw={700}>{correct}</Text>
          <Text size="sm">Успешные ответы</Text>
        </div>
        <div className={`${classes.resultStat} ${classes.incorrect}`}>
          <Text component="strong" fw={700}>{answered - correct}</Text>
          <Text size="sm">Требуют повторения</Text>
        </div>
      </div>
      {(status === 'failed' || status === 'empty') && (
        <Alert className={classes.error} icon={<CircleAlert size={18} aria-hidden="true" />}>
          {status === 'failed' ? 'Не удалось загрузить новую тренировку. Попробуй ещё раз.' : 'В этом режиме сейчас нет доступных карточек.'}
        </Alert>
      )}
      <Stack gap="xs" w="100%">
        <Button loading={loading} onClick={() => void start(settings)}>Повторить ещё раз</Button>
        <Button variant="outline" disabled={loading} onClick={clearSession}>К тренировкам</Button>
      </Stack>
    </Stack>
  )
}
