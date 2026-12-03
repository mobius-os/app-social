import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { mkdtemp, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import test from 'node:test'
import { CSS } from '../theme.js'
import { renderLayout } from './helpers/layoutBrowser.mjs'

// The shell's shipped base colours in each mode; the neutral roles fall back.
const PALETTES = {
  dark: '--bg:#000000;--surface:#171717;--surface-2:#212121;--border:#2a2a2a;--text:#f5f5f5;--muted:#a8a8a8;--danger:#f87171;--danger-text:#f87171',
  light: '--bg:#ffffff;--surface:#f6f5f3;--surface-2:#e8e6e2;--border:#d4d1cc;--text:#1c1b1a;--muted:#6b6864;--danger:#ef4444;--danger-text:#b91c1c',
}
const SHARED = "--font:sans-serif;--accent:#8b6cf7;--accent-fg:#ffffff;--danger-fill:#dc2626"

// WCAG contrast of a computed colour against a (possibly translucent) fill
// composited over the menu surface.
const channels = value => {
  const srgb = value.match(/^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.e-]+))?\)$/)
  if (srgb) return [...srgb.slice(1, 4).map(c => Number(c) * 255), Number(srgb[4] ?? 1)]
  const rgb = value.match(/^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)$/)
  if (rgb) return [...rgb.slice(1, 4).map(Number), Number(rgb[4] ?? 1)]
  throw new Error(`Unparsed colour ${value}`)
}
const over = (top, base) => { const [r, g, b, a] = channels(top), under = channels(base); return [r, g, b].map((c, i) => c * a + under[i] * (1 - a)) }
const luminance = rgb => rgb.map(c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 })
  .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0)
const contrast = (ring, fill, surface) => {
  const [a, b] = [luminance(over(ring, surface)), luminance(over(fill, surface))].sort((x, y) => y - x)
  return (a + 0.05) / (b + 0.05)
}

// Real keys and a real pointer over CDP: :focus-visible follows the input
// modality, which synthetic DOM events cannot set.
async function drive(send) {
  const evaluate = async expression => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text)
    return result.value
  }
  const until = async (expression, what) => {
    for (let i = 0; i < 200; i++) {
      if (await evaluate(expression)) return
      await new Promise(resolve => setTimeout(resolve, 10))
    }
    throw new Error(`Timed out waiting for ${what}`)
  }
  const keys = { Enter: [13, '\r'], ArrowDown: [40], Escape: [27] }
  const press = async key => {
    const [code, text] = keys[key]
    await send('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', key, code: key, windowsVirtualKeyCode: code, text })
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key, windowsVirtualKeyCode: code })
  }
  const mouse = async (type, [x, y]) => send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: type === 'mouseMoved' ? 0 : 1 })
  const centre = async selector => evaluate(`(() => { const b = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2] })()`)
  const item = element => `(() => {
    const el = ${element}, style = getComputedStyle(el)
    return { label: el.textContent, focusVisible: el.matches(':focus-visible'), outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth, outlineColor: style.outlineColor, outlineOffset: style.outlineOffset,
      background: style.backgroundColor, inBody: el.closest('.cn-gm-menu')?.parentElement === document.body }
  })()`
  const focused = () => evaluate(item('document.activeElement'))
  const menuOpen = "!!document.querySelector('.cn-gm-menu')"

  await until("document.querySelectorAll('.cn-gm-row').length === 2", 'the member rows')
  const colours = await evaluate(`(() => {
    const probe = value => { const p = document.createElement('i'); p.style.color = value; document.body.append(p); const c = getComputedStyle(p).color; p.remove(); return c }
    return { accent: probe('var(--accent)'), wash: probe('var(--cn-wash)'), danger: probe('var(--danger-fill)'),
      ink: probe('var(--accent-fg)'), surface: probe('var(--surface)') }
  })()`)

  // Pointer first, as a fresh visitor: a click opens the menu (focusing its
  // first item without a ring) and hovering another item gets only the wash.
  const row = await centre('.cn-gm-list li:nth-child(2) .cn-gm-row')
  await mouse('mouseMoved', row); await mouse('mousePressed', row); await mouse('mouseReleased', row)
  await until(menuOpen, 'the pointer-opened menu')
  const clicked = await focused()
  await mouse('mouseMoved', await centre('.cn-gm-menu button:nth-of-type(2)'))
  const hovered = await evaluate(item("document.querySelector('.cn-gm-menu button:nth-of-type(2)')"))
  // A click outside closes it.
  const outside = await centre('.cn-gm-count')
  await mouse('mousePressed', outside); await mouse('mouseReleased', outside)
  await until(`!${menuOpen}`, 'the pointer-opened menu to close')

  // Keyboard: Enter on a member row opens the menu with its first item
  // focused, arrows move through it and Escape returns to the row.
  await evaluate("document.querySelectorAll('.cn-gm-row')[1].focus()")
  await press('Enter')
  await until(menuOpen, 'the keyboard-opened menu')
  const steps = [await focused()]
  for (let i = 0; i < 3; i++) { await press('ArrowDown'); steps.push(await focused()) }
  await press('Escape')
  await until(`!${menuOpen}`, 'the menu to close')
  await until("document.activeElement === document.querySelectorAll('.cn-gm-row')[1]", 'focus to return to the member row')

  return { colours, steps, clicked, hovered }
}

