import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { CSS } from '../theme.js'
import { renderLayout } from './helpers/layoutBrowser.mjs'

const chrome = process.env.CHROME_BIN

// Base colours only, as a shell from before the neutral roles provides them.
const BASE = '--font:sans-serif;--bg:#000000;--surface:#171717;--surface-2:#212121;--text:#f5f5f5;--border:#2a2a2a;--accent:#8b6cf7;--accent-fg:#000000;--muted:#a8a8a8'
// A shell that ships the roles: each one distinct, so the test sees which won.
const ROLES = '--accent-fill:#6341d8;--strong-fill:#123456;--strong-fg:#fedcba;--focus-edge:#00ff00;--hover-wash:#ff0000;--sel-fill:#0000ff;--btn-fill:#abcdef'

async function roles(rootVars) {
  const folder = mkdtempSync(join(tmpdir(), 'social-neutral-roles-'))
  const file = join(folder, 'test.html')
  // The send button sits inside .cn-root; the GIF sheet and member menu are
  // portaled straight to <body>, outside it, exactly as Gifs.jsx and
  // GroupDetails.jsx render them.
  writeFileSync(file, `<style>:root{${rootVars}}*{box-sizing:border-box}body{margin:0}${CSS}</style>
    <div class="cn-root"><div class="cn-composer-pill"><button class="cn-composer-send" type="button"><svg viewBox="0 0 1 1"></svg></button></div></div>
    <div class="cn-scrim cn-gif-scrim"><div class="cn-sheet cn-gif-sheet"><label class="cn-gif-search"><input></label><button class="cn-btn cn-btn-secondary" type="button">Try again</button></div></div>
    <div class="cn-gm-menu" role="menu"><button type="button" role="menuitem">Make admin</button></div>
    <pre id="result"></pre>
    <script>
      const probe = (el) => { const p = document.createElement('i'); el.append(p); return p }
      const colour = (el, value) => { const p = probe(el); p.style.color = value; const c = getComputedStyle(p).color; p.remove(); return c }
      const send = document.querySelector('.cn-composer-send')
      const sheet = document.querySelector('.cn-gif-sheet')
      const menu = document.querySelector('.cn-gm-menu')
      document.querySelector('#result').textContent = JSON.stringify({
        sendFill: getComputedStyle(send, '::before').backgroundColor,
        sendInk: getComputedStyle(send).color,
        text: colour(document.body, 'var(--text)'),
        bg: colour(document.body, 'var(--bg)'),
        sheetFocusEdge: colour(sheet, 'var(--cn-focus-edge, transparent)'),
        menuWash: colour(menu, 'var(--cn-wash, transparent)'),
        rootFocusEdge: colour(document.querySelector('.cn-root'), 'var(--cn-focus-edge, transparent)'),
      })
    </script>`)
  try {
    return await renderLayout(chrome, file, { width: 390 })
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}

test('neutral roles fall back to base colours on a shell without them, including portaled sheets and menus', { skip: !chrome && 'CHROME_BIN is not configured' }, async () => {
  const result = await roles(BASE)
  // Send is chat's violet disc; without --accent-fill it uses the accent.
  assert.equal(result.sendFill, 'rgb(139, 108, 247)', JSON.stringify(result))
  assert.equal(result.sendInk, 'rgb(0, 0, 0)', 'the theme\'s --accent-fg arrow')
  // Sheets and menus outside .cn-root still resolve the roles.
  const transparent = 'rgba(0, 0, 0, 0)'
  assert.notEqual(result.sheetFocusEdge, transparent, JSON.stringify(result))
  assert.notEqual(result.menuWash, transparent, JSON.stringify(result))
  assert.equal(result.sheetFocusEdge, result.rootFocusEdge, JSON.stringify(result))
})

test('a shell that ships the neutral roles decides them everywhere', { skip: !chrome && 'CHROME_BIN is not configured' }, async () => {
  const result = await roles(`${BASE};${ROLES}`)
  assert.equal(result.sendFill, 'rgb(99, 65, 216)', 'the shell\'s --accent-fill decides Send')
  assert.equal(result.sendInk, 'rgb(0, 0, 0)', 'the theme\'s --accent-fg arrow')
  assert.equal(result.sheetFocusEdge, 'rgb(0, 255, 0)', JSON.stringify(result))
  assert.equal(result.menuWash, 'rgb(255, 0, 0)', JSON.stringify(result))
})
