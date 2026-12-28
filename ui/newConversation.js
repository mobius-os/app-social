import { linkedHosts, loadLinkedHosts } from '../api.js'

// What the New conversation picker does with the people chosen. One person
// opens a direct chat unless "Create a group" is on; two or more always make
// a group; a group can also start with one invitee or with nobody yet.
export const memberLabel = user => (user.handle ? `@${user.handle}` : 'Social member')

export function newConversationPlan({ chosen, asGroup, name, canCreateGroup, created = null, busy = false }) {
  const isGroup = !!created || asGroup || chosen.length > 1
  // A blank name falls back to the members' handles; alone, a name is needed.
  const defaultName = chosen.map(memberLabel).join(', ').slice(0, 80)
  const groupName = name.trim() || defaultName
  const only = chosen[0]
  const action = created ? 'Open group'
    : isGroup ? 'Create group'
    : only ? `Message ${only.handle ? `@${only.handle}` : 'them'}`
    : 'Choose someone'
  const disabled = busy || (!created && (
    isGroup ? !canCreateGroup || !groupName : chosen.length === 0
  ))
  return { isGroup, groupForced: chosen.length > 1, defaultName, groupName, action, disabled }
}

// A handle is a display label, never a delivery address: anyone's Möbius can
// claim any handle. Entries are grouped only to find handles that are shared.
export function groupPeople(users) {
  const groups = new Map()
  const seen = new Set()
  for (const user of users) {
    const host = user.host?.trim().toLowerCase()
    if (!host || seen.has(host)) continue
    seen.add(host)
    const handle = user.handle?.trim().toLowerCase()
    const key = handle ? '@' + handle : host
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(user)
  }
  return groups
}

export const sharedHandles = users => [...groupPeople(users)]
  .filter(([, group]) => group.length > 1).map(([key]) => key.slice(1))

export const confirmSharedHandles = users => sharedHandles(users).map(loadLinkedHosts)

// Mirror the community directory while the authoritative search is in flight.
export const peopleNeedle = query => query.trim().replace(/^@/, '').toLowerCase()

export function matchingPeople(users, needle) {
  if (!needle) return users
  return users.filter(user =>
    `${user.handle || ''} ${user.host} ${user.bio || ''}`.toLowerCase().includes(needle))
}

// One row per person. Entries sharing a handle become one row only when the
// account registry links them to the same account; the row is then one of those
// entries, never a mix. Any other entry with that handle keeps its own row, and
// `showHost` tells such rows apart. `prefer` picks the entry already in use; a
// search for one exact address shows that entry. `merged` lists the addresses a
// row stands for. When only some of them are banned they stay apart, so a
// moderator can see and change each one.
export function peopleRows(users, {
  me, directory, conversations = [], feed = [], prefer = () => false, isBanned = () => false, exactHost,
  linked = linkedHosts,
} = {}) {
  const matches = groupPeople(users)
  // A search can return just one of several entries; the directory has the rest.
  const all = directory && directory !== users ? groupPeople([...users, ...directory]) : matches
  return Array.from(matches).flatMap(([key, found]) => {
    const group = all.get(key)
    if (group.length === 1) return group
    const hosts = linked(key.slice(1))
    const account = group.filter(user => hosts.includes(user.host.trim().toLowerCase()))
    const exact = account.find(user => user.host === exactHost)
    const alike = account.every(user => isBanned(user.host) === isBanned(account[0].host))
    const merged = account.length > 1 && alike
      ? exact || { ...inUse(account, { me, conversations, feed, prefer }), merged: account.map(user => user.host) }
      : null
    const rows = new Set(found.map(user => merged && account.includes(user) ? merged : user))
    return merged && account.length === group.length ? [...rows]
      : Array.from(rows, user => ({ ...user, showHost: true }))
  })
}

function inUse(account, { me, conversations, feed, prefer }) {
  const ranked = account.map(user => {
    const chat = conversations.find(item => item.peer === user.host)
    let posted = 0
    for (const post of feed) {
      if (post.host === user.host && !post.pending && post.created_at > posted) posted = post.created_at
    }
    return { user, self: user.host === me?.host, preferred: !!prefer(user), chat, posted }
  }).sort((a, b) => b.self - a.self || b.preferred - a.preferred || Number(!!b.chat) - Number(!!a.chat) ||
    (b.chat?.last_at || 0) - (a.chat?.last_at || 0) || b.posted - a.posted ||
    a.user.host.localeCompare(b.user.host))
  return ranked[0].user
}
