import { MantineProvider } from '@mantine/core'
import { BrowserRouter } from 'react-router-dom'
import { AppRoutes } from './app/AppRoutes'
import { StatusPanel } from './app/layout/StatusPanel'
import { theme, themeVariables } from './app/theme/theme'
import { SessionProvider } from './features/auth/SessionProvider'
import { supabase } from './shared/supabase/client'

function App() {
  return (
    <MantineProvider theme={theme} cssVariablesResolver={themeVariables} forceColorScheme="light">
      {supabase ? (
        <SessionProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </SessionProvider>
      ) : (
        <StatusPanel title="Подключение к Supabase">
          Укажи URL проекта и публичный ключ в файле <code>.env.local</code>, затем перезапусти приложение.
        </StatusPanel>
      )}
    </MantineProvider>
  )
}

export default App
