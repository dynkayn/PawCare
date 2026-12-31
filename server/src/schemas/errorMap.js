import { z } from 'zod'

// Thong bao loi mac dinh cua zod bang tieng Viet. Chi dung khi schema khong tu ghi message
// (vd. thieu truong, sai kieu, gia tri enum la) - message rieng trong schema van duoc uu tien.
function fieldName(issue) {
  return issue.path.length ? `"${issue.path.join('.')}"` : 'dữ liệu'
}

export function vietnameseErrorMap(issue, ctx) {
  const field = fieldName(issue)
  switch (issue.code) {
    case z.ZodIssueCode.invalid_type:
      if (issue.received === 'undefined' || issue.received === 'null') {
        return { message: `Thiếu thông tin bắt buộc: ${field}` }
      }
      return { message: `Trường ${field} sai kiểu dữ liệu` }
    case z.ZodIssueCode.invalid_enum_value:
      return {
        message: `Giá trị "${issue.received}" của ${field} không hợp lệ (chỉ nhận: ${issue.options.join(', ')})`,
      }
    case z.ZodIssueCode.invalid_string:
      return { message: `Trường ${field} không đúng định dạng` }
    case z.ZodIssueCode.too_small:
      return { message: `Trường ${field} quá ngắn hoặc quá nhỏ` }
    case z.ZodIssueCode.too_big:
      return { message: `Trường ${field} quá dài hoặc quá lớn` }
    default:
      return { message: ctx.defaultError && `Trường ${field} không hợp lệ` }
  }
}

z.setErrorMap(vietnameseErrorMap)
