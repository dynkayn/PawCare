import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, PawPrint, Scale } from 'lucide-react'
import Button from '../../components/ui/Button'
import ListState from '../../components/ui/ListState'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import PetFormModal from '../../components/booking/PetFormModal'
import { useFetch } from '../../hooks/useFetch'
import { getMyPets, deletePet } from '../../api/pets.api'
import { PET_TYPE_LABELS } from '../../utils/constants'
import { calculateAge } from '../../utils/format'

export default function MyPetsPage() {
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [removeLoading, setRemoveLoading] = useState(false)

  const { data: pets, loading, error, reload } = useFetch(() => getMyPets(), [])

  function openCreate() {
    setEditing(null)
    setModalOpen(true)
  }

  function openEdit(pet) {
    setEditing(pet)
    setModalOpen(true)
  }

  async function handleDelete() {
    setRemoveLoading(true)
    try {
      await deletePet(deleting.id)
      toast.success('Đã xóa thú cưng')
      setDeleting(null)
      reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setRemoveLoading(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>Thú cưng của tôi - PawCare</title>
      </Helmet>

      <div className="container-page py-8 md:py-12">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-neutral-900 md:text-3xl">
              Thú cưng của tôi
            </h1>
            <p className="mt-1.5 text-sm text-neutral-600">
              Quản lý hồ sơ thú cưng để đặt lịch nhanh hơn.
            </p>
          </div>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Thêm thú cưng
          </Button>
        </div>

        <div className="mt-8">
          <ListState
            loading={loading}
            error={error}
            isEmpty={!loading && !error && pets?.length === 0}
            onRetry={reload}
            title="Chưa có thú cưng nào"
            description="Thêm hồ sơ thú cưng để bắt đầu đặt lịch tại PawCare."
            action={{ label: 'Thêm thú cưng', onClick: openCreate }}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {pets?.map((pet) => (
                <article key={pet.id} className="card p-5">
                  <div className="flex items-start gap-3">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-600">
                      <PawPrint className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate text-base font-bold text-neutral-900">{pet.name}</h2>
                      <p className="mt-0.5 text-xs text-neutral-500">
                        {PET_TYPE_LABELS[pet.species]} · {pet.breed}
                      </p>
                    </div>
                  </div>

                  <dl className="mt-4 space-y-1.5 text-sm">
                    <div className="flex items-center justify-between">
                      <dt className="text-neutral-500">Ngày sinh</dt>
                      <dd className="font-medium text-neutral-800">{pet.birthDate}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-neutral-500">Tuổi</dt>
                      <dd className="font-medium text-neutral-800">
                        {calculateAge(pet.birthDate)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-neutral-500">Cân nặng</dt>
                      <dd className="inline-flex items-center gap-1 font-medium text-neutral-800">
                        <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                        {pet.weight} kg
                      </dd>
                    </div>
                  </dl>

                  {pet.note && (
                    <p className="mt-3 rounded-lg bg-neutral-50 p-2.5 text-xs text-neutral-600">
                      {pet.note}
                    </p>
                  )}

                  <div className="mt-4 flex gap-2 border-t border-neutral-100 pt-4">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => openEdit(pet)}
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Sửa
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      className="flex-1"
                      onClick={() => setDeleting(pet)}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Xóa
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </ListState>
        </div>
      </div>

      <PetFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        pet={editing}
        onSaved={reload}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={removeLoading}
        danger
        title="Xóa thú cưng"
        confirmText="Xóa"
        message={`Bạn có chắc muốn xóa hồ sơ "${deleting?.name}"? Hành động này không thể hoàn tác.`}
      />
    </>
  )
}