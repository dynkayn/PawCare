import { useState } from 'react'
import { Plus, PawPrint, Scale } from 'lucide-react'
import ListState from '../ui/ListState'
import Button from '../ui/Button'
import PetFormModal from './PetFormModal'
import { useFetch } from '../../hooks/useFetch'
import { getMyPets } from '../../api/pets.api'
import { PET_TYPE_LABELS } from '../../utils/constants'
import { calculateAge } from '../../utils/format'
export default function StepPet({ selectedId, onSelect, service }) {
  const [modalOpen, setModalOpen] = useState(false)
  const { data: pets, loading, error, reload } = useFetch(() => getMyPets(), [])

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-neutral-900">Chọn thú cưng</h2>
          <p className="mt-1 text-sm text-neutral-600">
            Chọn bé cưng sẽ được chăm sóc. Giá dịch vụ được tính theo cân nặng.
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Thêm thú cưng mới
        </Button>
      </div>

      <div className="mt-5">
        <ListState
          loading={loading}
          error={error}
          isEmpty={!loading && !error && pets?.length === 0}
          onRetry={reload}
          title="Bạn chưa có thú cưng nào"
          description="Thêm hồ sơ thú cưng để bắt đầu đặt lịch."
          action={{ label: 'Thêm thú cưng', onClick: () => setModalOpen(true) }}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {pets?.map((pet) => {
              const isSelected = selectedId === pet.id
              return (
                <button
                  key={pet.id}
                  type="button"
                  onClick={() => onSelect(pet)}
                  className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                    isSelected
                      ? 'border-primary-500 bg-primary-50 ring-2 ring-primary-500/20'
                      : 'border-neutral-200 bg-white hover:border-neutral-300'
                  }`}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary-50 text-secondary-600">
                    <PawPrint className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-neutral-900">{pet.name}</p>
                    <p className="mt-0.5 text-xs text-neutral-500">
                      {PET_TYPE_LABELS[pet.species]} · {pet.breed} · {calculateAge(pet.birthDate)}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-neutral-700">
                      <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                      {pet.weight} kg
                    </p>
                    {service && (
                      <p className="mt-1.5 text-xs text-primary-600">
                        Giá dịch vụ:{' '}
                        {service.priceTiers?.length
                          ? service.priceTiers.find(
                              (t) => pet.weight >= t.minKg && pet.weight <= t.maxKg
                            )?.price ?? service.priceTiers[0].price
                          : 0}{' '}
                        đ
                      </p>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </ListState>
      </div>

      <PetFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={() => reload()}
      />
    </div>
  )
}
