import { app, auth, emulate } from './cloud.js'
import {
  connectFirestoreEmulator,
  collection,
  doc,
  onSnapshot,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  writeBatch,
} from 'firebase/firestore'
import { changedRecords } from './records.js'

const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
})
if (emulate) connectFirestoreEmulator(db, '127.0.0.1', 8080)
const records = (uid) => collection(db, 'users', uid, 'records')
export function listen(uid, apply, status) {
  return onSnapshot(
    records(uid),
    { includeMetadataChanges: true },
    (snapshot) => {
      try {
        const changes = snapshot
          .docChanges()
          .map((change) => [
            change.doc.id,
            change.type === 'removed' ? null : JSON.parse(change.doc.data().value),
          ])
        if (changes.length) apply(changes)
      } catch {
        status('Unreadable data')
        return
      }
      status(
        snapshot.metadata.hasPendingWrites
          ? 'Saving…'
          : snapshot.metadata.fromCache
            ? 'Local cache'
            : 'Synced',
      )
    },
    () => status('Sync unavailable'),
  )
}

export async function save(uid, before, after) {
  if (auth.currentUser?.uid !== uid || !auth.currentUser.emailVerified)
    throw new Error('Session changed')
  const changes = changedRecords(before, after)
  if (!changes.length) return
  const batch = writeBatch(db)
  for (const [id, value] of changes) {
    const ref = doc(records(uid), id)
    if (value === null) batch.delete(ref)
    else batch.set(ref, { value: JSON.stringify(value) })
  }
  await batch.commit()
}
