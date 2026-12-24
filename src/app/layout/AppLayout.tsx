import { Button } from '@mantine/core'
import { BookOpen, Layers, Plus, Settings } from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { WordEditorDialog } from '../../features/words/WordEditorDialog'
import type { WordEditorContext } from '../../features/words/wordEditorContext'
import type { Word } from '../../shared/supabase/database.types'
import { paths } from '../paths'
import { Brand } from './Brand'
import classes from './layout.module.css'

const sections = [
  { to: paths.training, label: 'Тренировка', Icon: Layers },
  { to: paths.dictionary, label: 'Словарь', Icon: BookOpen },
  { to: paths.settings, label: 'Настройки', Icon: Settings },
]

export function AppLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const [editor, setEditor] = useState<{ key: number; opened: boolean; word?: Word }>()
  const [wordsRevision, setWordsRevision] = useState(0)
  const [creationCount, setCreationCount] = useState(0)

  function openWordEditor(word?: Word) {
    setEditor((current) => ({ key: (current?.key ?? 0) + 1, opened: true, word }))
  }

  function closeWordEditor() {
    setEditor((current) => current && { ...current, opened: false })
  }

  function handleWordChange() {
    closeWordEditor()
    setWordsRevision((revision) => revision + 1)
    if (!editor?.word) setCreationCount((count) => count + 1)
    if (location.pathname !== paths.dictionary) void navigate(paths.dictionary)
  }

  return (
    <div className={classes.shell}>
      <a className={classes.skipLink} href="#main-content">К содержанию</a>
      <header className={classes.header}>
        <Brand />
        <NavLink to={paths.settings} className={classes.settingsLink} aria-label="Настройки">
          <Settings size={20} strokeWidth={1.8} aria-hidden="true" />
        </NavLink>
      </header>
      <nav className={classes.navigation} aria-label="Основная навигация">
        <div className={classes.desktopBrand}><Brand /></div>
        {sections.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} className={to === paths.settings ? `${classes.navLink} ${classes.desktopSettings}` : classes.navLink}>
            <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
        <Button className={classes.desktopAdd} leftSection={<Plus size={19} aria-hidden="true" />} onClick={() => openWordEditor()}>
          Добавить слово
        </Button>
        <button type="button" className={`${classes.navLink} ${classes.mobileAdd}`} onClick={() => openWordEditor()}>
          <Plus size={20} strokeWidth={1.8} aria-hidden="true" />
          Добавить
        </button>
      </nav>
      <main className={classes.content} id="main-content" tabIndex={-1}>
        <Outlet context={{ openWordEditor, wordsRevision, creationCount } satisfies WordEditorContext} />
      </main>
      {editor && (
        <WordEditorDialog
          key={editor.key}
          opened={editor.opened}
          word={editor.word}
          onClose={closeWordEditor}
          onChanged={handleWordChange}
        />
      )}
    </div>
  )
}

export function FocusLayout() {
  return <main className={classes.focusContent}><Outlet /></main>
}
