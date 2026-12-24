import { PasswordInput, TextInput } from '@mantine/core'
import type { PasswordInputProps } from '@mantine/core'
import { useState } from 'react'
import classes from './auth.module.css'

export function AuthEmailInput({ readOnly }: { readOnly: boolean }) {
  return (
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
      readOnly={readOnly}
    />
  )
}

export function AuthPasswordInput(props: PasswordInputProps) {
  const [visible, setVisible] = useState(false)

  return (
    <PasswordInput
      label="Пароль"
      name="password"
      size="md"
      required
      withAsterisk={false}
      visible={visible}
      onVisibilityChange={setVisible}
      visibilityToggleFocusable
      visibilityToggleButtonProps={{ 'aria-label': visible ? 'Скрыть пароль' : 'Показать пароль' }}
      classNames={{ innerInput: classes.passwordInput }}
      {...props}
    />
  )
}
