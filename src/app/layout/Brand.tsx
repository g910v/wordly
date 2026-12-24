import { Layers } from 'lucide-react'
import classes from './layout.module.css'

export function Brand() {
  return (
    <span className={classes.brand} aria-label="Wordly">
      <span className={classes.brandIcon}>
        <Layers size={20} strokeWidth={1.8} aria-hidden="true" />
      </span>
      wordly.
    </span>
  )
}
