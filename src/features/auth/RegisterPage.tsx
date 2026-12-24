import { Alert, Anchor, Button, Stack, Text } from '@mantine/core'
import { isAuthError, isAuthRetryableFetchError } from '@supabase/supabase-js'
import { CircleAlert } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { StatusPanel } from '../../app/layout/StatusPanel'
import { paths } from '../../app/paths'
import { AuthEmailInput, AuthPasswordInput } from './AuthFields'
import { register } from './session'
import classes from './auth.module.css'

const minimumPasswordLength = 6

function getRegistrationError(error: unknown) {
  if (isAuthRetryableFetchError(error)) {
    return 'Не удалось связаться с сервером. Проверь подключение и попробуй снова.'
  }

  if (isAuthError(error)) {
    if (error.status === 429) return 'Слишком много попыток. Попробуй чуть позже.'

    switch (error.code) {
      case 'weak_password':
        return 'Пароль не прошёл проверку. Попробуй более длинный пароль с буквами и цифрами.'
      case 'user_already_exists':
      case 'email_exists':
        return 'С этим email уже есть аккаунт. Попробуй войти.'
      case 'signup_disabled':
      case 'email_provider_disabled':
        return 'Регистрация по email сейчас недоступна.'
      case 'email_address_invalid':
        return 'Проверь, правильно ли указан email.'
    }
  }

  return 'Не удалось зарегистрироваться. Попробуй ещё раз.'
}

export function RegisterPage() {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string>()
  const [mismatch, setMismatch] = useState(false)
  const [confirmationEmail, setConfirmationEmail] = useState<string>()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const form = event.currentTarget
    const values = new FormData(form)
    const email = String(values.get('email') ?? '').trim()
    const password = String(values.get('password') ?? '')

    setError(undefined)
    if (password !== values.get('passwordConfirmation')) {
      setMismatch(true)
      const field = form.elements.namedItem('passwordConfirmation')
      if (field instanceof HTMLInputElement) field.focus()
      return
    }

    setMismatch(false)
    setSubmitting(true)
    try {
      const emailRedirectTo = new URL(paths.login, window.location.origin).href
      const session = await register(email, password, emailRedirectTo)
      if (!session) setConfirmationEmail(email)
    } catch (error) {
      setError(getRegistrationError(error))
    } finally {
      setSubmitting(false)
    }
  }

  if (confirmationEmail) {
    return (
      <StatusPanel title="Подтверди email">
        <Stack gap="md">
          <Text size="sm" role="status">Проверь почту <strong>{confirmationEmail}</strong> и перейди по ссылке из письма.</Text>
          <Button component={Link} to={paths.login} variant="outline">Перейти ко входу</Button>
        </Stack>
      </StatusPanel>
    )
  }

  return (
    <StatusPanel title="Регистрация">
      <form aria-busy={submitting} onSubmit={handleSubmit} onChange={() => { setError(undefined); setMismatch(false) }}>
        <Stack gap="md">
          <AuthEmailInput readOnly={submitting} />
          <AuthPasswordInput
            autoComplete="new-password"
            minLength={minimumPasswordLength}
            description={`Не менее ${minimumPasswordLength} символов`}
            readOnly={submitting}
          />
          <AuthPasswordInput
            label="Повтори пароль"
            name="passwordConfirmation"
            autoComplete="new-password"
            error={mismatch ? 'Пароли не совпадают' : undefined}
            readOnly={submitting}
          />
          {error && (
            <Alert
              className={classes.error}
              classNames={{ icon: classes.errorText, message: classes.errorText }}
              icon={<CircleAlert size={18} aria-hidden="true" />}
            >
              {error}
            </Alert>
          )}
          <Button type="submit" size="md" loading={submitting}>
            {submitting ? 'Создаём аккаунт…' : 'Зарегистрироваться'}
          </Button>
          <Text size="sm" ta="center">
            Уже есть аккаунт? <Anchor component={Link} to={paths.login} fw={600}>Войти</Anchor>
          </Text>
        </Stack>
      </form>
    </StatusPanel>
  )
}
