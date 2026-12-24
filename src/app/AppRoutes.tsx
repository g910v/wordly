import { Anchor, Loader, Title } from '@mantine/core'
import { Link, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { LoginPage } from '../features/auth/LoginPage'
import { SettingsPage } from '../features/auth/SettingsPage'
import { useSession } from '../features/auth/session'
import { DictionaryPage } from '../features/words/DictionaryPage'
import { AppLayout, FocusLayout } from './layout/AppLayout'
import { StatusPanel } from './layout/StatusPanel'
import { paths } from './paths'

function AuthRoute({ requiresSession }: { requiresSession: boolean }) {
  const session = useSession()

  if (session === undefined) {
    return (
      <StatusPanel title="Загрузка Wordly">
        <Loader size="sm" aria-label="Проверяем сессию" />
      </StatusPanel>
    )
  }

  if (requiresSession && !session) return <Navigate to={paths.login} replace />
  if (!requiresSession && session) return <Navigate to={paths.training} replace />
  return <Outlet key={session?.user.id} />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route index element={<Navigate to={paths.training} replace />} />
      <Route element={<AuthRoute requiresSession={false} />}>
        <Route path={paths.login} element={<LoginPage />} />
      </Route>
      <Route element={<AuthRoute requiresSession />}>
        <Route element={<AppLayout />}>
          <Route path={paths.training} element={<Title order={1}>Тренировка</Title>} />
          <Route path={paths.dictionary} element={<DictionaryPage />} />
          <Route path={paths.settings} element={<SettingsPage />} />
        </Route>
        <Route element={<FocusLayout />}>
          <Route path={paths.trainingSession} element={<Title order={1}>Карточки</Title>} />
          <Route path={paths.trainingResult} element={<Title order={1}>Результат тренировки</Title>} />
        </Route>
      </Route>
      <Route path="*" element={
        <StatusPanel title="Страница не найдена">
          <Anchor component={Link} to={paths.training}>К тренировкам</Anchor>
        </StatusPanel>
      } />
    </Routes>
  )
}
