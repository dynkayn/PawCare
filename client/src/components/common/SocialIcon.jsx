const PATHS = {
  tiktok:
    'M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 0 1-2.6 2.5 2.6 2.6 0 0 1 0-5.2c.3 0 .5 0 .8.1V9.6a5.7 5.7 0 0 0-.8-.1 5.7 5.7 0 1 0 5.7 5.7V9a7.4 7.4 0 0 0 4.3 1.4V7.3a4.3 4.3 0 0 1-3.2-1.5z',
  messenger:
    'M12 3C7 3 3 6.7 3 11.3c0 2.6 1.3 4.9 3.3 6.4V21l3-1.7c.9.3 1.8.4 2.7.4 5 0 9-3.7 9-8.4S17 3 12 3zm1 11.2-2.3-2.4-4.4 2.4 4.9-5.2 2.3 2.4 4.4-2.4-4.9 5.2z',
  facebook:
    'M14 9h3V6h-3c-2 0-3.5 1.5-3.5 3.5V11H8v3h2.5v7h3v-7H16l.5-3h-3V9.5c0-.3.2-.5.5-.5z',
  instagram:
    'M12 8.5A3.5 3.5 0 1 0 12 15.5 3.5 3.5 0 0 0 12 8.5zm0 5.8A2.3 2.3 0 1 1 12 9.7a2.3 2.3 0 0 1 0 4.6zM16.8 7.6a.9.9 0 1 1-1.8 0 .9.9 0 0 1 1.8 0zM12 4c-2.2 0-2.5 0-3.3.1-.9 0-1.5.2-2 .4-.6.2-1 .5-1.5 1-.5.5-.8.9-1 1.5-.2.5-.4 1.1-.4 2C3.8 9.5 3.8 9.8 3.8 12s0 2.5.1 3.3c0 .9.2 1.5.4 2 .2.6.5 1 1 1.5.5.5.9.8 1.5 1 .5.2 1.1.4 2 .4.8.1 1.1.1 3.3.1s2.5 0 3.3-.1c.9 0 1.5-.2 2-.4.6-.2 1-.5 1.5-1 .5-.5.8-.9 1-1.5.2-.5.4-1.1.4-2 .1-.8.1-1.1.1-3.3s0-2.5-.1-3.3c0-.9-.2-1.5-.4-2-.2-.6-.5-1-1-1.5-.5-.5-.9-.8-1.5-1-.5-.2-1.1-.4-2-.4-.8-.1-1.1-.1-3.2-.1z',
  youtube:
    'M21 8.2a2.5 2.5 0 0 0-1.8-1.8C17.6 6 12 6 12 6s-5.6 0-7.2.4A2.5 2.5 0 0 0 3 8.2 26 26 0 0 0 2.6 12 26 26 0 0 0 3 15.8a2.5 2.5 0 0 0 1.8 1.8C6.4 18 12 18 12 18s5.6 0 7.2-.4a2.5 2.5 0 0 0 1.8-1.8 26 26 0 0 0 .4-3.8 26 26 0 0 0-.4-3.8zM10 15V9l5.2 3-5.2 3z',
}

export default function SocialIcon({ name, className = 'h-4 w-4' }) {
  // Instagram ve bang net (khung bo goc + ong kinh) cho ro rang o kich thuoc nho
  if (name === 'instagram') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className={className}
        aria-hidden="true"
        focusable="false"
      >
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="3.8" />
        <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" />
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d={PATHS[name]} />
    </svg>
  )
}
