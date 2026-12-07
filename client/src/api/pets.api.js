import http from './http'
import { USE_MOCK } from '../utils/constants'
import {
  mockGetPets,
  mockCreatePet,
  mockUpdatePet,
  mockDeletePet,
} from '../mocks/pets.mock'

export function getMyPets() {
  if (USE_MOCK) return mockGetPets()
  return http.get('/pets').then((r) => r.data)
}

export function createPet(payload) {
  if (USE_MOCK) return mockCreatePet(payload)
  return http.post('/pets', payload).then((r) => r.data)
}

export function updatePet(id, payload) {
  if (USE_MOCK) return mockUpdatePet(id, payload)
  return http.put(`/pets/${id}`, payload).then((r) => r.data)
}

export function deletePet(id) {
  if (USE_MOCK) return mockDeletePet(id)
  return http.delete(`/pets/${id}`).then((r) => r.data)
}
