// Tim kiem tieng Viet khong phan biet dau: "meo", "mèo", "MEO" deu khop "Mèo".
// Cach lam: bo dau tu khoa, roi bien moi chu cai goc thanh nhom ky tu gom moi dang co dau.
// Khong can them cot du lieu hay migrate - dung truc tiep voi $regex cua MongoDB.

const GROUPS = {
  a: 'aàáảãạăằắẳẵặâầấẩẫậ',
  e: 'eèéẻẽẹêềếểễệ',
  i: 'iìíỉĩị',
  o: 'oòóỏõọôồốổỗộơờớởỡợ',
  u: 'uùúủũụưừứửữự',
  y: 'yỳýỷỹỵ',
  d: 'dđ',
}

// Bo dau tieng Viet, chu thuong
export function removeVietnameseTones(input = '') {
  return String(input)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
}

function escapeRegex(ch) {
  return ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// Tao RegExp khop khong phan biet dau va hoa/thuong
export function vnRegex(search) {
  const base = removeVietnameseTones(String(search).trim()).normalize('NFC')
  const pattern = [...base]
    .map((ch) => (GROUPS[ch] ? `[${GROUPS[ch]}]` : escapeRegex(ch)))
    .join('')
  return new RegExp(pattern, 'i')
}

// Dung cho loc tren bo nho (mang JS)
export function vnIncludes(text, search) {
  return removeVietnameseTones(text).includes(removeVietnameseTones(String(search).trim()))
}
