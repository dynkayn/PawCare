const STORAGE_KEY = 'pawcare.db.v1'
const SESSION_KEY = 'pawcare.session.v1'

function readRaw() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function readDb() {
  return readRaw()
}

export function writeDb(db) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch {
    // Bo qua loi khi bo nho day du (vi du o che do private)
  }
}

export function clearDb() {
  window.localStorage.removeItem(STORAGE_KEY)
  window.localStorage.removeItem(SESSION_KEY)
}

export function getSession() {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function setSession(session) {
  try {
    if (session) {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    } else {
      window.localStorage.removeItem(SESSION_KEY)
    }
  } catch {
    // Bo qua loi
  }
}
