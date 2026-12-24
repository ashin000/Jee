// Store each chat, bookmark and answer independently. Changes on different
// devices to different chats never overwrite each other. Local navigation,
// an unfinished timed test and guest records stay on this device.
const keys = {
  chats: (c) => c.id,
  bookmarks: (b) => b.q.id,
  attempts: (a) => a.id,
}
export function changedRecords(before, after) {
  const changes = []
  if (before.settings !== after.settings) changes.push(['settings', after.settings])
  for (const [collection, key] of Object.entries(keys)) {
    if (before[collection] === after[collection]) continue
    const old = new Map(before[collection].map((row) => [key(row), row]))
    for (const row of after[collection]) {
      const id = key(row)
      if (old.get(id) !== row) changes.push([collection + '_' + id, row])
      old.delete(id)
    }
    for (const id of old.keys()) changes.push([collection + '_' + id, null])
  }
  return changes
}

export function applyRecords(state, changes) {
  const next = { ...state }
  const maps = {}
  for (const [id, value] of changes) {
    if (id === 'settings') {
      if (value && typeof value.name === 'string' && value.name.trim() && Number.isFinite(value.goal))
        next.settings = { ...next.settings, ...value }
      continue
    }
    const split = id.indexOf('_'),
      collection = id.slice(0, split),
      key = id.slice(split + 1)
    if (!Object.hasOwn(keys, collection) || !key) continue
    if (value && keys[collection](value) !== key) continue
    maps[collection] ??= new Map(state[collection].map((row) => [keys[collection](row), row]))
    if (value === null) maps[collection].delete(key)
    else maps[collection].set(key, value)
  }
  for (const [collection, map] of Object.entries(maps)) next[collection] = Array.from(map.values())
  if (maps.chats) next.chats.sort((a, b) => b.updated - a.updated)
  if (maps.attempts) next.attempts.sort((a, b) => a.time - b.time)
  return next
}
