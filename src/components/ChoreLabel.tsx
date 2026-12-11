// Prints a chore's name: translated for built-in chores, as typed for custom ones.
import { useTranslation } from 'react-i18next'
import { choreLabel } from '../chores'

export default function ChoreLabel({ taskName }: { taskName: string }) {
  const { t } = useTranslation()
  return <>{choreLabel(taskName, t)}</>
}
