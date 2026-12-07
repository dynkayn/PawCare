import { tierLabel } from '../utils/pricing'

export function textBlock(text) {
  return { type: 'text', text }
}

export function has(text, keywords) {
  return keywords.some((k) => text.includes(k))
}

export function priceSummary(service) {
  return service.priceTiers
    .map((t) => `${tierLabel(t)}: ${new Intl.NumberFormat('vi-VN').format(t.price)} đ`)
    .join('\n')
}
