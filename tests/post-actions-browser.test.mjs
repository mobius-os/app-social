import assert from 'node:assert/strict'
import { mkdtemp, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { CSS } from '../theme.js'
import { renderLayout } from './helpers/layoutBrowser.mjs'

// A touch screen always shows the buttons, and they reach below the header row.
test('edit and delete never paint over the post text on a touch screen', { skip: !process.env.CHROME_BIN && 'CHROME_BIN is required' }, async () => {
  const folder = await mkdtemp(join(tmpdir(), 'social-post-actions-'))
  try {
    const file = join(folder, 'fixture.html')
    await writeFile(file, `<style>:root{--font:sans-serif;--bg:#000;--text:#fff}*{box-sizing:border-box}body{margin:0}${CSS}</style>
      <article class="cn-post is-mine"><span class="cn-avatar">s</span><div class="cn-post-main">
        <div class="cn-post-head"><button class="cn-person"><span class="cn-person-name">@sample</span></button>
          <time class="cn-meta cn-post-time">Dec 25, 13:36</time>
          <div class="cn-own-actions"><button class="cn-own-action">E</button><button class="cn-own-action">D</button></div></div>
        <div class="cn-post-body"><p class="cn-post-copy">${'Sample text '.repeat(12)}</p></div></div></article>`)
    const result = await renderLayout(process.env.CHROME_BIN, file, { width: 390, height: 400, drive: async send => {
      await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 400, deviceScaleFactor: 1, mobile: true })
      await send('Emulation.setTouchEmulationEnabled', { enabled: true })
      const { result: { value } } = await send('Runtime.evaluate', { returnByValue: true, expression: `(() => {
        const at = name => document.querySelector(name).getBoundingClientRect()
        const actions = document.querySelector('.cn-own-actions')
        return { touch: matchMedia('(hover: none)').matches, background: getComputedStyle(actions).backgroundColor,
          overDate: at('.cn-post-time').right > at('.cn-own-actions').left, target: at('.cn-own-action').width }
      })()` })
      return value
    } })
    assert.deepEqual(result, { touch: true, background: 'rgba(0, 0, 0, 0)', overDate: false, target: 44 })
  } finally { await rm(folder, { recursive: true, force: true }) }
})
