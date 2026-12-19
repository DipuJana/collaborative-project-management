import { useState } from 'react'
import { useNavigate, useOutletContext, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  Check,
  Copy,
  KeyRound,
  Lock,
  Save,
  Trash2,
} from 'lucide-react'
import type { ProjectContextType } from '../layouts/ProjectLayout'
import {
  deleteProject,
  updateProject,
} from '../features/projects/project.service'
import { triggerSidebarRefresh } from '../features/notifications/notification.service'
import { RoleBadge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardContent, CardHeader } from '../components/ui/Card'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { Input } from '../components/ui/Input'
import { Textarea } from '../components/ui/Textarea'
import { ApiError } from '../services/apiClient'

import type { Project } from '../features/projects/project.types'

export default function ProjectSettingsPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const { project, reload } = useOutletContext<ProjectContextType>()

  if (!projectId || !project) return null

  return (
    <ProjectSettingsContent
      key={project.id}
      projectId={projectId}
      project={project}
      reload={reload}
    />
  )
}

function ProjectSettingsContent({
  projectId,
  project,
  reload,
}: {
  projectId: string
  project: Project
  reload: () => Promise<void>
}) {
  const navigate = useNavigate()

  const [name, setName] = useState(project.name)
  const [description, setDescription] = useState(project.description ?? '')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null)

  const [copiedCode, setCopiedCode] = useState(false)

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const canEdit = project.role === 'OWNER' || project.role === 'ADMIN'
  const isOwner = project.role === 'OWNER'

  const trimmedName = name.trim()
  const trimmedDescription = description.trim()
  const originalDescription = (project.description ?? '').trim()

  const hasChanges =
    trimmedName !== project.name || trimmedDescription !== originalDescription

  function handleReset() {
    setName(project.name)
    setDescription(project.description ?? '')
    setSaveError(null)
    setSaveSuccess(null)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!canEdit) return

    setSaveError(null)
    setSaveSuccess(null)

    if (!trimmedName) {
      setSaveError('Project name is required.')
      return
    }

    if (!hasChanges) return

    const payload: { name?: string; description?: string | null } = {}
    if (trimmedName !== project.name) {
      payload.name = trimmedName
    }
    if (trimmedDescription !== originalDescription) {
      payload.description = trimmedDescription ? trimmedDescription : null
    }

    setSaving(true)
    try {
      const updated = await updateProject(projectId, payload)
      setName(updated.name)
      setDescription(updated.description ?? '')
      setSaveSuccess('Project settings saved successfully.')
      await reload()
      triggerSidebarRefresh()
    } catch (err) {
      setSaveError(
        err instanceof ApiError
          ? err.message
          : 'Failed to update project settings. Please try again.',
      )
    } finally {
      setSaving(false)
    }
  }

  function handleCopyCode() {
    void navigator.clipboard.writeText(project.code)
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 2000)
  }

  async function handleDeleteProject() {
    if (!isOwner) return
    setDeleteError(null)
    setDeleting(true)
    try {
      await deleteProject(projectId)
      setDeleteDialogOpen(false)
      triggerSidebarRefresh()
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setDeleteDialogOpen(false)
      setDeleteError(
        err instanceof ApiError
          ? err.message
          : 'Failed to delete project. Please try again.',
      )
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      {/* ── General Project Details ───────────────────────────────────────── */}
      <Card padding={false}>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              General Settings
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Update your project name and description visible to all members.
            </p>
          </div>
          <RoleBadge role={project.role} />
        </CardHeader>

        <CardContent>
          {!canEdit && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
              <Lock size={15} className="mt-0.5 flex-shrink-0 text-slate-400" />
              <span>
                You have read-only access to these settings. Only project owners
                and admins can edit project details.
              </span>
            </div>
          )}

          {saveSuccess && (
            <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-700 flex items-center justify-between">
              <span>{saveSuccess}</span>
              <button
                type="button"
                onClick={() => setSaveSuccess(null)}
                className="font-semibold underline ml-4"
              >
                Dismiss
              </button>
            </div>
          )}

          {saveError && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {saveError}
            </div>
          )}

          <form onSubmit={handleSave} className="flex flex-col gap-4">
            <Input
              label="Project Name"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (saveError) setSaveError(null)
                if (saveSuccess) setSaveSuccess(null)
              }}
              maxLength={150}
              disabled={!canEdit || saving}
              required
            />

            <Textarea
              label="Description"
              placeholder={
                canEdit
                  ? 'Describe the goals and scope of this project...'
                  : 'No description provided.'
              }
              value={description}
              onChange={(e) => {
                setDescription(e.target.value)
                if (saveSuccess) setSaveSuccess(null)
              }}
              maxLength={1000}
              rows={4}
              disabled={!canEdit || saving}
            />

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-400">
              <span>
                Created{' '}
                {new Date(project.createdAt).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>

              {canEdit && (
                <div className="flex items-center gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!hasChanges || saving}
                    onClick={handleReset}
                  >
                    Reset
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    leftIcon={<Save size={14} />}
                    loading={saving}
                    disabled={!hasChanges}
                    className="bg-indigo-600 hover:bg-indigo-700"
                  >
                    Save Changes
                  </Button>
                </div>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* ── Project Code Card ─────────────────────────────────────────────── */}
      <Card padding={false}>
        <CardHeader className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <KeyRound size={16} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Project Code</h2>
            <p className="text-xs text-slate-500">
              Share this code so teammates can request to join from their
              Dashboard.
            </p>
          </div>
        </CardHeader>

        <CardContent>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <code className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-xs text-slate-800 break-all select-all">
              {project.code}
            </code>
            <Button
              type="button"
              variant="outline"
              size="md"
              leftIcon={copiedCode ? <Check size={15} /> : <Copy size={15} />}
              onClick={handleCopyCode}
              className="flex-shrink-0"
            >
              {copiedCode ? 'Copied' : 'Copy Code'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ── Danger Zone (Owner Only) ──────────────────────────────────────── */}
      {isOwner && (
        <Card padding={false} className="border-red-200">
          <CardHeader className="flex items-center gap-2.5 border-red-100 bg-red-50/40 rounded-t-xl">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-100 text-red-600">
              <AlertTriangle size={16} />
            </div>
            <div>
              <h2 className="text-base font-bold text-red-900">Danger Zone</h2>
              <p className="text-xs text-red-700/80">
                Irreversible actions that permanently affect this project.
              </p>
            </div>
          </CardHeader>

          <CardContent className="flex flex-col gap-4">
            {deleteError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                {deleteError}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Delete this project
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 max-w-md">
                  Once deleted, all tasks, member associations, invitations, and
                  join requests for{' '}
                  <span className="font-semibold text-slate-700">
                    {project.name}
                  </span>{' '}
                  will be permanently removed.
                </p>
              </div>

              <Button
                type="button"
                variant="danger"
                size="md"
                leftIcon={<Trash2 size={15} />}
                onClick={() => setDeleteDialogOpen(true)}
                className="flex-shrink-0"
              >
                Delete Project
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Delete Confirmation Dialog ────────────────────────────────────── */}
      <ConfirmDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={() => void handleDeleteProject()}
        title="Delete Project?"
        description={`Are you sure you want to permanently delete "${project.name}"? All tasks, members, invitations, and history will be lost.`}
        confirmLabel="Delete Project"
        variant="danger"
        loading={deleting}
      />
    </div>
  )
}
