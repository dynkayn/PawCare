import { z } from 'zod'

// Thong bao loi mac dinh cua zod bang tieng Viet. Chi dung khi schema khong tu ghi message
// (vd. thieu truong, sai kieu, gia tri enum la) - message rieng trong schema van duoc uu tien.
function fieldName(issue) {
  return issue.path?.length ? `"${issue.path.join('.')}"` : 'dữ liệu'
}

export function vietnameseErrorMap(issue) {
  const field = fieldName(issue)
  switch (issue.code) {
    case 'invalid_type':
      if (issue.input === undefined || issue.input === null) {
        return `Thiếu thông tin bắt buộc: ${field}`
      }
      return `Trường ${field} sai kiểu dữ liệu`
    case 'invalid_value':
      return `Giá trị "${issue.input}" của ${field} không hợp lệ (chỉ nhận: ${issue.values.join(', ')})`
    case 'invalid_format':
      return `Trường ${field} không đúng định dạng`
    case 'too_small':
      return `Trường ${field} quá ngắn hoặc quá nhỏ`
    case 'too_big':
      return `Trường ${field} quá dài hoặc quá lớn`
    default:
      return `Trường ${field} không hợp lệ`
  }
}

z.config({ customError: vietnameseErrorMap })
