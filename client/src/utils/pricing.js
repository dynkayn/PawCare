// Tinh gia dich vu theo khoang can nang cua thu cung
export function findPriceTier(priceTiers = [], weight = 0) {
  if (!priceTiers.length) return null
  const w = Number(weight) || 0
  const tier =
    priceTiers.find((t) => w >= t.minKg && (t.maxKg == null || w <= t.maxKg)) ||
    priceTiers[priceTiers.length - 1]
  return tier
}

export function calcServicePrice(service, pet) {
  if (!service) return 0
  const tier = findPriceTier(service.priceTiers, pet?.weight)
  return tier ? tier.price : 0
}

export function tierLabel(tier) {
  if (!tier) return ''
  if (tier.maxKg == null) return `Từ ${tier.minKg} kg`
  if (tier.minKg === tier.maxKg) return `${tier.minKg} kg`
  return `${tier.minKg} - ${tier.maxKg} kg`
}