const modules = process.env.SOCIAL_NODE_MODULES
test('member menu shows a clear ring on keyboard focus and only the wash under the pointer, in both modes', {
  skip: (!process.env.CHROME_BIN || !modules) && 'CHROME_BIN and SOCIAL_NODE_MODULES are required',
}, async () => {
  const folder = await mkdtemp(join(tmpdir(), 'social-member-menu-'))
  try {
    const require = createRequire(join(modules, 'package.json'))
    const { rolldown } = await import(pathToFileURL(require.resolve('rolldown')))
    const settings = fileURLToPath(new URL('../ui/GroupDetails.jsx', import.meta.url))
    const fixture = join(folder, 'fixture.jsx')
    await writeFile(fixture, `
      import { createRoot } from 'react-dom/client'
      import GroupSettings from ${JSON.stringify(settings)}
      window.fetch = async () => new Response('{}', { status: 404 })
      const me = { host: 'owner.example', handle: 'owner' }
      const group = { gid: 'g1', name: 'Sample group', host: me.host, request_status: 'accepted',
        members: [{ host: me.host, handle: 'owner' }, { host: 'member.example', handle: 'member' }] }
      const noop = () => {}
      createRoot(document.querySelector('#app')).render(<GroupSettings group={group} me={me} knownHandles={{}}
        onClose={noop} onUpdated={noop} onDeleted={noop} onOpenPerson={noop} onMessage={noop} showToast={noop} />)
      const open = () => { const nav = [...document.querySelectorAll('.cn-gs-nav-item')].find(b => b.textContent.startsWith('Members'))
        nav ? nav.click() : requestAnimationFrame(open) }
      open()
    `)
    const bundle = await rolldown({
      input: fixture, platform: 'browser', tsconfig: false,
      resolve: { alias: {
        '@openai/apps-sdk-ui/components/Icon': join(modules, '@openai/apps-sdk-ui/dist/es/components/Icon/index.js'),
        react: join(modules, 'react'), 'react-dom': join(modules, 'react-dom'),
      } },
      transform: { define: { 'process.env.NODE_ENV': "'production'" }, jsx: 'react-jsx', target: 'es2022' },
    })
    let code
    try { code = (await bundle.generate({ format: 'es', codeSplitting: false })).output[0].code }
    finally { await bundle.close() }

    for (const [mode, width] of [['dark', 390], ['light', 1280]]) {
      const html = join(folder, `${mode}.html`)
      await writeFile(html, `<style>:root{${SHARED};${PALETTES[mode]}}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text)}${CSS}</style><div id="app"></div><script type="module">${code}</script>`)
      const { colours, steps, clicked, hovered } = await renderLayout(process.env.CHROME_BIN, html, { width, height: 860, drive })
      const where = `${mode} at ${width}px: ${JSON.stringify({ colours, steps, clicked, hovered })}`
      assert.deepEqual(steps.map(step => step.label), ['View profile', 'Message', 'Make admin', 'Remove from group'], where)
      for (const step of steps) {
        assert.equal(step.inBody, true, `the menu is portaled to <body>; ${where}`)
        assert.equal(step.focusVisible, true, where)
        assert.equal(step.outlineStyle, 'solid', where)
        assert.equal(step.outlineWidth, '2px', where)
        assert.equal(step.outlineOffset, '-2px', where)
        // The inset ring sits on the item's own fill, so it must stand out from it.
        const ratio = contrast(step.outlineColor, step.background, colours.surface)
        assert.ok(ratio >= 3, `${step.label} ring is ${ratio.toFixed(2)}:1 on its fill; ${where}`)
      }
      for (const step of steps.slice(0, 3)) assert.equal(step.outlineColor, colours.accent, where)
      // On the red destructive fill the ring takes the item's own ink.
      assert.equal(steps[3].outlineColor, colours.ink, where)
      assert.equal(steps[0].background, colours.wash, where)
      assert.equal(steps[3].background, colours.danger, where)
      assert.equal(clicked.focusVisible, false, where)
      assert.equal(clicked.outlineStyle, 'none', `a pointer-opened menu shows no ring; ${where}`)
      assert.equal(hovered.focusVisible, false, where)
      assert.equal(hovered.outlineStyle, 'none', where)
      assert.equal(hovered.background, colours.wash, `hover keeps the neutral wash; ${where}`)
    }
  } finally { await rm(folder, { recursive: true, force: true }) }
})
