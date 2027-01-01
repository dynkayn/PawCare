// Hang doi cho cac thao tac lien quan cho trong: moi luc chi mot thao tac chay.
// Khoa nam trong bo nho nen chi dung khi server chay 1 instance; chay nhieu instance
// thi phai chuyen khoa nay sang co so du lieu hoac Redis.
let tail = Promise.resolve()

export function withBookingLock(task) {
  const result = tail.then(task)
  // Thao tac loi khong duoc lam ket hang doi
  tail = result.catch(() => {})
  return result
}
