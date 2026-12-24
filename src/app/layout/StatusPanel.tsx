import { Paper, Stack, Title } from '@mantine/core'
import type { PropsWithChildren } from 'react'
import { Brand } from './Brand'
import classes from './layout.module.css'

export function StatusPanel({ title, children }: PropsWithChildren<{ title: string }>) {
  return (
    <main className={classes.statusLayout}>
      <Paper className={classes.statusPanel} radius="xl" p="xl" withBorder>
        <Stack align="flex-start" gap="md">
          <Brand />
          <Title order={1}>{title}</Title>
          {children && <div className={classes.statusDetails}>{children}</div>}
        </Stack>
      </Paper>
    </main>
  )
}
