import { useFetch } from './useFetch'
import { getCategories } from '../api/products.api'

// Danh muc san pham lay tu may chu, de menu va bo loc luon khop voi trang quan tri
export function useCategories() {
  const { data } = useFetch(() => getCategories(), [])
  return data || []
}
