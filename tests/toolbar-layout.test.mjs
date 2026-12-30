import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { CSS } from '../theme.js'
import { renderLayout } from './helpers/layoutBrowser.mjs'

const chrome = process.env.CHROME_BIN
const modules = process.env.SOCIAL_NODE_MODULES

test('the toolbar groups phone icons against the account and rests desktop tabs on the hairline', { skip: (!chrome || !modules) && 'CHROME_BIN and SOCIAL_NODE_MODULES are required' }, async () => {
  // The header itself is the kit's; Social's styles only arrange what is in it.
  const { KIT_CSS } = await import(pathToFileURL(join(modules, '../src/appkit/styles.js')))
  const folder = mkdtempSync(join(tmpdir(), 'social-toolbar-'))
  const nav = kind => `<nav class="cn-nav cn-nav-${kind}">${['Community','Chats','People'].map((name,i)=>`<button class="cn-nav-item${i?'':' is-active'}"><svg></svg><span class="cn-tab-label">${name}</span></button>`).join('')}</nav>`
  try {
    for (const width of [320,426,720,1280]) {
      const file = join(folder, `test-${width}.html`)
      const markup = `<style>:root{--font:sans-serif;--text:#111;--bg:#fff;--surface-2:#eee;--border:#ccc}*{box-sizing:border-box}body{margin:0}${KIT_CSS}${CSS}</style><div class="m-app cn-root"><header class="m-app-header cn-header"><div class="m-app-header__lead"><span class="m-app-header__icon"></span><div class="m-app-header__titles"><h1 class="m-app-header__title">Social</h1></div></div><div class="m-app-header__actions">${nav('wide')}${nav('mobile')}<div class="cn-header-chip"><span class="cn-avatar is-small"></span><span>@member</span></div></div></header></div><pre id="result"></pre><script>const nav=document.querySelector('.cn-nav-${width<720?'mobile':'wide'}'),r=nav.getBoundingClientRect(),a=document.querySelector('.cn-header-chip').getBoundingClientRect();document.querySelector('#result').textContent=JSON.stringify({width:innerWidth,title:document.querySelector('.m-app-header__title').scrollWidth-document.querySelector('.m-app-header__title').clientWidth,height:document.querySelector('.cn-header').getBoundingClientRect().height,gap:a.left-r.right,tabDrop:document.querySelector('.cn-header').getBoundingClientRect().bottom-nav.children[0].getBoundingClientRect().bottom,pill:[undefined,'::before'].some(part=>{const s=getComputedStyle(nav.children[0],part);return s.display!=='none'&&s.backgroundColor!=='rgba(0, 0, 0, 0)'}),overflow:document.documentElement.scrollWidth>innerWidth,buttons:[...nav.children].map(b=>{const r=b.getBoundingClientRect();return[r.width,r.height]}),labels:[...nav.querySelectorAll('.cn-tab-label')].map(n=>getComputedStyle(n).display)})</script>`
      const source = JSON.stringify(markup).replaceAll('<', '\\u003c')
      writeFileSync(file, `<iframe id="frame" style="width:${width}px;height:860px;border:0"></iframe><pre id="result"></pre><script>const f=document.querySelector('#frame');f.onload=()=>document.querySelector('#result').textContent=f.contentDocument.querySelector('#result').textContent;f.srcdoc=${source}</script>`)
      const geometry = await renderLayout(chrome, file, { width })
      assert.equal(geometry.width,width)
      assert.equal(geometry.overflow,false,JSON.stringify(geometry))
      assert.ok(geometry.gap>=0 && (width>=720 || geometry.gap<=8),JSON.stringify(geometry))
      if (width>=720) assert.ok(Math.abs(geometry.tabDrop)<1,JSON.stringify(geometry))
      assert.equal(geometry.pill,width<720,`only the phone icon is filled; ${JSON.stringify(geometry)}`)
      assert.equal(geometry.title,0,`the name is never cut short; ${JSON.stringify(geometry)}`)
      assert.ok(geometry.height<=60,JSON.stringify(geometry))
      assert.ok(geometry.buttons.every(([w,h])=>w>=44 && h>=44),JSON.stringify(geometry))
      assert.ok(geometry.labels.every(d=>width<720?d==='none':d!=='none'))
    }
  } finally { rmSync(folder,{recursive:true,force:true}) }
})

// A pointer device reveals the buttons on hover or focus. The date makes room
// only then, never while the pointer or the keyboard is in the replies. Headless
// Chrome has no mouse, so the fixture turns the pointer styles on itself.
test('the date steps aside only while the edit and delete buttons show', { skip: !chrome && 'CHROME_BIN is required' }, async () => {
  const folder = mkdtempSync(join(tmpdir(), 'social-post-date-'))
  const pointerCss = CSS.replaceAll('(hover: hover) and (pointer: fine)', 'all').replaceAll('(hover: none)', 'not all')
  try {
    const file = join(folder, 'fixture.html')
    writeFileSync(file, `<style>:root{--font:sans-serif;--bg:#000;--text:#fff}*{box-sizing:border-box;transition:none!important}body{margin:0}${pointerCss}</style>
      <article class="cn-post is-mine"><span class="cn-avatar">s</span><div class="cn-post-main">
        <div class="cn-post-head"><button class="cn-person"><span class="cn-person-name">@sample</span></button>
          <time class="cn-meta cn-post-time">Dec 25, 13:36</time>
          <div class="cn-own-actions"><button class="cn-own-action">E</button><button class="cn-own-action">D</button></div></div>
        <div class="cn-post-body"><p class="cn-post-copy">Sample text</p></div>
        <div class="cn-inline-replies"><p>A reply</p></div>
        <div class="cn-reply-composer"><textarea></textarea></div></div></article>`)
    const result = await renderLayout(chrome, file, { width: 900, height: 500, drive: async send => {
      const run = async expression => (await send('Runtime.evaluate', { returnByValue: true, expression })).result.value
      const look = () => run(`({ shown: getComputedStyle(document.querySelector('.cn-own-actions')).opacity === '1',
        aside: document.querySelector('.cn-post-time').getBoundingClientRect().right <= document.querySelector('.cn-own-actions').getBoundingClientRect().left })`)
      const point = async name => {
        const at = await run(`(() => { const r = document.querySelector('${name}').getBoundingClientRect(); return { x: r.left + 20, y: r.top + r.height / 2 } })()`)
        await send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...at })
        return look()
      }
      const focus = async name => { await run(`document.querySelector('${name}').focus()`); return look() }
      // Headless shell starts with the pointer on the post, so move it off before reading the resting state.
      const pointAway = () => send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 490 })
      await pointAway()
      const seen = { rest: await look(),
        post: await point('.cn-post-copy'), reply: await point('.cn-inline-replies') }
      await pointAway()
      return { ...seen, writing: await focus('textarea'), action: await focus('.cn-own-action') }
    } })
    const hidden = { shown: false, aside: false }, shown = { shown: true, aside: true }
    assert.deepEqual(result, { rest: hidden, post: shown, reply: hidden, writing: hidden, action: shown })
  } finally { rmSync(folder, { recursive: true, force: true }) }
})
