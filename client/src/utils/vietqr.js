// Tao noi dung ma VietQR (chuan EMVCo / Napas 247) ngay tren trinh duyet:
// so tai khoan va so tien khong phai gui cho dich vu tao anh nao ben ngoai.
export const BANKS = [
  { bin: '970407', name: 'Techcombank' },
  { bin: '970436', name: 'Vietcombank' },
  { bin: '970415', name: 'VietinBank' },
  { bin: '970418', name: 'BIDV' },
  { bin: '970405', name: 'Agribank' },
  { bin: '970422', name: 'MB Bank' },
  { bin: '970416', name: 'ACB' },
  { bin: '970432', name: 'VPBank' },
  { bin: '970423', name: 'TPBank' },
  { bin: '970403', name: 'Sacombank' },
  { bin: '970441', name: 'VIB' },
  { bin: '970443', name: 'SHB' },
  { bin: '970437', name: 'HDBank' },
]

export const bankName = (bin) => BANKS.find((b) => b.bin === bin)?.name || 'Ngân hàng'

// Noi dung chuyen khoan: chi chu va so vi nhieu ngan hang bo dau gach. "ord-1a2b" -> "PAWCARE ORD1A2B"
export const transferContent = (orderId) => `PAWCARE ${String(orderId).replace(/[^a-z0-9]/gi, '').toUpperCase()}`

const field = (id, value) => `${id}${String(value.length).padStart(2, '0')}${value}`

// CRC-16/CCITT-FALSE
export function crc16(text) {
  let crc = 0xffff
  for (const char of text) {
    crc ^= char.charCodeAt(0) << 8
    for (let i = 0; i < 8; i += 1) {
      crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

export function buildVietQr({ bin, account, amount, content }) {
  const receiver = field('00', bin) + field('01', account)
  const body =
    field('00', '01') +
    field('01', '12') + // ma dung mot lan, co san so tien
    field('38', field('00', 'A000000727') + field('01', receiver) + field('02', 'QRIBFTTA')) +
    field('53', '704') +
    field('54', String(Math.round(amount))) +
    field('58', 'VN') +
    field('62', field('08', content)) +
    '6304'
  return body + crc16(body)
}
