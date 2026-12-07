import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Select from '../ui/Select'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { petSchema } from '../../utils/validators'
import { createPet, updatePet } from '../../api/pets.api'
import { PET_TYPES } from '../../utils/constants'

export default function PetFormModal({ open, onClose, pet, onSaved }) {
  const isEdit = Boolean(pet)
  const [saving, setSaving] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(petSchema),
    defaultValues: {
      name: pet?.name || '',
      species: pet?.species || 'dog',
      breed: pet?.breed || '',
      birthDate: pet?.birthDate || '',
      weight: pet?.weight || '',
      note: pet?.note || '',
    },
  })

  useEffect(() => {
    if (!open) return
    reset({
      name: pet?.name || '',
      species: pet?.species || 'dog',
      breed: pet?.breed || '',
      birthDate: pet?.birthDate || '',
      weight: pet?.weight || '',
      note: pet?.note || '',
    })
  }, [open, pet, reset])

  async function onSubmit(values) {
    setSaving(true)
    try {
      if (isEdit) {
        await updatePet(pet.id, values)
        toast.success('Cập nhật thú cưng thành công')
      } else {
        await createPet(values)
        toast.success('Thêm thú cưng thành công')
      }
      onSaved?.()
      onClose()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Cập nhật thú cưng' : 'Thêm thú cưng mới'}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Hủy
          </Button>
          <Button onClick={handleSubmit(onSubmit)} loading={saving}>
            {isEdit ? 'Lưu thay đổi' : 'Thêm thú cưng'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input label="Tên thú cưng" error={errors.name?.message} {...register('name')} />
        <Select
          label="Loài"
          options={PET_TYPES}
          error={errors.species?.message}
          {...register('species')}
        />
        <Input
          label="Giống"
          placeholder="Corgi, Mèo vàng, Shiba..."
          error={errors.breed?.message}
          {...register('breed')}
        />
        <Input
          label="Ngày sinh"
          type="date"
          error={errors.birthDate?.message}
          {...register('birthDate')}
        />
        <Input
          label="Cân nặng (kg)"
          type="number"
          step="0.1"
          placeholder="5.5"
          hint="Cân nặng quyết định mức giá dịch vụ"
          error={errors.weight?.message}
          {...register('weight')}
        />
        <Input
          label="Ghi chú (không bắt buộc)"
          placeholder="Tính cách, thói quen, dị ứng..."
          error={errors.note?.message}
          {...register('note')}
        />
      </form>
    </Modal>
  )
}
