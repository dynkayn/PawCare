import SectionHeading from '../ui/SectionHeading'

// Wrapper tuong thich nguoc: giu API cu (title, subtitle, align, action) nhung render bang SectionHeading moi.
// align='center' | 'left' | 'between'
export default function SectionTitle({ title, subtitle, align = 'left', action, className = '', as }) {
  return (
    <SectionHeading
      title={title}
      subtitle={subtitle}
      align={align}
      action={action}
      className={className}
      as={as}
    />
  )
}
