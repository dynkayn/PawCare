import { Inbox } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Button from './Button'

export default function EmptyState({ title = 'Chưa có dữ liệu', description, icon: Icon = Inbox, action }) {
  const navigate = useNavigate()
  const handleAction = action?.to ? () => navigate(action.to) : action?.onClick
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-6 py-12 text-center">
      <Icon className="h-10 w-10 text-neutral-400" aria-hidden="true" />
      <h3 className="mt-3 text-base font-semibold text-neutral-800">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-neutral-500">{description}</p>}
      {action && (
        <div className="mt-4">
          <Button onClick={handleAction} variant={action.variant || 'primary'}>
            {action.label}
          </Button>
        </div>
      )}
    </div>
  )
}
