import { Alert, Button, Paper, Stack, Text, Title } from '@mantine/core'
import { CircleAlert, LogOut } from 'lucide-react'
import { useState } from 'react'
import { signOut, useSession } from './session'
import classes from './auth.module.css'

export function SettingsPage() {
  const session = useSession()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(false)

  async function handleSignOut() {
    if (submitting) return

    setError(false)
    setSubmitting(true)
    try {
      await signOut()
    } catch {
      setError(true)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Stack gap="lg">
      <Title order={1}>Настройки</Title>
      <Paper component="section" bg="var(--wordly-surface)" radius="lg" p="lg" withBorder aria-labelledby="account-heading">
        <Stack align="flex-start" gap="md">
          <div>
            <Title id="account-heading" order={2}>Аккаунт</Title>
            {session?.user.email && <Text c="dimmed" size="sm">{session.user.email}</Text>}
          </div>
          {error && (
            <Alert
              className={classes.error}
              classNames={{ icon: classes.errorText, message: classes.errorText }}
              icon={<CircleAlert size={18} aria-hidden="true" />}
            >
              Не удалось завершить сеанс. Попробуй ещё раз.
            </Alert>
          )}
          <Button variant="outline" leftSection={<LogOut size={18} aria-hidden="true" />} loading={submitting} onClick={handleSignOut}>
            Выйти из аккаунта
          </Button>
        </Stack>
      </Paper>
    </Stack>
  )
}
