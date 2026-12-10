import { useState } from 'react'
import { Calendar, Edit3, Trash2, User as UserIcon } from 'lucide-react'
import { Modal } from '../../components/ui/Modal'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Input } from '../../components/ui/Input'
import { Textarea } from '../../components/ui/Textarea'
import { Select } from '../../components/ui/Select'
import { Button } from '../../components/ui/Button'
import { PriorityBadge, StatusBadge } from '../../components/ui/Badge'
import { Avatar } from '../../components/ui/Avatar'
import type { ProjectMember } from '../members/member.types'
import { deleteTask, updateTask } from './task.service'
import type { Task, TaskPriority, TaskStatus } from './task.types'
import {
  TASK_PRIORITY_OPTIONS,
  TASK_STATUS_OPTIONS,
} from './task.constants'
import { ApiError } from '../../services/apiClient'

type TaskDetailModalProps = {
  open: boolean
  task: Task | null
  onClose: () => void
  projectId: string
  members: ProjectMember[]
  onUpdated: (task: Task) => void
  onDeleted: (taskId: string) => void
}

/**
 * Modal for inspecting, editing, and deleting an existing task.
 */
export function TaskDetailModal({
  open,
  task,
  onClose,
  projectId,
  members,
  onUpdated,
  onDeleted,
}: TaskDetailModalProps) {
  const [editing, setEditing] = useState(false)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)

  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? 'TODO')
  const [priority, setPriority] = useState<TaskPriority>(
    task?.priority ?? 'MEDIUM',
  )
  const [assignedTo, setAssignedTo] = useState(task?.assignedTo ?? '')
  const [dueDate, setDueDate] = useState(task?.dueDate ?? '')

  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  if (!task) return null

  const assignee = task.assignedTo
    ? members.find((m) => m.userId === task.assignedTo)
    : undefined

  const creator = members.find((m) => m.userId === task.createdBy)

  const assigneeOptions = [
    { value: '', label: 'Unassigned' },
    ...members.map((m) => ({
      value: m.userId,
      label: `${m.name} (${m.role.toLowerCase()})`,
    })),
  ]

  function startEditing() {
    if (!task) return
    setTitle(task.title)
    setDescription(task.description ?? '')
    setStatus(task.status)
    setPriority(task.priority)
    setAssignedTo(task.assignedTo ?? '')
    setDueDate(task.dueDate ?? '')
    setError('')
    setEditing(true)
  }

  function handleClose() {
    setEditing(false)
    setConfirmDeleteOpen(false)
    setError('')
    onClose()
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!task) return
    setError('')

    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setError('Task title is required.')
      return
    }

    setSaving(true)
    try {
      const updated = await updateTask(projectId, task.id, {
        title: trimmedTitle,
        description: description.trim() ? description.trim() : null,
        status,
        priority,
        assignedTo: assignedTo || null,
        dueDate: dueDate || null,
      })
      setEditing(false)
      onUpdated(updated)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Failed to save task changes. Please try again.')
      }
    } finally {
      setSaving(false)
    }
  }

  async function handleConfirmDelete() {
    if (!task) return
    setDeleting(true)
    setError('')
    try {
      await deleteTask(projectId, task.id)
      setConfirmDeleteOpen(false)
      onDeleted(task.id)
    } catch (err) {
      setConfirmDeleteOpen(false)
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Failed to delete task. Please try again.')
      }
    } finally {
      setDeleting(false)
    }
  }

  function formatDateDisplay(value: string | null) {
    if (!value) return 'No due date'
    try {
      return new Date(`${value}T00:00:00`).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    } catch {
      return value
    }
  }

  return (
    <>
      <Modal
        open={open}
        onClose={handleClose}
        title={editing ? 'Edit Task' : 'Task Details'}
        size="lg"
      >
        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        {editing ? (
          <form onSubmit={handleSave} className="flex flex-col gap-4">
            <Input
              label="Task Title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                if (error) setError('')
              }}
              maxLength={200}
              autoFocus
              required
            />

            <Textarea
              label="Description"
              placeholder="Add task details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Status"
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                options={TASK_STATUS_OPTIONS}
              />

              <Select
                label="Priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                options={TASK_PRIORITY_OPTIONS}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Assignee"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                options={assigneeOptions}
              />

              <Input
                label="Due Date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            <div className="mt-2 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditing(false)
                  setError('')
                }}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={saving}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                Save Changes
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col gap-5">
            {/* Status & Priority Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
            </div>

            {/* Title & Description */}
            <div>
              <h3 className="text-lg font-bold text-slate-900 leading-snug">
                {task.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600 whitespace-pre-wrap leading-relaxed">
                {task.description || (
                  <span className="italic text-slate-400">
                    No description provided.
                  </span>
                )}
              </p>
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-sm">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-slate-400">
                  Assigned To
                </span>
                {assignee ? (
                  <div className="flex items-center gap-2">
                    <Avatar name={assignee.name} size="xs" />
                    <span className="font-medium text-slate-800">
                      {assignee.name}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <UserIcon size={14} />
                    <span>Unassigned</span>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-slate-400">
                  Due Date
                </span>
                <div className="flex items-center gap-1.5 font-medium text-slate-800">
                  <Calendar size={14} className="text-slate-400" />
                  <span>{formatDateDisplay(task.dueDate)}</span>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-slate-400">
                  Created By
                </span>
                <span className="font-medium text-slate-700">
                  {creator?.name ?? 'Project Member'}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-slate-400">
                  Last Updated
                </span>
                <span className="text-xs text-slate-600">
                  {new Date(task.updatedAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-between border-t border-slate-100 pt-4">
              <Button
                type="button"
                variant="danger"
                size="sm"
                leftIcon={<Trash2 size={15} />}
                onClick={() => setConfirmDeleteOpen(true)}
              >
                Delete
              </Button>

              <div className="flex items-center gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleClose}
                >
                  Close
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  leftIcon={<Edit3 size={15} />}
                  onClick={startEditing}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  Edit Task
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Task?"
        description={`Are you sure you want to permanently delete "${task.title}"? This action cannot be undone.`}
        confirmLabel="Delete Task"
        variant="danger"
        loading={deleting}
      />
    </>
  )
}
