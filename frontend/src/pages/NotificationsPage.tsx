import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bell,
  Check,
  CheckCheck,
  CheckCircle2,
  Info,
  UserCheck,
  UserPlus,
  X,
  XCircle,
} from 'lucide-react'
import {
  acceptInvitation,
  getMyInvitations,
  getNotifications,
  getUnreadNotificationCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  rejectInvitation,
  triggerSidebarRefresh,
} from '../features/notifications/notification.service'
import type {
  Notification,
  PendingInvitation,
} from '../features/notifications/notification.types'
import { getProjects } from '../features/projects/project.service'
import type { Project } from '../features/projects/project.types'
import {
  approveProjectJoinRequest,
  getProjectJoinRequests,
  rejectProjectJoinRequest,
} from '../features/members/member.service'
import type { ProjectJoinRequest } from '../features/members/member.types'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { SkeletonCard } from '../components/ui/Skeleton'
import { ApiError } from '../services/apiClient'

type FilterTab = 'ALL' | 'UNREAD'
type TimeBucket = 'TODAY' | 'YESTERDAY' | 'OLDER'

type PendingJoinRequestWithProject = ProjectJoinRequest & {
  projectName: string
}

function getTimeBucket(isoDate: string): TimeBucket {
  const date = new Date(isoDate)
  const now = new Date()

  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  )
  const startOfYesterday = new Date(startOfToday)
  startOfYesterday.setDate(startOfYesterday.getDate() - 1)

  if (date >= startOfToday) return 'TODAY'
  if (date >= startOfYesterday) return 'YESTERDAY'
  return 'OLDER'
}

