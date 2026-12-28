import test from 'node:test'
import assert from 'node:assert/strict'
import { peopleRows, sharedHandles, groupPeople, matchingPeople, peopleNeedle } from '../ui/newConversation.js'

const ada = { handle: 'Ada', host: 'first.example' }
const other = { handle: 'ada', host: 'second.example' }
const bo = { handle: 'bo', host: 'third.example', bio: 'Skiing' }

test('a shared handle is found with all its distinct addresses, leaving the entries as they are', () => {
  const members = [ada, bo, other, { ...ada, host: 'FIRST.example' }, { host: 'x' }, { host: 'y' }]
  assert.deepEqual([...groupPeople(members).values()], [[ada, other], [bo], [members[4]], [members[5]]])
  assert.deepEqual(sharedHandles(members), ['ada'])
  assert.deepEqual(members[0], { handle: 'Ada', host: 'first.example' })
})

test('instant matches work by handle, address and bio without losing a second address', () => {
  const users = [ada, other, bo]
  const matches = text => matchingPeople(users, peopleNeedle(text))
  assert.deepEqual(matches('  @ADA '), [ada, other])
  assert.deepEqual(matches('SECOND.'), [other])
  assert.deepEqual(matches('ski'), [bo])
  assert.equal(matches('@'), users)
})

const links = (...hosts) => () => hosts
const nobody = links()

test('entries linked to one account are one row, for search too', () => {
  const directory = [other, bo, ada]
  const linked = links(ada.host, other.host)
  const hosts = (users, options) => peopleRows(users, { linked, ...options }).map(user => user.host)
  assert.deepEqual(peopleRows(directory, { linked, me: ada }), [{ ...ada, merged: [other.host, ada.host] }, bo])
  assert.deepEqual(hosts([other], { directory, feed: [{ ...ada, created_at: 1 }] }), [ada.host])
  assert.deepEqual(hosts([other], { directory, exactHost: other.host }), [other.host])
  assert.deepEqual(hosts([ada, other], { exactHost: other.host }), [other.host], 'never the same person twice')
  // Which one: already chosen, then a chat, then recent posts.
  const feed = [{ ...ada, created_at: 20 }, { ...other, pending: true, created_at: 80 }]
  const conversations = [{ peer: other.host }]
  assert.deepEqual(hosts([other, ada], { feed }), [ada.host])
  assert.deepEqual(hosts([ada, other], { feed, conversations }), [other.host])
  assert.deepEqual(hosts([ada, other], { feed, conversations, prefer: user => user.host === ada.host }), [ada.host])
})

test('entries nobody confirmed stay separate and reachable, each with its address', () => {
  const shown = user => ({ ...user, showHost: true })
  assert.deepEqual(peopleRows([ada, bo, other], { linked: nobody }), [shown(ada), shown(other), bo])
  assert.deepEqual(peopleRows([ada, other], { linked: links(ada.host) }), [shown(ada), shown(other)])
  // Sharing my handle hides nobody from me.
  assert.deepEqual(peopleRows([ada, other], { linked: nobody, me: ada }).filter(user => user.host !== ada.host), [shown(other)])
})

test('a person’s addresses are banned together, and stay apart while only some are', () => {
  const linked = links(ada.host, other.host)
  const row = banned => peopleRows([ada, other], { linked, isBanned: host => banned.includes(host) })
  assert.deepEqual(row([]), [{ ...ada, merged: [ada.host, other.host] }])
  assert.deepEqual(row([ada.host, other.host]), row([]))
  assert.deepEqual(row([other.host]), [{ ...ada, showHost: true }, { ...other, showHost: true }])
})

test('someone claiming a linked handle never lends that row their details', () => {
  const fake = { handle: 'ada', host: 'fake.example', bio: 'Not Ada' }
  const rows = peopleRows([fake, ada, other], {
    linked: links(ada.host, other.host), feed: [{ ...fake, created_at: 99 }],
  })
  assert.deepEqual(rows, [{ ...fake, showHost: true }, { ...ada, merged: [ada.host, other.host], showHost: true }])
})

