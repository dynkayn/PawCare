import { Component } from 'react'
import { AlertTriangle, RotateCw, Home } from 'lucide-react'

/**
 * Bắt lỗi render để một lỗi cục bộ không làm trắng toàn bộ ứng dụng.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    // Co y in loi ra console de dev biet trang nao bi crash
    // eslint-disable-next-line no-console
    console.error('PawCare render error:', error, info?.componentStack)
  }

  handleReload = () => {
    window.location.reload()
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-50 px-4">
        <div className="card w-full max-w-md p-6 text-center md:p-8">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-lg font-extrabold text-ink-900">
            Trang này gặp sự cố khi tải
          </h1>
          <p className="mt-2 text-sm text-ink-600">
            Có thể do đường truyền bị ngắt tạm thời. Vui lòng tải lại trang để tiếp tục.
          </p>
          <pre className="mt-3 max-h-24 overflow-auto rounded-lg bg-ink-100 p-2 text-left text-[11px] text-ink-500">
            {String(error?.message || error)}
          </pre>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              <RotateCw className="h-4 w-4" aria-hidden="true" />
              Tải lại trang
            </button>
            <a
              href="/"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-ink-300 bg-white px-5 text-sm font-medium text-ink-800 transition hover:bg-ink-50"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              Về trang chủ
            </a>
          </div>
        </div>
      </div>
    )
  }
}
