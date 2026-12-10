import { useMemo, useState } from 'react'
import { useOutletContext, useParams } from 'react-router-dom'
import {
  Calendar,
  FilterX,
  Plus,
  Search,
  User as UserIcon,
} from 'lucide-react'
import type { ProjectContextType } from '../layouts/ProjectLayout'
import type { ProjectMember } from '../features/members/member.types'
import { updateTask } from '../features/tasks/task.service'
import type { Task, TaskPriority, TaskStatus } from '../features/tasks/task.types'
import {
  KANBAN_COLUMNS,
  TASK_STATUS_OPTIONS,
} from '../features/tasks/task.constants'
import { CreateTaskModal } from '../features/tasks/CreateTaskModal'
import { TaskDetailModal } from '../features/tasks/TaskDetailModal'
import { Button } from '../components/ui/Button'
import { PriorityBadge } from '../components/ui/Badge'
import { Avatar } from '../components/ui/Avatar'
import { SkeletonCard } from '../components/ui/Skeleton'
import { ApiError } from '../services/apiClient'

function isTaskOverdue(task: Task): boolean {
  if (!task.dueDate || task.status === 'DONE') return false
  const todayStr = new Date().toISOString().slice(0, 10)
  return task.dueDate < todayStr
}

function formatShortDate(dueDate: string): string {
  try {
    const todayStr = new Date().toISOString().slice(0, 10)
    if (dueDate === todayStr) return 'Today'
    return new Date(`${dueDate}T00:00:00`).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return dueDate
  }
}