test('only a matching, linked registry record links addresses, and it is reused', async t => {
  const api = await import('../api.js?links-test')
  const record = { handle: 'ada', linked: true, hosts: ['FIRST.example', other.host] }
  let requests = 0
  let answer
  t.mock.method(globalThis, 'fetch', async () => { requests++; return answer() })
  for (const [handle, reply] of [
    ['bob', () => Response.json(record)],
    ['cy', () => Response.json({ ...record, handle: 'cy', linked: false })],
    ['di', () => Response.json({ ...record, handle: 'di', hosts: null })],
    ['ed', () => new Response('', { status: 404 })],
  ]) {
    answer = reply
    await api.loadLinkedHosts(handle)
    assert.deepEqual(api.linkedHosts(handle), [], handle)
  }
  answer = () => Response.json(record)
  await Promise.all([api.loadLinkedHosts('ada'), api.loadLinkedHosts('ada')])
  assert.deepEqual(api.linkedHosts('ada'), [ada.host, other.host])
  assert.equal(requests, 5)
  // Once the registry stops answering, an old answer no longer counts.
  const now = Date.now()
  t.mock.method(Date, 'now', () => now + 61_000)
  answer = () => new Response('', { status: 503 })
  await api.loadLinkedHosts('ada')
  assert.deepEqual(api.linkedHosts('ada'), [])
})

test('warmup, People and Chats share one read and refresh; live searches stay independent', async t => {
  const api = await import('../api.js?directory-test')
  let reads = 0
  const writes = []
  const requests = []
  const oldWindow = globalThis.window
  t.after(() => { globalThis.window = oldWindow })
  globalThis.window = { mobius: { storage: {
    async get() { reads++; return { users: [ada], cached_at: Date.now() - 65000 } },
    async set(path, data) { writes.push([path, data.users]) },
  } } }
  t.mock.method(globalThis, 'fetch', async url => {
    requests.push(url)
    return Response.json({ users: url.endsWith('q=') ? [ada, other, bo] : [bo] })
  })
  const stale = []
  const results = await Promise.all([
    api.loadDirectory({ background: true }),
    api.loadDirectory({ onStale: users => stale.push(users) }),
    api.loadDirectory(),
  ])
  assert.equal(reads, 1)
  assert.deepEqual(stale, [[ada]])
  assert.deepEqual(results, Array(3).fill([ada, other, bo]))
  assert.deepEqual(await api.loadDirectory(), [ada, other, bo])
  assert.equal(requests.length, 1)
  assert.deepEqual((await api.searchPeople('bo')).users, [bo])
  assert.equal(requests.length, 2)
  assert.deepEqual(api.cachedPeople(), [ada, other, bo])
  assert.deepEqual(writes, [['cache/people.json', [ada, other, bo]]])
})

test('failed refresh releases the shared request for retry', async t => {
  const api = await import('../api.js?directory-retry')
  let requests = 0
  t.mock.method(globalThis, 'fetch', async () => ++requests === 1
    ? new Response('', { status: 502 }) : Response.json({ users: [ada] }))
  const oldWindow = globalThis.window
  t.after(() => { globalThis.window = oldWindow })
  globalThis.window = {}
  await assert.rejects(api.loadDirectory(), { status: 502 })
  assert.deepEqual(await api.loadDirectory(), [ada])
})

test('losing access removes the saved directory', async t => {
  const api = await import('../api.js?directory-forbidden')
  const writes = []
  const oldWindow = globalThis.window
  t.after(() => { globalThis.window = oldWindow })
  globalThis.window = { mobius: { storage: {
    async get() { return { users: [ada], cached_at: 0 } },
    async set(path, data) { writes.push([path, data]) },
  } } }
  t.mock.method(globalThis, 'fetch', async () => new Response('', { status: 403 }))
  await assert.rejects(api.loadDirectory(), { status: 403 })
  assert.equal(api.cachedPeople(), null)
  assert.deepEqual(writes, [['cache/people.json', null]])
})

test('opening People moves a queued warm-up read to the front', async t => {
  const api = await import('../api.js?directory-priority')
  const requests = []
  let releaseFeed
  t.mock.method(globalThis, 'fetch', url => {
    requests.push(url.replace('/api/services/social/', ''))
    if (url.includes('feed')) return new Promise(resolve => { releaseFeed = () => resolve(Response.json({ posts: [] })) })
    return Promise.resolve(Response.json({ users: [ada] }))
  })
  const oldWindow = globalThis.window
  t.after(() => { globalThis.window = oldWindow })
  globalThis.window = {}
  const feed = api.getFeed()
  const warm = api.loadDirectory({ background: true })
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(requests.length, 1)
  assert.deepEqual(await api.loadDirectory(), [ada])
  assert.deepEqual(await warm, [ada])
  assert.deepEqual(requests, ['feed?limit=30', 'people?q='])
  releaseFeed()
  await feed
})
