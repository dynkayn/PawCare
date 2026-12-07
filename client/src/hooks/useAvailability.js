import { useFetch } from './useFetch'
import { getAvailability } from '../api/appointments.api'

export function useAvailability(date, serviceId) {
  const { data, loading, error, reload } = useFetch(
    () => (date && serviceId ? getAvailability(date, serviceId) : Promise.resolve([])),
    [date, serviceId]
  )

  return { slots: data || [], loading, error, reload }
}
