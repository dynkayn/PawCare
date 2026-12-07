import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react'

export default function Table({
  columns = [],
  rows = [],
  keyField = 'id',
  sort,
  onSort,
  loading = false,
  emptyMessage = 'Không có dữ liệu',
  renderCard,
}) {
  function handleSort(col) {
    if (!col.sortable || !onSort) return
    const direction = sort?.key === col.key && sort?.direction === 'asc' ? 'desc' : 'asc'
    onSort({ key: col.key, direction })
  }

  if (!loading && rows.length === 0) {
    return <p className="py-10 text-center text-sm text-neutral-500">{emptyMessage}</p>
  }

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase text-neutral-500">
            <tr>
              {columns.map((col) => (
                <th key={col.key} scope="col" className="px-4 py-3 font-semibold">
                  {col.sortable && onSort ? (
                    <button
                      type="button"
                      onClick={() => handleSort(col)}
                      className="inline-flex items-center gap-1 transition hover:text-neutral-700"
                    >
                      {col.title}
                      {sort?.key === col.key ? (
                        sort.direction === 'asc' ? (
                          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        )
                      ) : (
                        <ChevronsUpDown className="h-3.5 w-3.5 opacity-40" aria-hidden="true" />
                      )}
                    </button>
                  ) : (
                    col.title
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {rows.map((row) => (
              <tr key={row[keyField]} className="transition hover:bg-neutral-50">
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3 text-neutral-700">
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 md:hidden">
        {rows.map((row) => (renderCard ? renderCard(row) : null))}
      </div>
    </>
  )
}
