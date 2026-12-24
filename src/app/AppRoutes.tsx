import { Anchor, Loader } from '@mantine/core'
import { Link, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { LoginPage } from '../features/auth/LoginPage'
import { RegisterPage } from '../features/auth/RegisterPage'
import { SettingsPage } from '../features/auth/SettingsPage'
import { useSession } from '../features/auth/session'
import { TrainingProvider } from '../features/training/TrainingProvider'
import { TrainingResultPage } from '../features/training/TrainingResultPage'
import { TrainingSessionPage } from '../features/training/TrainingSessionPage'
import { TrainingSetupPage } from '../features/training/TrainingSetupPage'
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
        <Route path={paths.register} element={<RegisterPage />} />
      </Route>
      <Route element={<AuthRoute requiresSession />}>
        <Route element={<TrainingProvider />}>
          <Route element={<AppLayout />}>
            <Route path={paths.training} element={<TrainingSetupPage />} />
            <Route path={paths.dictionary} element={<DictionaryPage />} />
            <Route path={paths.settings} element={<SettingsPage />} />
          </Route>
          <Route element={<FocusLayout />}>
            <Route path={paths.trainingSession} element={<TrainingSessionPage />} />
            <Route path={paths.trainingResult} element={<TrainingResultPage />} />
          </Route>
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
