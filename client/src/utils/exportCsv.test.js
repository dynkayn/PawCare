import { describe, expect, it, vi } from 'vitest'
import { fetchAllPages, toCsv } from './exportCsv'

describe('fetchAllPages', () => {
  it('lay du moi trang va giu nguyen bo loc', async () => {
    const all = Array.from({ length: 230 }, (_, i) => i)
    const fetcher = vi.fn(async ({ page, pageSize }) => ({
      items: all.slice((page - 1) * pageSize, page * pageSize),
      total: all.length,
    }))
    expect(await fetchAllPages(fetcher, { status: 'pending' })).toEqual(all)
    expect(fetcher).toHaveBeenCalledTimes(3)
    expect(fetcher).toHaveBeenLastCalledWith({ status: 'pending', page: 3, pageSize: 100 })
  })

  it('dung lai khi khong con du lieu', async () => {
    const fetcher = vi.fn(async () => ({ items: [], total: 5 }))
    expect(await fetchAllPages(fetcher)).toEqual([])
    expect(fetcher).toHaveBeenCalledTimes(1)
  })
})

it('toCsv giu dung dau phay va dau nhay kep', () => {
  expect(toCsv(['Tên', 'Ghi chú'], [['Milo, Bơ', 'gọi "bé"'], [null, 0]])).toBe(
    '"Tên","Ghi chú"\n"Milo, Bơ","gọi ""bé"""\n"","0"'
  )
})
