import { Alert, Button, Paper, Radio, SegmentedControl, Skeleton, Stack, Text, Title } from '@mantine/core'
import { ArrowRight, CircleAlert, Plus, Repeat2, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import type { ReviewDirection } from '../../shared/supabase/database.types'
import type { WordEditorContext } from '../words/wordEditorContext'
import { getTrainingAvailability, reviewLimits } from './api'
import type { TrainingSettings } from './api'
import { useTraining } from './trainingContext'
import { useTrainingStart } from './useTrainingStart'
import classes from './training.module.css'

const directions = [
  { value: 'en_to_ru', label: 'EN → RU' },
  { value: 'ru_to_en', label: 'RU → EN' },
] satisfies Array<{ value: ReviewDirection; label: string }>

const segmentClasses = { root: classes.segment, indicator: classes.segmentIndicator, label: classes.segmentLabel }

export function TrainingSetupPage() {
  const { openWordEditor, wordsRevision } = useOutletContext<WordEditorContext>()
  const { settings, setSettings, session } = useTraining()
  const { start, status, reset } = useTrainingStart()
  const [availability, setAvailability] = useState<Awaited<ReturnType<typeof getTrainingAvailability>> | null>()
  const [reload, setReload] = useState(0)
  const loading = status === 'loading'

  useEffect(() => {
    let request: AbortController | undefined

    function loadAvailability() {
      request?.abort()
      const current = new AbortController()
      request = current
      void getTrainingAvailability(current.signal).then((counts) => {
        if (!current.signal.aborted) setAvailability(counts)
      }).catch(() => {
        if (!current.signal.aborted) setAvailability(null)
      })
    }

    loadAvailability()
    window.addEventListener('focus', loadAvailability)
    return () => {
      request?.abort()
      window.removeEventListener('focus', loadAvailability)
    }
  }, [wordsRevision, reload])

  function changeSettings(update: Partial<TrainingSettings>) {
    setSettings((current) => ({ ...current, ...update }))
    reset()
  }

  const available = availability?.[settings.mode]
  const emptyDictionary = availability?.today === 0 && availability.review === 0
  const saving = session?.answer?.status === 'saving'

  return (
    <Stack gap="lg">
      <header>
        <Title order={1}>Тренировка</Title>
        <Text c="dimmed" size="sm" mt={4}>Выбери, какие слова хочешь повторить.</Text>
      </header>
      <Radio.Group
        aria-label="Выбор слов для тренировки"
        value={settings.mode}
        onChange={(mode) => changeSettings({ mode: mode === 'review' ? 'review' : 'today' })}
      >
        <div className={classes.modes}>
          <Radio.Card className={classes.mode} value="today" disabled={loading}>
            <Radio.Indicator className={classes.modeIndicator} size="xs" />
            <span className={classes.modeIcon}><Sparkles size={21} strokeWidth={1.8} aria-hidden="true" /></span>
            <span className={classes.modeCopy}>
              <span className={classes.modeName}>Слова за сегодня</span>
              <span className={classes.modeDescription}>
                {availability ? `Добавлено сегодня: ${availability.today}` : 'Добавленные сегодня слова'}
              </span>
            </span>
          </Radio.Card>
          <Radio.Card className={classes.mode} value="review" disabled={loading}>
            <Radio.Indicator className={classes.modeIndicator} size="xs" />
            <span className={classes.modeIcon}><Repeat2 size={21} strokeWidth={1.8} aria-hidden="true" /></span>
            <span className={classes.modeCopy}>
              <span className={classes.modeName}>Повторение</span>
              <span className={classes.modeDescription}>Ранее добавленные слова</span>
            </span>
          </Radio.Card>
        </div>
      </Radio.Group>
      <Paper
        component="form"
        className={classes.setupPanel}
        radius="lg"
        withBorder
        aria-busy={loading}
        onSubmit={(event) => { event.preventDefault(); void start(settings) }}
      >
        <Stack gap="md">
          <div>
            <Text className={classes.fieldLabel} id="training-direction">Режим тренировки</Text>
            <SegmentedControl
              aria-labelledby="training-direction"
              classNames={segmentClasses}
              data={directions}
              value={settings.direction}
              onChange={(direction) => changeSettings({ direction })}
              disabled={loading}
              withItemsBorders={false}
              fullWidth
            />
          </div>
          {settings.mode === 'review' && (
            <div>
              <Text className={classes.fieldLabel} id="training-limit">Количество карточек</Text>
              <SegmentedControl
                aria-labelledby="training-limit"
                classNames={segmentClasses}
                data={reviewLimits.map((limit) => ({ value: limit, label: String(limit) }))}
                value={settings.limit}
                onChange={(limit) => changeSettings({ limit })}
                disabled={loading}
                withItemsBorders={false}
                fullWidth
              />
              {availability && <Text c="dimmed" size="sm" mt="xs">Доступно слов: {availability.review}</Text>}
            </div>
          )}
          {availability === undefined && (
            <div role="status" aria-label="Загрузка количества слов">
              <Skeleton height={16} width="45%" radius="sm" />
            </div>
          )}
          {availability === null && (
            <Alert className={classes.error} title="Не удалось проверить наличие слов" icon={<CircleAlert size={18} aria-hidden="true" />}>
              <Button type="button" variant="outline" mt="xs" onClick={() => { setAvailability(undefined); setReload((value) => value + 1) }}>
                Повторить
              </Button>
            </Alert>
          )}
          {available === 0 && (
            <Text c="dimmed" size="sm">
              {emptyDictionary ? 'Добавь первое слово в словарь, чтобы начать тренировку.' : settings.mode === 'today'
                ? 'Сегодня пока нет новых слов. Добавь слово или выбери «Повторение».'
                : 'Слова за предыдущие дни появятся здесь позже. Сегодняшние можно тренировать в первом режиме.'}
            </Text>
          )}
          {available === 0 && (settings.mode === 'today' || emptyDictionary) && (
            <Button type="button" variant="light" leftSection={<Plus size={18} aria-hidden="true" />} onClick={() => openWordEditor()}>
              Добавить слово
            </Button>
          )}
          {(status === 'failed' || status === 'empty') && (
            <Alert className={classes.error} icon={<CircleAlert size={18} aria-hidden="true" />}>
              {status === 'failed' ? 'Не удалось загрузить карточки. Попробуй начать ещё раз.' : 'В этом режиме сейчас нет доступных карточек.'}
            </Alert>
          )}
          {saving && <Text role="status" c="dimmed" size="sm">Сохраняем последний ответ.</Text>}
          <Button type="submit" loading={loading} disabled={!available || saving} rightSection={<ArrowRight size={18} aria-hidden="true" />}>
            Начать тренировку
          </Button>
        </Stack>
      </Paper>
    </Stack>
  )
}
