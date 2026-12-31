// Cai dat cua hang mac dinh
export const DEFAULT_SETTINGS = {
  storeName: 'PawCare',
  address: '123 Nguyễn Văn Linh, Phường 7, Quận 5, TP. Hồ Chí Minh',
  phone: '0909 123 456',
  email: 'contact@pawcare.vn',
  openTime: '08:00',
  closeTime: '20:00',
  capacity: 3,
  slotStep: 30,
  // Tai khoan nhan chuyen khoan (de trong so tai khoan thi tat cach thanh toan nay)
  bankBin: import.meta.env.VITE_BANK_BIN || '970407',
  bankAccount: import.meta.env.VITE_BANK_ACCOUNT || '',
  bankHolder: import.meta.env.VITE_BANK_HOLDER || '',
}