import { useLayoutEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

// Moi lan chuyen trang thi nhay ngay len dau trang (ke ca bam lai link cua trang dang mo).
// Khong cuon khi:
// - Bam nut Quay lai / Tien cua trinh duyet (POP): trinh duyet tu tra ve vi tri cu
// - Bo loc, o tim kiem trong trang: dieu huong kem state { keepScroll: true }
export default function ScrollToTop() {
  const { key, state } = useLocation()
  const type = useNavigationType()
  const keep = type === 'POP' || state?.keepScroll === true

  useLayoutEffect(() => {
    // 'instant' de bo qua scroll-behavior: smooth trong index.css
    if (!keep) window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [key, keep])

  return null
}
