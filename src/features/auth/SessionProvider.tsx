import { useEffect, useState } from 'react'
import type { PropsWithChildren } from 'react'
import type { Session } from '@supabase/supabase-js'
import { getSupabase } from '../../shared/supabase/client'
import { SessionContext } from './session'

export function SessionProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>()

  useEffect(() => {
    const { data: { subscription } } = getSupabase().auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  return <SessionContext value={session}>{children}</SessionContext>
}
