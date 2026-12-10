import { useEffect, useMemo, useState } from 'react'
import { useOutletContext, useParams } from 'react-router-dom'
import {
  Check,
  Copy,
  Search,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import type { ProjectContextType } from '../layouts/ProjectLayout'
import type { ProjectMemberRole } from '../features/projects/project.types'
import { useAuth } from '../features/auth/useAuth'
import {
  approveProjectJoinRequest,
  getProjectJoinRequests,
  rejectProjectJoinRequest,
} from '../features/members/member.service'
import type { ProjectJoinRequest } from '../features/members/member.types'
import { InviteMemberModal } from '../features/members/InviteMemberModal'
import { Avatar } from '../components/ui/Avatar'
import { Badge, RoleBadge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { SkeletonCard } from '../components/ui/Skeleton'
import { ApiError } from '../services/apiClient'

export default function ProjectMembersPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const { user } = useAuth()
  const { project, members, loading, reload } =
    useOutletContext<ProjectContextType>()

  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<'ALL' | ProjectMemberRole>('ALL')
  const [inviteModalOpen, setInviteModalOpen] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)

  const [joinRequests, setJoinRequests] = useState<ProjectJoinRequest[]>([])
  const [processingRequestId, setProcessingRequestId] = useState<string | null>(
    null,
  )
  const [requestError, setRequestError] = useState<string | null>(null)
  const [requestBanner, setRequestBanner] = useState<string | null>(null)

  const canManageMembers =
    project?.role === 'OWNER' || project?.role === 'ADMIN'

  useEffect(() => {
    if (!projectId || !canManageMembers) return

    let active = true
    async function loadJoinRequests() {
      try {
        const requests = await getProjectJoinRequests(projectId!)
        if (active) {
          setJoinRequests(requests)
        }
      } catch {
        // Silently ignore if permissions changed or unavailable
      }
    }

    void loadJoinRequests()

    return () => {
      active = false
    }
  }, [projectId, canManageMembers])

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return members.filter((member) => {
      if (roleFilter !== 'ALL' && member.role !== roleFilter) {
        return false
      }
      if (q) {
        const matchesName = member.name.toLowerCase().includes(q)
        const matchesEmail = member.email.toLowerCase().includes(q)
        if (!matchesName && !matchesEmail) return false
      }
      return true
    })
  }, [members, searchQuery, roleFilter])

  function handleCopyCode() {
    if (!project?.code) return
    void navigator.clipboard.writeText(project.code)
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 2000)
  }

  async function handleJoinRequestAction(
    request: ProjectJoinRequest,
    action: 'approve' | 'reject',
  ) {
    if (!projectId) return
    setRequestError(null)
    setRequestBanner(null)
    setProcessingRequestId(request.id)

    try {
      if (action === 'approve') {
        await approveProjectJoinRequest(projectId, request.id)
        setRequestBanner(`${request.user.name} has been added to the project.`)
      } else {
        await rejectProjectJoinRequest(projectId, request.id)
        setRequestBanner(`Declined join request from ${request.user.name}.`)
      }

      setJoinRequests((prev) => prev.filter((r) => r.id !== request.id))
      if (action === 'approve') {
        await reload()
      }
    } catch (err) {
      setRequestError(
        err instanceof ApiError
          ? err.message
          : 'Unable to process join request. Please try again.',
      )
    } finally {
      setProcessingRequestId(null)
    }
  }

  function formatDate(dateStr: string) {
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    } catch {
      return dateStr
    }
  }

  if (!projectId || !project) return null

  if (loading && members.length === 0) {
    return <SkeletonCard />
  }

  return (
    <div className="flex flex-col gap-6">
      {/* ── Top Actions & Filter Bar ──────────────────────────────────────── */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative w-full sm:w-64">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="search"
              placeholder="Search members by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) =>
              setRoleFilter(e.target.value as 'ALL' | ProjectMemberRole)
            }
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">All Roles ({members.length})</option>
            <option value="OWNER">Owner</option>
            <option value="ADMIN">Admin</option>
            <option value="MEMBER">Member</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="md"
            leftIcon={copiedCode ? <Check size={15} /> : <Copy size={15} />}
            onClick={handleCopyCode}
          >
            {copiedCode ? 'Code Copied' : 'Copy Project Code'}
          </Button>

          {canManageMembers && (
            <Button
              type="button"
              variant="primary"
              size="md"
              leftIcon={<UserPlus size={16} />}
              onClick={() => setInviteModalOpen(true)}
              className="bg-indigo-600 hover:bg-indigo-700 font-semibold shadow-sm"
            >
              Invite Member
            </Button>
          )}
        </div>
      </div>

      {/* Feedback banners */}
      {requestBanner && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs text-emerald-700 flex items-center justify-between">
          <span>{requestBanner}</span>
          <button
            type="button"
            onClick={() => setRequestBanner(null)}
            className="font-semibold underline ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {requestError && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-700 flex items-center justify-between">
          <span>{requestError}</span>
          <button
            type="button"
            onClick={() => setRequestError(null)}
            className="font-semibold underline ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ── Pending Join Requests (Owner / Admin Only) ────────────────────── */}
      {canManageMembers && joinRequests.length > 0 && (
        <Card padding={false} className="overflow-hidden border-indigo-200/80">
          <div className="flex items-center justify-between px-5 py-4 bg-indigo-50/50 border-b border-indigo-100">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                <UserCheck size={16} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Pending Join Requests
                </h2>
                <p className="text-xs text-slate-500">
                  Review teammates who requested access using your project code.
                </p>
              </div>
            </div>
            <Badge variant="purple">{joinRequests.length} pending</Badge>
          </div>

          <div className="divide-y divide-slate-100">
            {joinRequests.map((request) => {
              const isProcessing = processingRequestId === request.id
              return (
                <div
                  key={request.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 hover:bg-slate-50/60 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={request.user.name} size="md" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {request.user.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {request.user.email} · Requested{' '}
                        {formatDate(request.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 self-end sm:self-auto">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      leftIcon={<X size={14} />}
                      disabled={isProcessing}
                      onClick={() =>
                        void handleJoinRequestAction(request, 'reject')
                      }
                    >
                      Reject
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      leftIcon={<Check size={14} />}
                      loading={isProcessing}
                      onClick={() =>
                        void handleJoinRequestAction(request, 'approve')
                      }
                      className="bg-indigo-600 hover:bg-indigo-700"
                    >
                      Approve
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {/* ── Project Members Table ─────────────────────────────────────────── */}
      <Card padding={false} className="overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Users size={17} className="text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Project Roster
            </h2>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600">
              {filteredMembers.length}
            </span>
          </div>

          {!canManageMembers && (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <ShieldCheck size={14} />
              Only owners and admins can invite members
            </span>
          )}
        </div>

        {filteredMembers.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No matching members"
            description="Try adjusting your search query or role filter."
            action={
              searchQuery || roleFilter !== 'ALL'
                ? {
                    label: 'Clear filters',
                    onClick: () => {
                      setSearchQuery('')
                      setRoleFilter('ALL')
                    },
                  }
                : undefined
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-5">Member</th>
                  <th className="py-3 px-5">Email</th>
                  <th className="py-3 px-5">Role</th>
                  <th className="py-3 px-5">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMembers.map((member) => {
                  const isCurrentUser = user?.id === member.userId
                  return (
                    <tr
                      key={member.userId}
                      className="hover:bg-slate-50/60 transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <Avatar name={member.name} size="sm" />
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-900">
                              {member.name}
                            </span>
                            {isCurrentUser && (
                              <Badge variant="default" size="sm">
                                You
                              </Badge>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-xs text-slate-600">
                        {member.email}
                      </td>
                      <td className="py-3.5 px-5">
                        <RoleBadge role={member.role} />
                      </td>
                      <td className="py-3.5 px-5 text-xs text-slate-500">
                        {formatDate(member.joinedAt)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* ── Invite Member Modal ───────────────────────────────────────────── */}
      {canManageMembers && (
        <InviteMemberModal
          open={inviteModalOpen}
          onClose={() => setInviteModalOpen(false)}
          projectId={projectId}
          projectName={project.name}
        />
      )}
    </div>
  )
}
