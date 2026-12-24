import { ActionIcon, Button, createTheme, Input, Paper } from '@mantine/core'
import type { CSSVariablesResolver, MantineColorsTuple } from '@mantine/core'
import classes from './theme.module.css'

const electricIndigo: MantineColorsTuple = [
  '#f4f4ff', '#ebebff', '#e1e2ff', '#d8d9f3', '#adadf2',
  '#7b78e8', '#5854d8', '#4844bc', '#393699', '#2d2b78',
]

export const theme = createTheme({
  colors: { electricIndigo },
  primaryColor: 'electricIndigo',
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
