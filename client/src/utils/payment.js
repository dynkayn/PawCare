// Nhan hien thi cach thanh toan va tinh trang tien cua don hang
export const PAYMENT_METHOD = {
  cod: 'Thanh toán khi nhận hàng (COD)',
  bank_transfer: 'Chuyển khoản ngân hàng',
}

export const isTransfer = (order) => order?.paymentMethod === 'bank_transfer'
export const awaitsTransfer = (order) =>
  isTransfer(order) && order.paymentStatus !== 'paid' && order.status !== 'cancelled'

export function paymentInfo(order) {
  if (order?.paymentStatus === 'paid') {
    return isTransfer(order) && order.status === 'cancelled'
      ? { label: 'Chờ hoàn tiền', color: 'danger' }
      : { label: 'Đã thanh toán', color: 'success' }
  }
  if (awaitsTransfer(order)) {
    return order.transferReportedAt
      ? { label: 'Chờ xác nhận tiền', color: 'info' }
      : { label: 'Chờ chuyển khoản', color: 'warning' }
  }
  return { label: 'Chưa thanh toán', color: 'danger' }
}
