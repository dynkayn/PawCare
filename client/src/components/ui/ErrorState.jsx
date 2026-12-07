import { AlertCircle } from 'lucide-react'
import Button from './Button'

export default function ErrorState({ message = 'Đã có lỗi xảy ra', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 px-6 py-12 text-center">
      <AlertCircle className="h-10 w-10 text-red-500" aria-hidden="true" />
      <h3 className="mt-3 text-base font-semibold text-red-800">Không tải được dữ liệu</h3>
      <p className="mt-1 max-w-sm text-sm text-red-600">{message}</p>
      {onRetry && (
        <div className="mt-4">
          <Button onClick={onRetry} variant="outline">
            Thử lại
          </Button>
        </div>
      )}
    </div>
  )
}
