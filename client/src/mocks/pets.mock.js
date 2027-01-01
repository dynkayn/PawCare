import { getDb, saveDb } from './db'
import { delay, fail, paginate, uid } from './helpers'

export async function mockGetPets() {
  await delay()
  const db = getDb()
  const session = getSessionUser()
  return db.pets.filter((p) => p.ownerId === session.userId)
}

function getSessionUser() {
  const session = window.localStorage.getItem('pawcare.session.v1')
  return session ? JSON.parse(session) : { userId: null }
}

export async function mockCreatePet(payload) {
  await delay()
  const db = getDb()
  const session = getSessionUser()
  const pet = {
    id: uid('pet'),
    ownerId: session.userId,
    name: payload.name,
    species: payload.species,
    breed: payload.breed,
    birthDate: payload.birthDate,
    weight: Number(payload.weight),
    note: payload.note || '',
  }
  db.pets.push(pet)
  saveDb()
  return pet
}

export async function mockUpdatePet(id, payload) {
  await delay()
  const db = getDb()
  const pet = db.pets.find((p) => p.id === id)
  if (!pet) fail('Không tìm thấy thú cưng', 404)
  Object.assign(pet, payload, { weight: Number(payload.weight ?? pet.weight) })
  saveDb()
  return pet
}

export async function mockDeletePet(id) {
  await delay()
  const db = getDb()
  const index = db.pets.findIndex((p) => p.id === id)
  if (index === -1) fail('Không tìm thấy thú cưng', 404)
  const upcoming = db.appointments.some(
    (a) => a.petId === id && ['pending', 'confirmed'].includes(a.status) && new Date(a.endTime) > new Date()
  )
  if (upcoming) fail('Bé đang có lịch hẹn sắp tới, vui lòng hủy lịch trước khi xóa hồ sơ', 409)
  db.pets.splice(index, 1)
  saveDb()
  return { message: 'Đã xóa thú cưng' }
}

export { paginate }
