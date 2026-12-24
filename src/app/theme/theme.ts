import { ActionIcon, Button, createTheme, Input, Paper } from '@mantine/core'
import type { CSSVariablesResolver, MantineColorsTuple } from '@mantine/core'
import classes from './theme.module.css'

const dustyLilac: MantineColorsTuple = [
  '#f8f5fc', '#f2eff5', '#e7dfef', '#dcd5e5', '#b8abc8',
  '#89749f', '#715c88', '#5d4973', '#4b395e', '#392d49',
]

export const theme = createTheme({
  colors: { dustyLilac },
  primaryColor: 'dustyLilac',
  primaryShade: 6,
  fontFamily: 'var(--wordly-font)',
  headings: {
    fontFamily: 'var(--wordly-font)',
    fontWeight: '700',
    sizes: {
      h1: { fontSize: 'var(--wordly-font-title)', lineHeight: '1.2' },
      h2: { fontSize: '1.125rem', lineHeight: '1.35' },
    },
  },
  defaultRadius: 'md',
  radius: { xs: '6px', sm: '9px', md: 'var(--wordly-radius-control)', lg: 'var(--wordly-radius-panel)', xl: 'var(--wordly-radius-dialog)' },
  components: {
    Button: Button.extend({ styles: { root: { minHeight: 'var(--wordly-touch-target)' } } }),
    ActionIcon: ActionIcon.extend({ defaultProps: { size: 'var(--wordly-touch-target)' } }),
    Input: Input.extend({
      classNames: { wrapper: classes.inputWrapper, input: classes.input },
    }),
    Paper: Paper.extend({ styles: { root: { '--paper-border-color': 'var(--wordly-border)' } } }),
  },
})

export const themeVariables: CSSVariablesResolver = () => ({
  variables: {},
  light: {
    '--mantine-color-body': 'var(--wordly-bg)',
    '--mantine-color-text': 'var(--wordly-text)',
    '--mantine-color-dimmed': 'var(--wordly-text-secondary)',
    '--mantine-color-error': 'var(--wordly-error)',
  },
  dark: {},
})
