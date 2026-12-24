import { Alert, Anchor, Button, Stack, Text } from '@mantine/core'
import { isAuthError, isAuthRetryableFetchError } from '@supabase/supabase-js'
import { CircleAlert } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { StatusPanel } from '../../app/layout/StatusPanel'
import { paths } from '../../app/paths'
import { AuthEmailInput, AuthPasswordInput } from './AuthFields'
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
    <StatusPanel title="Авторизация">
      <form aria-busy={submitting} onSubmit={handleSubmit} onChange={() => setError(undefined)}>
        <Stack gap="md">
          <AuthEmailInput readOnly={submitting} />
          <AuthPasswordInput autoComplete="current-password" readOnly={submitting} />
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
          <Text size="sm" ta="center">
            Ещё нет аккаунта? <Anchor component={Link} to={paths.register} fw={600}>Зарегистрироваться</Anchor>
          </Text>
        </Stack>
      </form>
    </StatusPanel>
  )
}
