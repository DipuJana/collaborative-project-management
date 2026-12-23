import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, LayoutDashboard, Map as MapIcon } from 'lucide-react'
import { ProjectFlowLogo } from '../components/logo'
import { Button } from '../components/ui/Button'
import { useAuth } from '../features/auth/useAuth'

export default function NotFoundPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  const primaryTo = isAuthenticated ? '/dashboard' : '/'
  const primaryLabel = isAuthenticated ? 'Back to Dashboard' : 'Back to Home'

  return (
    <div className="flex min-h-screen flex-col bg-slate-50/60">
      {/* Top-left brand logo */}
      <header className="px-6 py-5 sm:px-8">
        <Link to="/" className="inline-flex">
          <ProjectFlowLogo size="md" />
        </Link>
      </header>

      {/* Centered 404 content */}
      <main className="flex flex-1 flex-col items-center justify-center px-6 pb-20 text-center">
        {/* Stylized 404 graphic */}
        <div
          aria-hidden="true"
          className="relative flex select-none items-center justify-center gap-1 sm:gap-2"
        >
          <span className="text-[96px] font-extrabold leading-none tracking-tight text-slate-200 sm:text-[132px]">
            4
          </span>

          <div className="relative flex items-center justify-center">
            <span className="text-[96px] font-extrabold leading-none tracking-tight text-slate-200 sm:text-[132px]">
              0
            </span>
            <div className="absolute flex h-14 w-14 -rotate-6 items-center justify-center rounded-2xl border border-slate-200/80 bg-white shadow-md sm:h-16 sm:w-16">
              <MapIcon size={28} className="text-indigo-600" />
            </div>
          </div>

          <span className="text-[96px] font-extrabold leading-none tracking-tight text-slate-200 sm:text-[132px]">
            4
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Page not found.
        </h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">
          The page you&apos;re looking for doesn&apos;t exist or may have been
          moved to a different location.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="md"
            leftIcon={<ArrowLeft size={16} />}
            onClick={() => navigate(-1)}
          >
            Go Back
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            leftIcon={<LayoutDashboard size={16} />}
            onClick={() => navigate(primaryTo)}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            {primaryLabel}
          </Button>
        </div>
      </main>
    </div>
  )
}
