export default function Card({ children, className = '', hover = false, as: Tag = 'div', ...rest }) {
  return (
    <Tag
      className={`card ${hover ? 'transition-shadow hover:shadow-card-hover' : ''} ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  )
}
