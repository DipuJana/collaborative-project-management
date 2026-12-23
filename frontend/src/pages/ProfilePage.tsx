import { useNavigate } from 'react-router-dom'
import { LogOut, Pencil } from 'lucide-react'
import { useAuth } from '../features/auth/useAuth'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { Card, CardContent, CardHeader } from '../components/ui/Card'

export default function ProfilePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <div className="flex flex-col gap-6 max-w-3xl mx-auto">
      {/* ── Page Header ───────────────────────────────────────────────────── */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Profile &amp; Account
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your personal information and account settings.
        </p>
      </div>

      {/* ── Identity Card ─────────────────────────────────────────────────── */}
      <Card className="p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4 min-w-0">
            <Avatar name={user?.name ?? 'User'} size="xl" />
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-slate-900 truncate">
                {user?.name ?? 'User'}
              </h2>
              <p className="text-sm text-slate-500 truncate">
                {user?.email ?? ''}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<Pencil size={14} />}
            disabled
            title="Profile editing is coming soon"
            className="self-start sm:self-center flex-shrink-0"
          >
            Edit Profile
          </Button>
        </div>
      </Card>

      {/* ── Account Information Card ──────────────────────────────────────── */}
      <Card padding={false}>
        <CardHeader>
          <h2 className="text-sm font-bold text-slate-900">
            Account Information
          </h2>
        </CardHeader>

        <CardContent>
          <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-slate-500">
                Primary Email
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900 break-all">
                {user?.email ?? '—'}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-slate-500">
                Account ID
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900 font-mono">
                {user?.id ? `#${user.id}` : '—'}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      {/* ── Security Card ─────────────────────────────────────────────────── */}
      <Card padding={false}>
        <CardHeader>
          <h2 className="text-sm font-bold text-slate-900">Security</h2>
        </CardHeader>

        <CardContent>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Password</p>
              <p
                className="mt-1 text-base tracking-widest text-slate-700 select-none"
                aria-label="Password hidden"
              >
                ••••••••••••
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled
              title="Password changes are coming soon"
              className="self-start sm:self-center flex-shrink-0"
            >
              Change Password
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ── Sign Out Card ─────────────────────────────────────────────────── */}
      <Card className="p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Sign Out</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Sign out of your ProjectFlow account on this device.
            </p>
          </div>

          <Button
            type="button"
            variant="danger"
            size="sm"
            leftIcon={<LogOut size={15} />}
            onClick={handleLogout}
            className="self-start sm:self-center flex-shrink-0"
          >
            Log Out
          </Button>
        </div>
      </Card>
    </div>
  )
}
