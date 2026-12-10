import { useState } from 'react'
import { CheckCircle2, Mail } from 'lucide-react'
import { Modal } from '../../components/ui/Modal'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { inviteMember } from './member.service'
import { ApiError } from '../../services/apiClient'

type InviteMemberModalProps = {
  open: boolean
  onClose: () => void
  projectId: string
  projectName: string
  onInvited?: () => void
}

/**
 * Modal dialog for inviting a registered user to join a project by email.
 */
export function InviteMemberModal({
  open,
  onClose,
  projectId,
  projectName,
  onInvited,
}: InviteMemberModalProps) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [sentEmail, setSentEmail] = useState<string | null>(null)

  function reset() {
    setEmail('')
    setError('')
    setLoading(false)
    setSentEmail(null)
  }

  function handleClose() {
    reset()
    onClose()
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    const trimmed = email.trim().toLowerCase()
    if (!trimmed) {
      setError('Email address is required.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Enter a valid email address.')
      return
    }

    setLoading(true)
    try {
      await inviteMember(projectId, { email: trimmed })
      setSentEmail(trimmed)
      setEmail('')
      onInvited?.()
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Failed to send invitation. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Invite Member"
      description={`Invite a registered teammate to collaborate on ${projectName}.`}
      size="md"
    >
      {sentEmail ? (
        <div className="flex flex-col items-center justify-center py-5 text-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 size={24} />
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="text-base font-semibold text-slate-900">
              Invitation Sent
            </h3>
            <p className="text-sm text-slate-500 max-w-xs">
              An invitation has been sent to{' '}
              <span className="font-semibold text-slate-700">{sentEmail}</span>.
              They will appear in the project roster once they accept.
            </p>
          </div>
          <div className="flex items-center gap-3 w-full pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => setSentEmail(null)}
            >
              Invite Another
            </Button>
            <Button
              type="button"
              variant="primary"
              className="flex-1 bg-indigo-600 hover:bg-indigo-700"
              onClick={handleClose}
            >
              Done
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <Input
            label="User Email"
            type="email"
            placeholder="teammate@company.com"
            leftIcon={<Mail size={15} />}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (error) setError('')
            }}
            hint="The user must already have a ProjectFlow account."
            autoFocus
            required
          />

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
              Send Invitation
            </Button>
          </div>
        </form>
      )}
    </Modal>
  )
}
