import { useFetch } from './useFetch'
import { getAvailability, getAvailabilityDays } from '../api/appointments.api'

export function useAvailability(date, serviceId) {
  const { data, loading, error, reload } = useFetch(
    () => (date && serviceId ? getAvailability(date, serviceId) : Promise.resolve([])),
    [date, serviceId]
  )

  return { slots: data || [], loading, error, reload }
}

// Tong quan 30 ngay: [{ date, open, total, status: 'open' | 'few' | 'full' }].
// Loi thi bo qua nhan tren ngay, khach van chon ngay va xem gio nhu thuong.
export function useAvailabilityDays(serviceId) {
  const { data, reload } = useFetch(
    () => (serviceId ? getAvailabilityDays(serviceId) : Promise.resolve([])),
    [serviceId]
  )
  return { days: data || [], reload }
}
