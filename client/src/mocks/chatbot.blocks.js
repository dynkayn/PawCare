import { tierLabel } from '../utils/pricing'

export function serviceBlock(service) {
  return {
    type: 'service',
    serviceType: service.type,
    id: service.id,
    name: service.name,
    duration: service.duration,
    description: service.description,
    image: service.image,
    priceTiers: service.priceTiers.map((t) => ({ ...t, label: tierLabel(t) })),
    action: { name: 'book_service', payload: { serviceId: service.id } },
  }
}

export function productBlock(product) {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: product.salePrice != null ? product.salePrice : product.price,
    image: product.images?.[0]?.url || '',
  }
}

export function slotsBlock(slots, date) {
  return {
    type: 'slots',
    label: 'Chọn khung giờ còn trống:',
    payload: { date },
    items: slots.map((s) => ({ value: s.time, label: s.time, disabled: !s.available })),
  }
}

export function confirmBlock(summary) {
  return {
    type: 'confirm',
    title: 'Xác nhận lịch hẹn',
    summary,
    actions: [
      { name: 'confirm_appointment', label: 'Xác nhận' },
      { name: 'cancel_appointment', label: 'Hủy' },
    ],
  }
}

export function appointmentBlock(details) {
  return {
    type: 'appointment',
    title: 'Đặt lịch thành công',
    details,
  }
}