function formatNotificationTime(isoDate: string): string {
  const date = new Date(isoDate)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) {
    return `${diffMins} ${diffMins === 1 ? 'minute' : 'minutes'} ago`
  }

  const bucket = getTimeBucket(isoDate)
  if (bucket === 'TODAY') {
    const diffHours = Math.floor(diffMins / 60)
    return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`
  }

  if (bucket === 'YESTERDAY') {
    const timeStr = date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    })
    return `Yesterday at ${timeStr}`
  }

  const diffDays = Math.floor(diffMs / 86400000)
  if (diffDays < 30) {
    return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function getNotificationIcon(type: string) {
  switch (type) {
    case 'PROJECT_INVITATION':
      return {
        Icon: UserPlus,
        bgClass: 'bg-indigo-50 text-indigo-600',
      }
    case 'JOIN_REQUEST_CREATED':
      return {
        Icon: UserCheck,
        bgClass: 'bg-amber-50 text-amber-600',
      }
    case 'JOIN_REQUEST_APPROVED':
    case 'INVITATION_ACCEPTED':
      return {
        Icon: CheckCircle2,
        bgClass: 'bg-emerald-50 text-emerald-600',
      }
    case 'JOIN_REQUEST_REJECTED':
    case 'INVITATION_REJECTED':
      return {
        Icon: XCircle,
        bgClass: 'bg-rose-50 text-rose-600',
      }
    default:
      return {
        Icon: Bell,
        bgClass: 'bg-slate-100 text-slate-600',
      }
  }
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState<number>(0)
  const [totalCount, setTotalCount] = useState<number>(0)
  const [page, setPage] = useState<number>(1)
  const [totalPages, setTotalPages] = useState<number>(1)
  const [loading, setLoading] = useState<boolean>(true)
  const [loadingMore, setLoadingMore] = useState<boolean>(false)

  const [activeTab, setActiveTab] = useState<FilterTab>('ALL')
  const [projects, setProjects] = useState<Project[]>([])
  const [pendingInvitations, setPendingInvitations] = useState<
    PendingInvitation[]
  >([])
  const [pendingJoinRequests, setPendingJoinRequests] = useState<
    PendingJoinRequestWithProject[]
  >([])

  const [busyId, setBusyId] = useState<string | null>(null)
  const [markingAll, setMarkingAll] = useState<boolean>(false)
  const [banner, setBanner] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const fetchNotificationsBundle = useCallback(async (targetPage: number) => {
    const [notifRes, unreadRes, invitationsRes, projectsRes] =
      await Promise.all([
        getNotifications({ page: targetPage, limit: 30 }),
        getUnreadNotificationCount(),
        getMyInvitations().catch(() => [] as PendingInvitation[]),
        getProjects().catch(() => [] as Project[]),
      ])

    const managedProjects = projectsRes.filter(
      (p) => p.role === 'OWNER' || p.role === 'ADMIN',
    )

    const joinRequestResults = await Promise.all(
      managedProjects.map(async (proj) => {
        try {
          const reqs = await getProjectJoinRequests(proj.id)
          return reqs.map((r) => ({ ...r, projectName: proj.name }))
        } catch {
          return []
        }
      }),
    )

    return {
      notifRes,
      unreadRes,
      invitationsRes,
      projectsRes,
      joinRequests: joinRequestResults.flat(),
    }
  }, [])

  const applyBundle = useCallback(
    (
      bundle: Awaited<ReturnType<typeof fetchNotificationsBundle>>,
      append: boolean,
    ) => {
      setNotifications((prev) =>
        append
          ? [...prev, ...bundle.notifRes.notifications]
          : bundle.notifRes.notifications,
      )
      setTotalCount(bundle.notifRes.pagination.total)
      setPage(bundle.notifRes.pagination.page)
      setTotalPages(bundle.notifRes.pagination.totalPages)
      setUnreadCount(bundle.unreadRes)
      setPendingInvitations(bundle.invitationsRes)
      setProjects(bundle.projectsRes)
      setPendingJoinRequests(bundle.joinRequests)
    },
    [],
  )

  const loadData = useCallback(
    async (targetPage = 1, append = false) => {
      try {
        const bundle = await fetchNotificationsBundle(targetPage)
        applyBundle(bundle, append)
      } catch (err) {
        setError(
          err instanceof ApiError
            ? err.message
            : 'Unable to load notifications. Please try again.',
        )
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [fetchNotificationsBundle, applyBundle],
  )

  useEffect(() => {
    let active = true

    async function init() {
      try {
        const bundle = await fetchNotificationsBundle(1)
        if (active) applyBundle(bundle, false)
      } catch (err) {
        if (!active) return
        setError(
          err instanceof ApiError
            ? err.message
            : 'Unable to load notifications. Please try again.',
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    void init()
    return () => {
      active = false
    }
  }, [fetchNotificationsBundle, applyBundle])

  const projectMap = useMemo(() => {
    const map = new Map<string, Project>()
    for (const p of projects) map.set(p.id, p)
    return map
  }, [projects])

  const invitationMap = useMemo(() => {
    const map = new Map<string, PendingInvitation>()
    for (const inv of pendingInvitations) map.set(inv.id, inv)
    return map
  }, [pendingInvitations])

  const joinRequestMap = useMemo(() => {
    const map = new Map<string, PendingJoinRequestWithProject>()
    for (const req of pendingJoinRequests) map.set(req.id, req)
    return map
  }, [pendingJoinRequests])

  const visibleNotifications = useMemo(() => {
    if (activeTab === 'UNREAD') {
      return notifications.filter((n) => !n.isRead)
    }
    return notifications
  }, [notifications, activeTab])

  const groupedNotifications = useMemo(() => {
    const groups: Record<TimeBucket, Notification[]> = {
      TODAY: [],
      YESTERDAY: [],
      OLDER: [],
    }
    for (const n of visibleNotifications) {
      groups[getTimeBucket(n.createdAt)].push(n)
    }
    return groups
  }, [visibleNotifications])

  async function handleMarkAsRead(notificationId: string) {
    setError(null)
    setBusyId(notificationId)
    try {
      await markNotificationAsRead(notificationId)
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n)),
      )
      setUnreadCount((prev) => Math.max(0, prev - 1))
      triggerSidebarRefresh()
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not mark notification as read.',
      )
    } finally {
      setBusyId(null)
    }
  }

  async function handleMarkAllAsRead() {
    if (unreadCount === 0) return
    setError(null)
    setMarkingAll(true)
    try {
      await markAllNotificationsAsRead()
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
      setUnreadCount(0)
      triggerSidebarRefresh()
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not mark all notifications as read.',
      )
    } finally {
      setMarkingAll(false)
    }
  }

  async function handleInvitationAction(
    notification: Notification,
    invitation: PendingInvitation,
    action: 'accept' | 'reject',
  ) {
    setError(null)
    setBanner(null)
    setBusyId(notification.id)
    try {
      if (action === 'accept') {
        await acceptInvitation(invitation.id)
        setBanner(`You joined ${invitation.projectName}.`)
      } else {
        await rejectInvitation(invitation.id)
        setBanner(`Declined invitation to ${invitation.projectName}.`)
      }

      if (!notification.isRead) {
        await markNotificationAsRead(notification.id).catch(() => {})
      }

      await loadData(1, false)
      triggerSidebarRefresh()
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to respond to invitation.',
      )
    } finally {
      setBusyId(null)
    }
  }

  async function handleJoinRequestAction(
    notification: Notification,
    request: PendingJoinRequestWithProject,
    action: 'approve' | 'reject',
  ) {
    setError(null)
    setBanner(null)
    setBusyId(notification.id)
    try {
      if (action === 'approve') {
        await approveProjectJoinRequest(request.projectId, request.id)
        setBanner(
          `Approved ${request.user.name}'s request to join ${request.projectName}.`,
        )
      } else {
        await rejectProjectJoinRequest(request.projectId, request.id)
        setBanner(
          `Rejected ${request.user.name}'s request to join ${request.projectName}.`,
        )
      }

      if (!notification.isRead) {
        await markNotificationAsRead(notification.id).catch(() => {})
      }

      await loadData(1, false)
      triggerSidebarRefresh()
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to process join request.',
      )
    } finally {
      setBusyId(null)
    }
  }

  function handleLoadMore() {
    if (loadingMore || page >= totalPages) return
    setLoadingMore(true)
    void loadData(page + 1, true)
  }

  const bucketLabels: Array<{ key: TimeBucket; label: string }> = [
    { key: 'TODAY', label: 'TODAY' },
    { key: 'YESTERDAY', label: 'YESTERDAY' },
    { key: 'OLDER', label: 'OLDER' },
  ]

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto">
      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Notifications
            </h1>
            {unreadCount > 0 && (
              <Badge variant="purple" size="md">
                {unreadCount} unread
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Stay up to date with your project invitations and membership activity.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="md"
          leftIcon={<CheckCheck size={16} />}
          disabled={unreadCount === 0 || loading}
          loading={markingAll}
          onClick={() => void handleMarkAllAsRead()}
        >
          Mark all as read
        </Button>
      </div>

      {/* ── Filter Tabs & Helper Label ────────────────────────────────────── */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-xl bg-slate-100 p-1 self-start">
          <button
            type="button"
            onClick={() => setActiveTab('ALL')}
            className={[
              'rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors',
              activeTab === 'ALL'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800',
            ].join(' ')}
          >
            All Notifications ({totalCount || notifications.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('UNREAD')}
            className={[
              'rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors',
              activeTab === 'UNREAD'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800',
            ].join(' ')}
          >
            Unread ({unreadCount})
          </button>
        </div>

        <span className="text-xs text-slate-400">
          Membership actions auto-update project permissions
        </span>
      </div>

      {/* Feedback / Error Banners */}
      {banner && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-700 flex items-center justify-between">
          <span>{banner}</span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="font-semibold underline ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-700 flex items-center justify-between">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="font-semibold underline ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ── Content ───────────────────────────────────────────────────────── */}
      {loading ? (
        <div className="flex flex-col gap-4">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : visibleNotifications.length === 0 ? (
        <Card>
          <EmptyState
            icon={Bell}
            title={
              activeTab === 'UNREAD'
                ? 'No unread notifications'
                : 'No notifications yet'
            }
            description={
              activeTab === 'UNREAD'
                ? "You're completely caught up! Switch to All Notifications to view past activity."
                : 'Project invitations, join requests, and status updates will appear here.'
            }
            action={
              activeTab === 'UNREAD'
                ? {
                    label: 'View all notifications',
                    onClick: () => setActiveTab('ALL'),
                  }
                : undefined
            }
          />
        </Card>
      ) : (
        <div className="flex flex-col gap-6">
          {bucketLabels.map(({ key, label }) => {
            const items = groupedNotifications[key]
            if (items.length === 0) return null

            return (
              <section key={key} className="flex flex-col gap-3">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">
                  {label}
                </h2>

                <div className="flex flex-col gap-2.5">
                  {items.map((notification) => {
                    const { Icon, bgClass } = getNotificationIcon(
                      notification.type,
                    )
                    const isBusy = busyId === notification.id

                    const pendingInvite =
                      notification.type === 'PROJECT_INVITATION' &&
                      notification.relatedEntityId
                        ? invitationMap.get(notification.relatedEntityId)
                        : undefined

                    const pendingReq =
                      notification.type === 'JOIN_REQUEST_CREATED' &&
                      notification.relatedEntityId
                        ? joinRequestMap.get(notification.relatedEntityId)
                        : undefined

                    const relatedProject = notification.relatedProjectId
                      ? projectMap.get(notification.relatedProjectId)
                      : undefined

                    const projectName =
                      pendingInvite?.projectName ??
                      pendingReq?.projectName ??
                      relatedProject?.name ??
                      notification.relatedProject?.name ??
                      null

                    const actorName =
                      pendingInvite?.invitedBy.name ??
                      pendingReq?.user.name ??
                      null

                    const displayMessage = pendingInvite
                      ? `${pendingInvite.invitedBy.name} invited you to join ${pendingInvite.projectName}`
                      : pendingReq
                        ? `${pendingReq.user.name} requested to join ${pendingReq.projectName}`
                        : notification.message

                    const detailsTarget = relatedProject
                      ? notification.type === 'JOIN_REQUEST_CREATED'
                        ? `/projects/${relatedProject.id}/members`
                        : `/projects/${relatedProject.id}`
                      : null

                    return (
                      <Card
                        key={notification.id}
                        padding={false}
                        className={[
                          'px-5 py-4 transition-colors',
                          !notification.isRead
                            ? 'border-indigo-200 bg-indigo-50/20'
                            : 'border-slate-200 bg-white',
                        ].join(' ')}
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          {/* Left: Icon + Text */}
                          <div className="flex items-start gap-3.5 min-w-0">
                            <div
                              className={[
                                'flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl',
                                bgClass,
                              ].join(' ')}
                            >
                              <Icon size={18} />
                            </div>

                            <div className="flex flex-col gap-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                {!notification.isRead && (
                                  <span
                                    className="h-2 w-2 rounded-full bg-indigo-600 flex-shrink-0"
                                    title="Unread"
                                  />
                                )}
                                {actorName && (
                                  <span className="font-medium text-slate-700">
                                    {actorName}
                                  </span>
                                )}
                                {projectName && (
                                  <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                                    {projectName}
                                  </span>
                                )}
                              </div>

                              <p
                                className={[
                                  'text-sm leading-snug',
                                  !notification.isRead
                                    ? 'font-semibold text-slate-900'
                                    : 'font-medium text-slate-700',
                                ].join(' ')}
                              >
                                {displayMessage}
                              </p>

                              <span className="text-xs text-slate-400">
                                {formatNotificationTime(notification.createdAt)}
                              </span>
                            </div>
                          </div>

                          {/* Right: Inline Actions */}
                          <div className="flex flex-wrap items-center gap-2 self-end sm:self-center flex-shrink-0">
                            {pendingInvite && (
                              <>
                                <Button
                                  type="button"
                                  variant="primary"
                                  size="sm"
                                  leftIcon={<Check size={14} />}
                                  loading={isBusy}
                                  onClick={() =>
                                    void handleInvitationAction(
                                      notification,
                                      pendingInvite,
                                      'accept',
                                    )
                                  }
                                  className="bg-indigo-600 hover:bg-indigo-700"
                                >
                                  Accept
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  disabled={isBusy}
                                  onClick={() =>
                                    void handleInvitationAction(
                                      notification,
                                      pendingInvite,
                                      'reject',
                                    )
                                  }
                                >
                                  Decline
                                </Button>
                              </>
                            )}

                            {pendingReq && (
                              <>
                                <Button
                                  type="button"
                                  variant="primary"
                                  size="sm"
                                  leftIcon={<UserCheck size={14} />}
                                  loading={isBusy}
                                  onClick={() =>
                                    void handleJoinRequestAction(
                                      notification,
                                      pendingReq,
                                      'approve',
                                    )
                                  }
                                  className="bg-indigo-600 hover:bg-indigo-700"
                                >
                                  Approve
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  leftIcon={<X size={14} />}
                                  disabled={isBusy}
                                  onClick={() =>
                                    void handleJoinRequestAction(
                                      notification,
                                      pendingReq,
                                      'reject',
                                    )
                                  }
                                >
                                  Reject
                                </Button>
                              </>
                            )}

                            {!pendingInvite && !pendingReq && detailsTarget && (
                              <Link
                                to={detailsTarget}
                                onClick={() => {
                                  if (!notification.isRead) {
                                    void handleMarkAsRead(notification.id)
                                  }
                                }}
                                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
                              >
                                <Info size={13} />
                                <span>Details</span>
                              </Link>
                            )}

                            {!notification.isRead &&
                              !pendingInvite &&
                              !pendingReq && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    void handleMarkAsRead(notification.id)
                                  }
                                  className="rounded-lg px-2 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50 transition-colors disabled:opacity-50"
                                >
                                  Mark read
                                </button>
                              )}
                          </div>
                        </div>
                      </Card>
                    )
                  })}
                </div>
              </section>
            )
          })}

          {/* Footer Status / Load More */}
          <div className="flex justify-center pt-2 pb-4">
            {page < totalPages ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                loading={loadingMore}
                onClick={handleLoadMore}
              >
                Load older notifications
              </Button>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-500 shadow-xs">
                <Check size={13} className="text-emerald-600" />
                All notifications loaded
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
