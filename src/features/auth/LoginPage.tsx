import { Alert, Button, PasswordInput, Stack, TextInput } from '@mantine/core'
import { isAuthError, isAuthRetryableFetchError } from '@supabase/supabase-js'
import { CircleAlert } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { StatusPanel } from '../../app/layout/StatusPanel'
import { signIn } from './session'
import classes from './auth.module.css'

function getLoginError(error: unknown) {
  if (isAuthRetryableFetchError(error)) {
    return 'Не удалось связаться с сервером. Проверь подключение и попробуй снова.'
  }

  if (isAuthError(error)) {
    if (error.status === 429) return 'Слишком много попыток входа. Попробуй чуть позже.'
    if (error.code === 'invalid_credentials') return 'Проверь email и пароль.'
    if (error.code === 'email_not_confirmed') return 'Подтверди email по ссылке из письма и попробуй снова.'
  }

  return 'Не удалось войти. Попробуй ещё раз.'
}

export function LoginPage() {
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string>()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')

    setError(undefined)
    setSubmitting(true)
    try {
      await signIn(email, password)
    } catch (error) {
      setError(getLoginError(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <StatusPanel title="Вход в Wordly">
      <form aria-busy={submitting} onSubmit={handleSubmit} onChange={() => setError(undefined)}>
        <Stack gap="md">
          <TextInput
            label="Email"
            name="email"
            type="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            size="md"
            required
            withAsterisk={false}
            readOnly={submitting}
          />
          <PasswordInput
            label="Пароль"
            name="password"
            autoComplete="current-password"
            size="md"
            required
            withAsterisk={false}
            readOnly={submitting}
            visible={passwordVisible}
            onVisibilityChange={setPasswordVisible}
            visibilityToggleFocusable
            visibilityToggleButtonProps={{ 'aria-label': passwordVisible ? 'Скрыть пароль' : 'Показать пароль' }}
            classNames={{ innerInput: classes.passwordInput }}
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
            {submitting ? 'Входим…' : 'Войти'}
          </Button>
        </Stack>
      </form>
    </StatusPanel>
  )
}
