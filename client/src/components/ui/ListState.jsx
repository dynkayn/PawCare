import Skeleton from './Skeleton'
import EmptyState from './EmptyState'
import ErrorState from './ErrorState'

export default function ListState({ loading, error, isEmpty, onRetry, children, ...emptyProps }) {
  if (loading) {
    return (
      <div className="space-y-3" aria-busy="true" aria-label="Đang tải dữ liệu">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} variant="card" className="h-24 w-full" />
        ))}
      </div>
    )
  }
  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />
  }
  if (isEmpty) {
    return <EmptyState {...emptyProps} />
  }
  return children
}
