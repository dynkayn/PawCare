import { Scissors, PawPrint, Clock, Banknote } from 'lucide-react'
import Textarea from '../ui/Textarea'
import { formatPrice, formatDuration, formatDateTime } from '../../utils/format'
import { tierLabel } from '../../utils/pricing'

export default function StepConfirm({ service, pet, date, time, note, onNoteChange, price }) {
  const rows = [
    { icon: Scissors, label: 'Dịch vụ', value: service?.name },
    { icon: PawPrint, label: 'Thú cưng', value: pet ? `${pet.name} (${pet.weight} kg)` : null },
    { icon: Clock, label: 'Thời gian', value: date && time ? `${formatDateTime(`${date}T${time}`)}` : null },
    { icon: Banknote, label: 'Giá dịch vụ', value: formatPrice(price) },
  ]

  return (
    <div>
      <h2 className="text-lg font-bold text-neutral-900">Xác nhận thông tin</h2>
      <p className="mt-1 text-sm text-neutral-600">
        Kiểm tra lại thông tin trước khi xác nhận đặt lịch.
      </p>

      <dl className="mt-5 divide-y divide-neutral-100 rounded-xl border border-neutral-200 bg-white">
        {rows.map((row) => {
          const Icon = row.icon
          return (
            <div key={row.label} className="flex items-center gap-3 px-4 py-3.5">
              <Icon className="h-4 w-4 shrink-0 text-primary-600" aria-hidden="true" />
              <dt className="w-32 shrink-0 text-sm text-neutral-500">{row.label}</dt>
              <dd className="text-sm font-medium text-neutral-900">{row.value || '-'}</dd>
            </div>
          )
        })}
      </dl>

      {service?.priceTiers?.length > 0 && (
        <p className="mt-3 text-xs text-neutral-500">
          Giá áp dụng theo khoảng cân nặng: {tierLabel(
            service.priceTiers.find((t) => pet?.weight >= t.minKg && pet?.weight <= t.maxKg)
          )}
          . Thời lượng dự kiến {formatDuration(service.duration)}.
        </p>
      )}

      <div className="mt-6">
        <Textarea
          label="Ghi chú cho PawCare (không bắt buộc)"
          placeholder="Ví dụ: Bé hơi sợ tiếng máy sấy, vui lòng dùng máy sấy tay..."
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
        />
      </div>
    </div>
  )
}
