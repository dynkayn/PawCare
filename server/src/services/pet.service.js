import { Pet } from '../models/Pet.js'
import { Appointment } from '../models/Appointment.js'
import { withBookingLock } from '../utils/bookingLock.js'
import { ApiError } from '../utils/ApiError.js'
import { idOf } from '../utils/ids.js'

function serialize(pet) {
  const p = typeof pet.toObject === 'function' ? pet.toObject() : pet
  return {
    id: idOf(p),
    ownerId: String(p.ownerId),
    name: p.name,
    species: p.species,
    breed: p.breed,
    birthDate: p.birthDate,
    weight: p.weight,
    note: p.note || '',
  }
}

export async function listPets(ownerId) {
  const pets = await Pet.find({ ownerId: String(ownerId) }).sort({ name: 1 })
  return pets.map(serialize)
}

export async function createPet(ownerId, payload) {
  const pet = await Pet.create({ ...payload, ownerId: String(ownerId) })
  return serialize(pet)
}

export async function updatePet(ownerId, id, payload) {
  const pet = await Pet.findOne({ _id: id, ownerId: String(ownerId) })
  if (!pet) throw ApiError.notFound('Không tìm thấy thú cưng')
  const fields = ['name', 'species', 'breed', 'birthDate', 'weight', 'note']
  fields.forEach((field) => {
    if (payload[field] !== undefined) pet[field] = payload[field]
  })
  await pet.save()
  return serialize(pet)
}

// Dung chung khoa voi dat lich de khong xoa dung luc lich moi dang duoc luu
export function deletePet(ownerId, id) {
  return withBookingLock(() => removePet(ownerId, id))
}

async function removePet(ownerId, id) {
  const pet = await Pet.findOne({ _id: id, ownerId: String(ownerId) })
  if (!pet) throw ApiError.notFound('Không tìm thấy thú cưng')
  const upcoming = await Appointment.exists({
    petId: idOf(pet),
    status: { $in: ['pending', 'confirmed'] },
    endTime: { $gt: new Date() },
  })
  if (upcoming) {
    throw ApiError.conflict('Bé đang có lịch hẹn sắp tới, vui lòng hủy lịch trước khi xóa hồ sơ')
  }
  await pet.deleteOne()
  return { message: 'Đã xóa thú cưng' }
}

export { serialize as serializePet }
