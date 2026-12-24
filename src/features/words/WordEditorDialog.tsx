import { Alert, Button, Drawer, Modal, Stack, Text, TextInput } from '@mantine/core'
import { useMediaQuery, useReducedMotion } from '@mantine/hooks'
import { CircleAlert, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { Word } from '../../shared/supabase/database.types'
import { createWord, deleteWord, updateWord } from './api'
import classes from './words.module.css'

type Props = {
  opened: boolean
  word?: Word
  onClose: () => void
  onChanged: () => void
}

export function WordEditorDialog({ opened, word, onClose, onChanged }: Props) {
  const isMobile = useMediaQuery('(max-width: 47.99em)', undefined, { getInitialValueInEffect: false })
  const reducedMotion = useReducedMotion()
  const [drawerReady, setDrawerReady] = useState(false)
  const [english, setEnglish] = useState(word?.english ?? '')
  const [russian, setRussian] = useState(word?.russian ?? '')
  const [showValidation, setShowValidation] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string>()

  useEffect(() => {
    if (!isMobile) return

    // Let the portal mount with the drawer closed before starting the transition.
    const frame = requestAnimationFrame(() => setDrawerReady(true))
    return () => cancelAnimationFrame(frame)
  }, [isMobile])

  const draft = { english: english.trim(), russian: russian.trim() }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    setShowValidation(true)
    if (!draft.english || !draft.russian) {
      const field = event.currentTarget.elements.namedItem(draft.english ? 'russian' : 'english')
      if (field instanceof HTMLInputElement) field.focus()
      return
    }

    setError(undefined)
    setPending(true)
    try {
      if (word) await updateWord(word.id, draft)
      else await createWord(draft)
      onChanged()
    } catch {
      setError('Не удалось сохранить слово. Попробуй ещё раз.')
    } finally {
      setPending(false)
    }
  }

  async function handleDelete() {
    if (!word || pending) return

    setError(undefined)
    setPending(true)
    try {
      await deleteWord(word.id)
      onChanged()
    } catch {
      setError('Не удалось удалить слово. Попробуй ещё раз.')
    } finally {
      setPending(false)
    }
  }

  function showConfirmation(next: boolean) {
    setError(undefined)
    setConfirming(next)
  }

  const dialogProps = {
    opened,
    onClose: confirming ? () => showConfirmation(false) : onClose,
    title: confirming ? 'Удалить слово?' : word ? 'Редактировать слово' : 'Добавить слово',
    padding: 'lg',
    closeOnClickOutside: false,
    closeOnEscape: !pending,
    withCloseButton: !pending,
    closeButtonProps: { 'aria-label': 'Закрыть' },
    overlayProps: { opacity: 0.28 },
  }

  const feedback = error && (
    <Alert className={classes.error} role="alert" icon={<CircleAlert size={18} aria-hidden="true" />}>
      {error}
    </Alert>
  )

  const body = confirming && word ? (
    <Stack gap="md" aria-busy={pending}>
      <Text size="sm">Слово «{word.english}» и его прогресс будут удалены.</Text>
      {feedback}
      <div className={classes.dialogActions}>
        <Button type="button" variant="outline" disabled={pending} autoFocus onClick={() => showConfirmation(false)}>
          Отмена
        </Button>
        <Button type="button" className={classes.confirmDelete} loading={pending} onClick={handleDelete}>
          Удалить
        </Button>
      </div>
    </Stack>
  ) : (
    <form noValidate onSubmit={handleSave} aria-busy={pending}>
      <Stack gap="md">
        <TextInput
          name="english"
          label="Английское слово"
          placeholder="Например, discover"
          value={english}
          onChange={(event) => setEnglish(event.currentTarget.value)}
          error={showValidation && !draft.english ? 'Введи английское слово' : undefined}
          data-autofocus={isMobile ? undefined : true}
          readOnly={pending}
          withAsterisk={false}
          autoComplete="off"
          required
        />
        <TextInput
          name="russian"
          label="Перевод на русский"
          placeholder="Например, открывать"
          value={russian}
          onChange={(event) => setRussian(event.currentTarget.value)}
          error={showValidation && !draft.russian ? 'Введи перевод' : undefined}
          readOnly={pending}
          withAsterisk={false}
          autoComplete="off"
          required
        />
        {feedback}
        <div className={classes.dialogActions}>
          <Button type="button" variant="outline" disabled={pending} onClick={onClose}>Отмена</Button>
          <Button type="submit" loading={pending}>Сохранить</Button>
        </div>
        {word && (
          <Button
            type="button"
            className={classes.deleteAction}
            variant="subtle"
            leftSection={<Trash2 size={17} aria-hidden="true" />}
            disabled={pending}
            onClick={() => showConfirmation(true)}
          >
            Удалить слово
          </Button>
        )}
      </Stack>
    </form>
  )

  return isMobile ? (
    <Drawer
      {...dialogProps}
      opened={opened && drawerReady}
      position="bottom"
      size="50dvh"
      overlayProps={{ backgroundOpacity: 0.17 }}
      transitionProps={{ duration: reducedMotion ? 0 : 420, timingFunction: 'cubic-bezier(0.35, 0, 0.2, 1)' }}
      classNames={{ content: classes.drawer, body: classes.drawerBody, title: classes.dialogTitle }}
    >
      {body}
    </Drawer>
  ) : (
    <Modal {...dialogProps} centered size="27.5rem" radius="xl" classNames={{ title: classes.dialogTitle }}>
      {body}
    </Modal>
  )
}
