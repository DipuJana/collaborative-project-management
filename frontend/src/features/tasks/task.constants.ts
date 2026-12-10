import type { TaskPriority, TaskStatus } from './task.types'

export const TASK_STATUS_OPTIONS: Array<{ value: TaskStatus; label: string }> = [
  { value: 'TODO', label: 'Todo' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'DONE', label: 'Done' },
]

export const TASK_PRIORITY_OPTIONS: Array<{
  value: TaskPriority
  label: string
}> = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
]

export const KANBAN_COLUMNS: Array<{
  status: TaskStatus
  label: string
  dotClass: string
  badgeClass: string
}> = [
  {
    status: 'TODO',
    label: 'TODO',
    dotClass: 'bg-slate-400',
    badgeClass: 'bg-slate-100 text-slate-700',
  },
  {
    status: 'IN_PROGRESS',
    label: 'IN PROGRESS',
    dotClass: 'bg-indigo-500',
    badgeClass: 'bg-indigo-50 text-indigo-700',
  },
  {
    status: 'DONE',
    label: 'DONE',
    dotClass: 'bg-emerald-500',
    badgeClass: 'bg-emerald-50 text-emerald-700',
  },
]
