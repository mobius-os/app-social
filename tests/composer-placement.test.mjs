import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { CSS } from '../theme.js'
import { reactionPickerPlacement } from '../ui/interactionRules.js'
import { renderLayout } from './helpers/layoutBrowser.mjs'

test('reaction menus stay below a top post and above a bottom post', () => {
  const viewport = { top: 52, bottom: 720 }
  assert.deepEqual(reactionPickerPlacement({ top: 100, bottom: 144 }, 230, viewport),
    { side: 'below', maxHeight: 570 })
  assert.deepEqual(reactionPickerPlacement({ top: 660, bottom: 704 }, 230, viewport),
    { side: 'above', maxHeight: 602 })
})

test('a cramped viewport bounds the picker on the roomier side', () => {
  assert.deepEqual(reactionPickerPlacement({ top: 180, bottom: 224 }, 230,
    { top: 52, bottom: 280 }), { side: 'above', maxHeight: 122 })
  assert.deepEqual(reactionPickerPlacement({ top: 60, bottom: 104 }, 230,
    { top: 52, bottom: 280 }), { side: 'below', maxHeight: 170 })
})

test('startup allows drafting without impersonating a member or sending before access is known', () => {
  const board = readFileSync(new URL('../ui/Board.jsx', import.meta.url), 'utf8')
  assert.match(board, /canInteract \|\| accountState === 'loading' \? <>/)
  assert.doesNotMatch(board, /accountState === 'loading' \? null/)
  assert.match(board, /sendDisabled=\{!canInteract \|\|/)
  assert.match(board, /disabled=\{!canInteract \|\| posting \|\| selectedImages/)
  assert.match(board, /async function submitPost\(event\) \{\s*event\?\.preventDefault\(\)\s*if \(canInteract\) await publish\(\)/)
  assert.match(board, /<div className="cn-board-join">/)
})

test('picker tracks the feed clearance and keeps reply menus in flow', () => {
  const controls = readFileSync(new URL('../ui/ReactionControls.jsx', import.meta.url), 'utf8')
  assert.match(controls, /useLayoutEffect\(/)
  assert.match(controls, /if \(!open \|\| target\.replyId \|\| !scroll \|\| !menu\)/)
  assert.match(controls, /bottom: bounds\.bottom - clearance/)
  assert.match(controls, /scroll\.addEventListener\('scroll', update/)
  assert.match(controls, /scroll\.removeEventListener\('scroll', update/)
  assert.match(controls, /paddingObserver\.disconnect\(\)/)
})

test('one-line text is centered, multiline send stays low, and bottom picker choices remain reachable', {
  skip: !process.env.CHROME_BIN && 'CHROME_BIN is not configured',
}, async () => {
  const folder = mkdtempSync(join(tmpdir(), 'social-composer-placement-'))
  const file = join(folder, 'test.html')
  const composer = (id, height) => `<form id="${id}" class="cn-composer"><button class="cn-composer-attach"><svg></svg></button><div class="cn-composer-pill"><div class="cn-composer-input-line"><textarea rows="1" style="height:${height}px">Draft</textarea><button class="cn-composer-send">Send</button></div></div></form>`
  writeFileSync(file, `<style>:root{--font:sans-serif;--bg:#fff;--surface:#fff;--text:#111;--border:#ccc}*{box-sizing:border-box}body{margin:0}${CSS}.cn-reaction-picker{animation:none}.cn-reactions{position:absolute;left:16px;top:340px;width:288px;height:44px}</style>
    ${composer('one',32)}${composer('many',100)}
    <div class="cn-reactions"><div class="cn-reaction-picker is-above is-bounded" style="max-height:160px"><span class="cn-reaction-picker-title">Choose a reaction</span><div class="cn-reaction-grid">${Array.from({ length: 24 }, () => '<button>R</button>').join('')}</div></div></div><pre id="result"></pre>
    <script>const rect=n=>n.getBoundingClientRect();const rows=['one','many'].map(id=>{const form=document.getElementById(id),input=rect(form.querySelector('textarea')),pill=rect(form.querySelector('.cn-composer-pill')),sendButton=form.querySelector('.cn-composer-send'),send={bottom:rect(sendButton).bottom-parseFloat(getComputedStyle(sendButton,'::before').bottom)},plus=rect(form.querySelector('svg'));return{inputCenter:(input.top+input.bottom)/2,pillCenter:(pill.top+pill.bottom)/2,inputBottom:input.bottom,sendBottom:send.bottom,sendTarget:rect(sendButton).height,plusWidth:plus.width}});const menu=document.querySelector('.cn-reaction-picker'),trigger=rect(document.querySelector('.cn-reactions')),before=rect(menu);menu.scrollTop=menu.scrollHeight;const last=rect(menu.querySelector('button:last-child')),after=rect(menu);document.getElementById('result').textContent=JSON.stringify({rows,menuTop:before.top,menuBottom:before.bottom,triggerTop:trigger.top,lastVisible:last.bottom<=after.bottom,lastTarget:last.width===44&&last.height===44,scrolls:menu.scrollHeight>menu.clientHeight});</script>`)
  try {
    const result = await renderLayout(process.env.CHROME_BIN, file, { width: 426 })
    assert.ok(Math.abs(result.rows[0].inputCenter - result.rows[0].pillCenter) < 1, JSON.stringify(result))
    // As in chat, the drawn disc sits 2px inside its slot, which ends with the text.
    assert.ok(Math.abs(result.rows[1].inputBottom - result.rows[1].sendBottom - 2) < 1, JSON.stringify(result))
    assert.ok(result.rows.every(row => row.plusWidth === 24))
    // The drawn send circle aligns with the text; its touch target is 44px.
    assert.ok(result.rows.every(row => row.sendTarget === 44), JSON.stringify(result))
    assert.ok(result.menuTop >= 0 && result.menuBottom < result.triggerTop)
    assert.equal(result.scrolls, true)
    assert.equal(result.lastVisible, true)
    assert.equal(result.lastTarget, true)
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
})

test('reply plus and send use the chat composer sizes with full-size targets', {
  skip: !process.env.CHROME_BIN && 'CHROME_BIN is not configured',
}, async () => {
  const folder = mkdtempSync(join(tmpdir(), 'social-compact-reply-'))
  const file = join(folder, 'test.html')
  try {
    writeFileSync(file, `<style>:root{--font:sans-serif;--bg:#fff;--surface:#fff;--text:#111;--border:#ccc;--accent:#7048e8}*{box-sizing:border-box}body{margin:0}${CSS}</style><form class="cn-composer cn-reply-composer"><button class="cn-composer-attach"><svg></svg></button><div class="cn-composer-pill"><div class="cn-composer-input-line"><textarea rows="1">Reply</textarea><button class="cn-composer-send"><svg></svg></button></div></div></form><pre id="result"></pre><script>const tgt=b=>{const r=b.getBoundingClientRect(),a=getComputedStyle(b,'::after'),aw=a.content==='none'?0:parseFloat(a.width)||0,ah=a.content==='none'?0:parseFloat(a.height)||0;return{w:Math.max(r.width,aw),h:Math.max(r.height,ah)}};document.querySelector('#result').textContent=JSON.stringify([...document.querySelectorAll('button')].map(b=>{const r=b.getBoundingClientRect(),p=getComputedStyle(b,'::before'),s=b.querySelector('svg').getBoundingClientRect(),t=tgt(b);const cx=r.left+parseFloat(p.left)+(r.width-parseFloat(p.left)-parseFloat(p.right))/2,cy=r.top+parseFloat(p.top)+(r.height-parseFloat(p.top)-parseFloat(p.bottom))/2;return{w:r.width,h:r.height,tw:t.w,th:t.h,circle:r.width-parseFloat(p.left)-parseFloat(p.right),icon:s.width,dx:s.left+s.width/2-cx,dy:s.top+s.height/2-cy}}))</script>`)
    for (const width of [320, 426, 1280]) {
      const buttons = await renderLayout(process.env.CHROME_BIN, file, { width })
      const phone = width <= 620
      assert.ok(buttons.every(b=>b.tw>=44 && b.th>=44),JSON.stringify(buttons))
      // The plus matches chat's Brain: the field's height, 44px phone / 36px desktop.
      assert.equal(buttons[0].h,phone ? 44 : 36,JSON.stringify(buttons))
      assert.equal(buttons[0].icon,phone ? 24 : 22)
      // Send draws chat's disc: the slot less 2px each side.
      assert.equal(buttons[1].circle,phone ? 32 : 28,JSON.stringify(buttons))
      assert.equal(buttons[1].icon,phone ? 24 : 22)
      // The arrow sits on the disc's centre, even where the target reaches further left.
      assert.deepEqual([buttons[1].dx,buttons[1].dy],[0,0],JSON.stringify({width,send:buttons[1]}))
    }
  } finally { rmSync(folder,{recursive:true,force:true}) }
})


test('inline reply fields scale with compact controls without shrinking targets or mobile text', {
  skip: !process.env.CHROME_BIN && 'CHROME_BIN is not configured',
}, async () => {
  const folder = mkdtempSync(join(tmpdir(), 'social-compact-reply-field-'))
  const file = join(folder, 'test.html')
  try {
    const composer = (id, cls, content = '') => `<form id="${id}" class="cn-composer ${cls}"><button class="cn-composer-attach"><svg></svg></button><div class="cn-composer-pill"><div class="cn-composer-input-line"><textarea rows="1">${content}</textarea><button class="cn-gif-button" type="button">GIF</button><button class="cn-composer-send"><svg></svg></button></div></div></form>`
    writeFileSync(file, `<style>:root{--font:sans-serif;--bg:#fff;--surface:#fff;--text:#111;--border:#ccc;--accent:#7048e8}*{box-sizing:border-box}body{margin:0}${CSS}</style>${composer('main', '')}<section class="cn-inline-thread">${composer('reply', 'cn-reply-composer')}</section><pre id="result"></pre><script>const tgt=b=>{const r=b.getBoundingClientRect(),a=getComputedStyle(b,'::after'),aw=a.content==='none'?0:parseFloat(a.width)||0,ah=a.content==='none'?0:parseFloat(a.height)||0;return{w:Math.max(r.width,aw),h:Math.max(r.height,ah)}};const rect=n=>n.getBoundingClientRect();document.querySelector('#result').textContent=JSON.stringify(['main','reply'].map(id=>{const form=document.getElementById(id),pill=rect(form.querySelector('.cn-composer-pill')),input=form.querySelector('textarea');return {id,viewportWidth:innerWidth,pillHeight:pill.height,font:parseFloat(getComputedStyle(input).fontSize),overflow:form.scrollWidth>form.clientWidth,targets:[...form.querySelectorAll('button')].map(tgt),hits:(()=>{const at=(x,y)=>document.elementFromPoint(x,y),ta=form.querySelector('textarea'),gif=form.querySelector('.cn-gif-button'),t=rect(ta),g=rect(gif),send=form.querySelector('.cn-composer-send'),s=rect(send);return{textEnd:at(t.right-2,(t.top+t.bottom)/2)===ta,gifEnd:gif.contains(at(g.right-1,(g.top+g.bottom)/2)),discSends:send.contains(at(s.left+parseFloat(getComputedStyle(send,'::before').left)+4,(s.top+s.bottom)/2))}})()}}))</script>`)
    for (const width of [320, 426, 1280]) {
      const [main, reply] = await renderLayout(process.env.CHROME_BIN, file, { width })
      assert.equal(reply.viewportWidth, width, 'the fixture uses the requested viewport')
      const height = width <= 620 ? 44 : 36
      assert.equal(main.pillHeight, height, 'the chat composer height: 44px phone, 36px desktop')
      assert.equal(reply.pillHeight, height, 'replies use the same field as every other composer')
      assert.ok(reply.targets.every(b=>b.w>=44&&b.h>=44))
      assert.equal(reply.font, 16, 'mobile inputs retain readable non-zooming type')
      assert.equal(reply.overflow, false, JSON.stringify({width, main, reply}))
      // Send's widened target never takes clicks meant for the end of the draft or GIF.
      for (const row of [main, reply]) assert.deepEqual(row.hits, { textEnd: true, gifEnd: true, discSends: true }, JSON.stringify({ width, row }))
    }
  } finally { rmSync(folder, { recursive: true, force: true }) }
})

test('focusing the field brightens its rim', {
  skip: !process.env.CHROME_BIN && 'CHROME_BIN is not configured',
}, async () => {
  const folder = mkdtempSync(join(tmpdir(), 'social-composer-focus-'))
  const file = join(folder, 'test.html')
  try {
    writeFileSync(file, `<style>:root{--font:sans-serif;--bg:#fff;--surface:#fff;--surface-2:#eee;--text:#111;--border:#ccc;--accent:#7048e8}*{box-sizing:border-box}body{margin:0}${CSS}.cn-composer-pill{transition:none}</style><form class="cn-composer"><button class="cn-composer-attach" type="button"><svg></svg></button><div class="cn-composer-pill"><div class="cn-composer-input-line"><textarea rows="1"></textarea><button class="cn-composer-send"><svg></svg></button></div></div></form><pre id="result"></pre><script>const pill=document.querySelector('.cn-composer-pill'),plus=document.querySelector('.cn-composer-attach'),shadow=n=>getComputedStyle(n).boxShadow;const rest=shadow(pill),plusRest=shadow(plus);document.querySelector('textarea').focus();document.querySelector('#result').textContent=JSON.stringify({focused:pill.matches(':focus-within'),rest,focus:shadow(pill),plusRest,plusFocus:shadow(plus)})</script>`)
    for (const width of [390, 1280]) {
      const row = await renderLayout(process.env.CHROME_BIN, file, { width })
      assert.equal(row.focused, true, 'the fixture focuses the field')
      // The edge is computed on the pill itself, so the focused rim reaches it.
      assert.notEqual(row.focus, row.rest, JSON.stringify({ width, row }))
      assert.match(row.rest, /0\.13\)/, JSON.stringify(row))
      assert.match(row.focus, /0\.21\)/, JSON.stringify(row))
      // The plus keeps its resting edge: focus never lights both.
      assert.equal(row.plusFocus, row.plusRest)
    }
  } finally { rmSync(folder, { recursive: true, force: true }) }
})
