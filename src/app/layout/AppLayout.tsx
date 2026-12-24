import { BookOpen, Layers, Settings } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { paths } from '../paths'
import { Brand } from './Brand'
import classes from './layout.module.css'

const sections = [
  { to: paths.training, label: 'Тренировка', Icon: Layers },
  { to: paths.dictionary, label: 'Словарь', Icon: BookOpen },
  { to: paths.settings, label: 'Настройки', Icon: Settings },
]

export function AppLayout() {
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
      </nav>
      <main className={classes.content} id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  )
}

export function FocusLayout() {
  return <main className={classes.focusContent}><Outlet /></main>
}
