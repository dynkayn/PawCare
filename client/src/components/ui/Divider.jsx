const TONES = {
  brand: 'via-brand-300',
  mint: 'via-mint-300',
  lilac: 'via-lilac-300',
  coral: 'via-coral-300',
  ink: 'via-ink-300',
}

// Duong ke gradient manh
export default function Divider({ className = '', tone = 'brand' }) {
  return (
    <span
      className={`block h-px w-full bg-gradient-to-r from-transparent ${
        TONES[tone] || TONES.brand
      } to-transparent ${className}`}
      role="presentation"
    />
  )
}
