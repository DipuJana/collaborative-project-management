import { useState } from 'react'
import { Modal } from '../../components/ui/Modal'
import { Input } from '../../components/ui/Input'
import { Textarea } from '../../components/ui/Textarea'
import { Select } from '../../components/ui/Select'
import { Button } from '../../components/ui/Button'
import type { ProjectMember } from '../members/member.types'
import { createTask } from './task.service'
import type { Task, TaskPriority, TaskStatus } from './task.types'
import {
  TASK_PRIORITY_OPTIONS,
  TASK_STATUS_OPTIONS,
} from './task.constants'
import { ApiError } from '../../services/apiClient'

type CreateTaskModalProps = {
  open: boolean
  onClose: () => void
  projectId: string
  members: ProjectMember[]
  defaultStatus?: TaskStatus
  onSuccess: (task: Task) => void
}

/**
 * Modal form for creating a new task inside a project workspace.
 */
export function CreateTaskModal({
  open,
  onClose,
  projectId,
  members,
  defaultStatus = 'TODO',
  onSuccess,
}: CreateTaskModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<TaskStatus>(defaultStatus)
  const [priority, setPriority] = useState<TaskPriority>('MEDIUM')
  const [assignedTo, setAssignedTo] = useState<string>('')
  const [dueDate, setDueDate] = useState<string>('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function reset() {
    setTitle('')
    setDescription('')
    setStatus(defaultStatus)
    setPriority('MEDIUM')
    setAssignedTo('')
    setDueDate('')
    setError('')
    setLoading(false)
  }

  function handleClose() {
    reset()
    onClose()
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setError('Task title is required.')
      return
    }

    setLoading(true)
    try {
      const created = await createTask(projectId, {
        title: trimmedTitle,
        description: description.trim() || undefined,
        status,
        priority,
        assignedTo: assignedTo || null,
        dueDate: dueDate || null,
      })
      reset()
      onSuccess(created)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Failed to create task. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const assigneeOptions = [
    { value: '', label: 'Unassigned' },
    ...members.map((m) => ({
      value: m.userId,
      label: `${m.name} (${m.role.toLowerCase()})`,
    })),
  ]

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Create Task"
      description="Add a new task to this project board and assign it to a teammate."
      size="md"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        <Input
          label="Task Title"
          placeholder="e.g. Implement authentication flow"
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
          label="Description (optional)"
          placeholder="Add context, acceptance criteria, or notes for your team..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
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
            label="Due Date (optional)"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>

        <div className="mt-2 flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={loading}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            Create Task
          </Button>
        </div>
      </form>
    </Modal>
  )
}