export default function ProjectTasksPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const { members, tasks, loading, reload } =
    useOutletContext<ProjectContextType>()

  const [optimisticStatuses, setOptimisticStatuses] = useState<
    Record<string, TaskStatus>
  >({})
  const [searchQuery, setSearchQuery] = useState('')
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | TaskPriority>('ALL')
  const [assigneeFilter, setAssigneeFilter] = useState<string>('ALL')

  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [createDefaultStatus, setCreateDefaultStatus] =
    useState<TaskStatus>('TODO')
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)

  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null)
  const [dragOverStatus, setDragOverStatus] = useState<TaskStatus | null>(null)
  const [statusError, setStatusError] = useState<string | null>(null)
  const [updatingTaskIds, setUpdatingTaskIds] = useState<Set<string>>(new Set())

  const displayTasks = useMemo(() => {
    return tasks.map((task) => {
      const override = optimisticStatuses[task.id]
      return override ? { ...task, status: override } : task
    })
  }, [tasks, optimisticStatuses])

  const memberMap = useMemo(() => {
    const map = new Map<string, ProjectMember>()
    for (const member of members) {
      map.set(member.userId, member)
    }
    return map
  }, [members])

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return displayTasks.filter((task) => {
      if (priorityFilter !== 'ALL' && task.priority !== priorityFilter) {
        return false
      }
      if (assigneeFilter === 'UNASSIGNED' && task.assignedTo !== null) {
        return false
      }
      if (
        assigneeFilter !== 'ALL' &&
        assigneeFilter !== 'UNASSIGNED' &&
        task.assignedTo !== assigneeFilter
      ) {
        return false
      }
      if (q) {
        const matchesTitle = task.title.toLowerCase().includes(q)
        const matchesDesc = (task.description ?? '').toLowerCase().includes(q)
        if (!matchesTitle && !matchesDesc) return false
      }
      return true
    })
  }, [displayTasks, searchQuery, priorityFilter, assigneeFilter])

  const tasksByStatus = useMemo(() => {
    const grouped: Record<TaskStatus, Task[]> = {
      TODO: [],
      IN_PROGRESS: [],
      DONE: [],
    }
    for (const task of filteredTasks) {
      grouped[task.status].push(task)
    }
    return grouped
  }, [filteredTasks])

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    priorityFilter !== 'ALL' ||
    assigneeFilter !== 'ALL'

  function clearFilters() {
    setSearchQuery('')
    setPriorityFilter('ALL')
    setAssigneeFilter('ALL')
  }

  function openCreateForStatus(status: TaskStatus) {
    setCreateDefaultStatus(status)
    setCreateModalOpen(true)
  }

  async function handleStatusChange(taskId: string, nextStatus: TaskStatus) {
    if (!projectId) return
    const current = displayTasks.find((t) => t.id === taskId)
    if (!current || current.status === nextStatus) return

    setStatusError(null)
    setOptimisticStatuses((prev) => ({ ...prev, [taskId]: nextStatus }))
    setUpdatingTaskIds((prev) => new Set(prev).add(taskId))

    try {
      await updateTask(projectId, taskId, { status: nextStatus })
      await reload()
    } catch (err) {
      setStatusError(
        err instanceof ApiError
          ? err.message
          : 'Unable to update task status. Please try again.',
      )
    } finally {
      setOptimisticStatuses((prev) => {
        const next = { ...prev }
        delete next[taskId]
        return next
      })
      setUpdatingTaskIds((prev) => {
        const next = new Set(prev)
        next.delete(taskId)
        return next
      })
    }
  }

  function handleDropOnColumn(targetStatus: TaskStatus) {
    setDragOverStatus(null)
    if (!draggedTaskId) return
    const taskId = draggedTaskId
    setDraggedTaskId(null)
    void handleStatusChange(taskId, targetStatus)
  }

  if (!projectId) return null

  if (loading && displayTasks.length === 0) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      {/* ── Filter & Action Toolbar ───────────────────────────────────────── */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          {/* Search */}
          <div className="relative w-full sm:w-64">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="search"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          {/* Priority filter */}
          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) =>
              setPriorityFilter(e.target.value as 'ALL' | TaskPriority)
            }
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">All Priorities</option>
            <option value="HIGH">High Priority</option>
            <option value="MEDIUM">Medium Priority</option>
            <option value="LOW">Low Priority</option>
          </select>

          {/* Assignee filter */}
          <select
            aria-label="Filter by assignee"
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">All Members</option>
            <option value="UNASSIGNED">Unassigned</option>
            {members.map((m) => (
              <option key={m.userId} value={m.userId}>
                {m.name}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={<FilterX size={14} />}
              onClick={clearFilters}
            >
              Clear
            </Button>
          )}
        </div>

        <Button
          type="button"
          variant="primary"
          size="md"
          leftIcon={<Plus size={16} />}
          onClick={() => openCreateForStatus('TODO')}
          className="bg-indigo-600 hover:bg-indigo-700 font-semibold shadow-sm self-start lg:self-auto"
        >
          Create Task
        </Button>
      </div>

      {/* Inline error banner for drag/status failures */}
      {statusError && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-700 flex items-center justify-between">
          <span>{statusError}</span>
          <button
            type="button"
            onClick={() => setStatusError(null)}
            className="font-semibold underline ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ── 3-Column Kanban Board ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
        {KANBAN_COLUMNS.map((column) => {
          const columnTasks = tasksByStatus[column.status]
          const isDropTarget = dragOverStatus === column.status

          return (
            <div
              key={column.status}
              onDragOver={(e) => {
                e.preventDefault()
                if (dragOverStatus !== column.status) {
                  setDragOverStatus(column.status)
                }
              }}
              onDragLeave={() => {
                if (dragOverStatus === column.status) {
                  setDragOverStatus(null)
                }
              }}
              onDrop={(e) => {
                e.preventDefault()
                handleDropOnColumn(column.status)
              }}
              className={[
                'flex flex-col rounded-2xl border p-3.5 transition-colors min-h-[340px]',
                isDropTarget
                  ? 'border-indigo-400 bg-indigo-50/50'
                  : 'border-slate-200/80 bg-slate-100/70',
              ].join(' ')}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between px-1 pb-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${column.dotClass}`}
                  />
                  <h2 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                    {column.label}
                  </h2>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold ${column.badgeClass}`}
                  >
                    {columnTasks.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => openCreateForStatus(column.status)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-white hover:text-indigo-600 transition-colors"
                  title={`Add task to ${column.label}`}
                  aria-label={`Add task to ${column.label}`}
                >
                  <Plus size={16} />
                </button>
              </div>

              {/* Cards Stack */}
              <div className="flex flex-col gap-2.5 flex-1">
                {columnTasks.length === 0 ? (
                  <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300/80 bg-white/40 p-6 text-center text-xs text-slate-400">
                    {hasActiveFilters
                      ? 'No matching tasks'
                      : 'Drop a task here or add a new one'}
                  </div>
                ) : (
                  columnTasks.map((task) => {
                    const assignee = task.assignedTo
                      ? memberMap.get(task.assignedTo)
                      : undefined
                    const overdue = isTaskOverdue(task)
                    const isUpdating = updatingTaskIds.has(task.id)

                    return (
                      <article
                        key={task.id}
                        draggable
                        onDragStart={() => setDraggedTaskId(task.id)}
                        onDragEnd={() => {
                          setDraggedTaskId(null)
                          setDragOverStatus(null)
                        }}
                        onClick={() => setSelectedTask(task)}
                        className={[
                          'group cursor-pointer rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm',
                          'transition-all duration-150 hover:border-indigo-300 hover:shadow-md',
                          draggedTaskId === task.id ? 'opacity-50' : '',
                          isUpdating ? 'opacity-75' : '',
                        ].join(' ')}
                      >
                        {/* Top row: priority + inline status switcher */}
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <PriorityBadge priority={task.priority} />

                          <select
                            aria-label={`Change status for ${task.title}`}
                            value={task.status}
                            disabled={isUpdating}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => {
                              e.stopPropagation()
                              void handleStatusChange(
                                task.id,
                                e.target.value as TaskStatus,
                              )
                            }}
                            className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 hover:border-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          >
                            {TASK_STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Title */}
                        <h3 className="text-sm font-semibold text-slate-800 group-hover:text-indigo-700 transition-colors leading-snug">
                          {task.title}
                        </h3>

                        {/* Optional Description Preview */}
                        {task.description && (
                          <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                            {task.description}
                          </p>
                        )}

                        {/* Footer: Due date & Assignee */}
                        <div className="mt-3 flex items-center justify-between pt-2.5 border-t border-slate-100">
                          {task.dueDate ? (
                            <span
                              className={[
                                'inline-flex items-center gap-1 text-[11px] font-medium',
                                overdue ? 'text-rose-600 font-semibold' : 'text-slate-500',
                              ].join(' ')}
                            >
                              <Calendar size={12} />
                              {formatShortDate(task.dueDate)}
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-400">
                              No due date
                            </span>
                          )}

                          {assignee ? (
                            <div className="flex items-center gap-1.5">
                              <Avatar name={assignee.name} size="xs" />
                            </div>
                          ) : (
                            <span
                              title="Unassigned"
                              className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-dashed border-slate-300 text-slate-400"
                            >
                              <UserIcon size={12} />
                            </span>
                          )}
                        </div>
                      </article>
                    )
                  })
                )}
              </div>

              {/* Column Footer Add Button */}
              <button
                type="button"
                onClick={() => openCreateForStatus(column.status)}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold text-slate-500 hover:bg-white hover:text-indigo-600 transition-colors"
              >
                <Plus size={14} />
                <span>Add task</span>
              </button>
            </div>
          )
        })}
      </div>

      {/* ── Modals ────────────────────────────────────────────────────────── */}
      <CreateTaskModal
        key={createModalOpen ? createDefaultStatus : 'closed'}
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        projectId={projectId}
        members={members}
        defaultStatus={createDefaultStatus}
        onSuccess={() => {
          setCreateModalOpen(false)
          void reload()
        }}
      />

      <TaskDetailModal
        key={selectedTask?.id ?? 'none'}
        open={selectedTask !== null}
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
        projectId={projectId}
        members={members}
        onUpdated={(updated) => {
          setSelectedTask(updated)
          void reload()
        }}
        onDeleted={() => {
          setSelectedTask(null)
          void reload()
        }}
      />
    </div>
  )
}
