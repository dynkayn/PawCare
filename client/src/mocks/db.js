import { createSeedDb } from './seed'
import { readDb, writeDb, clearDb, getSession, setSession } from './storage'
import { DEFAULT_HOME } from './seed/home'

let memoryDb = null

// Dam bao cac khoa duoc them moi ton tai trong db da luu tu phien truoc
function migrate(db) {
  if (!db.home) {
    db.home = {
      ...DEFAULT_HOME,
      banners: DEFAULT_HOME.banners.map((b) => ({ ...b })),
      intro: { ...DEFAULT_HOME.intro },
      galleryImages: [...(DEFAULT_HOME.galleryImages || [])],
    }
  }
  return db
}

export function getDb() {
  if (!memoryDb) {
    memoryDb = migrate(readDb() || createSeedDb())
    writeDb(memoryDb)
  }
  return memoryDb
}

export function saveDb() {
  if (memoryDb) writeDb(memoryDb)
}

export function resetDb() {
  memoryDb = createSeedDb()
  writeDb(memoryDb)
  return memoryDb
}

export function destroyDb() {
  memoryDb = null
  clearDb()
}

export { getSession, setSession }
