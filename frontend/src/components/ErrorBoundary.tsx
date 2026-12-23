import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'
import { AlertTriangle, RotateCcw } from 'lucide-react'
import { ProjectFlowLogo } from './logo'
import { Button } from './ui/Button'
import { Card } from './ui/Card'

type ErrorBoundaryProps = {
  children: ReactNode
}

type ErrorBoundaryState = {
  hasError: boolean
  errorMessage: string | null
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: null,
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unhandled UI error:', error, errorInfo)
  }

  private handleReload = () => {
    window.location.reload()
  }

  private handleGoHome = () => {
    window.location.assign('/')
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col bg-slate-50">
          <header className="px-6 py-5 sm:px-8">
            <ProjectFlowLogo size="md" />
          </header>

          <main className="flex flex-1 items-center justify-center px-4 pb-16">
            <Card className="w-full max-w-md rounded-2xl p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                <AlertTriangle size={22} aria-hidden="true" />
              </div>

              <h1 className="mt-5 text-lg font-bold text-slate-900">
                Something went wrong
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                {this.state.errorMessage ??
                  'An unexpected error interrupted this page. Try reloading to continue.'}
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={this.handleGoHome}
                >
                  Back to Home
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  leftIcon={<RotateCcw size={15} />}
                  onClick={this.handleReload}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  Reload Page
                </Button>
              </div>
            </Card>
          </main>
        </div>
      )
    }

    return this.props.children
  }
}
