import { useNavigate } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { Button } from './ui/Button'
import { Card } from './ui/Card'

type AccessDeniedProps = {
  title?: string
  description?: string
  primaryLabel?: string
  primaryTo?: string
}

export function AccessDenied({
  title = 'Access denied',
  description = "You don't have permission to access this project. Contact an administrator if you believe this is an error.",
  primaryLabel = 'Dashboard',
  primaryTo = '/dashboard',
}: AccessDeniedProps) {
  const navigate = useNavigate()

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md rounded-2xl p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
          <Lock size={22} aria-hidden="true" />
        </div>

        <h2 className="mt-5 text-lg font-bold text-slate-900">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          {description}
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => navigate(-1)}
            className="flex-1 sm:flex-initial sm:min-w-[120px]"
          >
            Go Back
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => navigate(primaryTo)}
            className="flex-1 sm:flex-initial sm:min-w-[120px] bg-indigo-600 hover:bg-indigo-700"
          >
            {primaryLabel}
          </Button>
        </div>
      </Card>
    </div>
  )
}
