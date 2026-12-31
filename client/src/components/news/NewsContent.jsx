// Hien noi dung bai viet. Moi dong la mot khoi:
// '## ' tieu de, '### ' tieu de nho, '- ' gach dau dong, '|a|b|' dong bang, '!/duong-dan' anh, con lai la doan van.
export function parseContent(content = '') {
  const blocks = []
  for (const raw of content.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    const last = blocks[blocks.length - 1]
    if (line.startsWith('### ')) blocks.push({ type: 'h3', text: line.slice(4) })
    else if (line.startsWith('## ')) blocks.push({ type: 'h2', text: line.slice(3) })
    else if (line.startsWith('!/')) blocks.push({ type: 'image', src: line.slice(1) })
    else if (line.startsWith('- ')) {
      if (last?.type === 'list') last.items.push(line.slice(2))
      else blocks.push({ type: 'list', items: [line.slice(2)] })
    } else if (line.startsWith('|')) {
      const cells = line.split('|').slice(1, -1).map((c) => c.trim())
      if (last?.type === 'table') last.rows.push(cells)
      else blocks.push({ type: 'table', rows: [cells] })
    } else blocks.push({ type: 'p', text: line })
  }
  return blocks
}

function Block({ block, title }) {
  switch (block.type) {
    case 'h2':
      return <h2 className="!mt-10 font-display text-xl font-extrabold text-forest-700 md:text-2xl">{block.text}</h2>
    case 'h3':
      return <h3 className="!mt-7 text-lg font-bold text-ink-900">{block.text}</h3>
    case 'image':
      return (
        <img
          src={block.src}
          alt={`Minh họa: ${title}`}
          loading="lazy"
          className="mx-auto !my-7 h-auto max-h-[560px] w-auto max-w-full rounded-2xl"
        />
      )
    case 'list':
      return (
        <ul className="list-disc space-y-1.5 pl-6 marker:text-forest-700">
          {block.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      )
    case 'table': {
      const [head, ...rows] = block.rows
      return (
        <div className="overflow-x-auto rounded-2xl border-2 border-forest-700">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-sand-300 text-forest-800">
              <tr>
                {head.map((cell, i) => (
                  <th key={i} scope="col" className="px-4 py-3 font-bold">{cell}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200 bg-white">
              {rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, i) =>
                    i === 0 ? (
                      <th key={i} scope="row" className="px-4 py-3 font-semibold text-ink-900">{cell}</th>
                    ) : (
                      <td key={i} className="px-4 py-3">{cell}</td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    }
    default:
      return <p>{block.text}</p>
  }
}

export default function NewsContent({ content, title }) {
  return (
    <div className="space-y-4 leading-relaxed text-ink-800">
      {parseContent(content).map((block, i) => (
        <Block key={i} block={block} title={title} />
      ))}
    </div>
  )
}
