import { createLearner, type Learner } from "./learning.ts"
const dbName = "sayi-kasabasi"
let db: IDBDatabase
let tail = Promise.resolve()
const revisions = new WeakMap<Learner, number>()

export class StaleProfile extends Error {}

export async function initialize() {
  db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(dbName, 1)
    request.onupgradeneeded = () =>
      request.result.createObjectStore("profiles", { keyPath: "id" })
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)
  })
}

export function save(profile: Learner) {
  const snapshot = structuredClone(profile)
  const operation = tail.then(
    () =>
      new Promise<void>((resolve, reject) => {
        const tx = db.transaction("profiles", "readwrite")
        const records = tx.objectStore("profiles")
        const expected = revisions.get(profile) ?? 0
        let stale = false
        const read = records.get(profile.id)
        read.onsuccess = () => {
          if ((read.result?.revision ?? 0) !== expected) {
            stale = true
            tx.abort()
            return
          }
          records.put({ ...snapshot, revision: expected + 1 })
        }
        tx.oncomplete = () => {
          revisions.set(profile, expected + 1)
          resolve()
        }
        tx.onabort = () => reject(stale ? new StaleProfile() : tx.error)
        tx.onerror = () => reject(tx.error)
      }),
  )
  tail = operation.catch(() => {})
  return operation
}

export async function list(): Promise<Learner[]> {
  await tail
  return new Promise((resolve, reject) => {
    const req = db.transaction("profiles").objectStore("profiles").getAll()
    req.onsuccess = () => {
      for (const record of req.result)
        revisions.set(record, record.revision ?? 0)
      resolve(req.result)
    }
    req.onerror = () => reject(req.error)
  })
}

export function newProfile(alias: string) {
  return createLearner(
    crypto.randomUUID(),
    alias || "Kasaba yardımcısı",
    crypto.getRandomValues(new Uint32Array(1))[0],
  )
}
