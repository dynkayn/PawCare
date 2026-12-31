const PAGE_SIZE = 100 // muc toi da server cho phep moi trang

// Goi API lan luot tung trang cho den khi lay du moi dong (dung khi xuat file)
export async function fetchAllPages(fetcher, params = {}) {
  const items = []
  let page = 1
  let total = 0
  do {
    // eslint-disable-next-line no-await-in-loop
    const data = await fetcher({ ...params, page, pageSize: PAGE_SIZE })
    total = data.total
    if (!data.items?.length) break
    items.push(...data.items)
    page += 1
  } while (items.length < total)
  return items
}

export function toCsv(header, rows) {
  return [header, ...rows]
    .map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n')
}

// Them BOM de Excel doc dung tieng Viet
export function downloadCsv(filename, header, rows) {
  const blob = new Blob([`\uFEFF${toCsv(header, rows)}`], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
