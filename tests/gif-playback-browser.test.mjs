import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { mkdtemp, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import test from 'node:test'
import { CSS } from '../theme.js'
import { renderLayout } from './helpers/layoutBrowser.mjs'

const modules = process.env.SOCIAL_NODE_MODULES
const skip = (!process.env.CHROME_BIN || !modules) && 'CHROME_BIN and SOCIAL_NODE_MODULES are required'

const BLOBS = `
  const still=await (await fetch('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jX1sAAAAASUVORK5CYII=')).blob()
  const motion=await (await fetch('data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==')).blob()
  const wait=async fn=>{for(let i=0;i<400;i++){if(fn())return;await new Promise(r=>setTimeout(r,10))}throw new Error('Timed out: '+fn)}
  const done=value=>{document.querySelector('#result').textContent=JSON.stringify(value)}
`

async function renderFixture(source) {
  const folder = await mkdtemp(join(tmpdir(), 'social-gif-playback-'))
  try {
    const require = createRequire(join(modules, 'package.json'))
    const { rolldown } = await import(pathToFileURL(require.resolve('rolldown')))
    const fixture = join(folder, 'fixture.jsx')
    await writeFile(fixture, source)
    const bundle = await rolldown({ input: fixture, resolve: { modules: [modules], alias: { '@mobius/ui': join(modules, '../public/mobius-ui.js') } }, transform: { jsx: 'react-jsx', define: { 'process.env.NODE_ENV': '"production"' } } })
    const { output } = await bundle.generate({ format: 'esm' })
    await bundle.close()
    const html = join(folder, 'fixture.html')
    await writeFile(html, `<style>body{margin:0}:root{--surface:#fff;--text:#111}${CSS}</style><div id="app"></div><pre id="result"></pre><script type="module">${output[0].code.replaceAll('</script', '<\\/script')}</script>`)
    return await renderLayout(process.env.CHROME_BIN, html, { width: 640, height: 900 })
  } finally { await rm(folder, { recursive: true, force: true }) }
}

test('an uploaded GIF fills the post and plays there only after a tap, one at a time', { skip }, async () => {
  const result = await renderFixture(`
import { createRoot } from 'react-dom/client'
import { BoardImage, MessageImage } from ${JSON.stringify(fileURLToPath(new URL('../ui/Media.jsx', import.meta.url)))}
import { KlipyGif } from ${JSON.stringify(fileURLToPath(new URL('../ui/Gifs.jsx', import.meta.url)))}
${BLOBS}
const originals=[],opened=[],errors=[],made=new Set()
let broken=false
const create=URL.createObjectURL.bind(URL),revoke=URL.revokeObjectURL.bind(URL)
URL.createObjectURL=blob=>{const url=create(blob);made.add(url);return url}
URL.revokeObjectURL=url=>{made.delete(url);revoke(url)}
window.fetch=async url=>{
  if(String(url).includes('thumbnail=true'))return new Response(still)
  originals.push(String(url).match(/board-media\\/([a-z]+)/)[1])
  await new Promise(r=>setTimeout(r,60))
  return broken?new Response('{}',{status:500}):new Response(motion)
}
window.mobius={storage:{getBlob:async()=>motion}}
const post=(id,w=560,h=560)=>({id,attachments:[{mime:'image/gif',w,h}]})
const searched=create(motion)
const root=createRoot(document.querySelector('#app'))
const props={onOpen:url=>opened.push(url),onUnavailable:error=>errors.push(error.message)}
root.render(<><div id="one"><BoardImage post={post('one')} {...props}/></div>
  <div id="two"><BoardImage post={post('two',560,140)} {...props}/></div>
  <div id="searched"><KlipyGif url={searched}/></div>
  <div style={{height:3000}}/>
  <div id="private"><MessageImage attachment={{mime:'image/gif',w:300,h:300,file:'a.gif'}} conversationPath="chat" {...props}/></div>
  <div style={{height:900}}/></>)
const at=id=>document.querySelector('#'+id+' .cn-media')
const plays=id=>!!at(id).querySelector('.cn-media-playing')
const poster=id=>getComputedStyle(at(id).querySelector('img')).opacity
const mark=id=>at(id).querySelector('.cn-media-gif')?.textContent||''
const klipy=()=>!document.querySelector('#searched .is-still')
const settle=()=>new Promise(r=>setTimeout(r,200))
;(async()=>{try{
  await wait(()=>at('one')&&!at('one').disabled&&!at('two').disabled&&!at('private').disabled
    &&document.querySelector('#searched canvas').width===1)
  await settle()
  const box=at('one').getBoundingClientRect(),column=document.querySelector('#one').clientWidth
  const before={plays:plays('one')||plays('two'),fetched:originals.length,mark:mark('one'),label:at('one').ariaLabel,klipy:klipy(),fills:box.width===column&&box.height===column}
  at('one').click();await wait(()=>at('one').querySelector('.cn-spinner'))
  const loading={mark:mark('one'),label:at('one').ariaLabel}
  await wait(()=>plays('one'));await settle()
  const playing={poster:poster('one'),mark:mark('one'),label:at('one').ariaLabel,klipy:klipy(),fetched:originals.join()}
  at('two').click();await wait(()=>plays('two'));await settle()
  const second={one:plays('one'),two:plays('two'),mark:mark('one')}
  at('one').click();await wait(()=>plays('one'));await settle()
  const again={two:plays('two'),fetched:originals.join()}
  at('one').click();await wait(()=>!plays('one'));await settle()
  const stopped={klipy:klipy(),mark:mark('one'),poster:poster('one')}
  at('one').click();await wait(()=>plays('one'));await settle()
  at('private').scrollIntoView({block:'center'});await wait(()=>!plays('one'))
  at('private').click();await wait(()=>plays('private'))
  const whole=getComputedStyle(at('private').querySelector('.cn-media-playing')).objectFit
  scrollTo(0,0);await wait(()=>!plays('private'));await settle()
  const returned=plays('one')
  root.render(<><div id="busy"><BoardImage post={post('busy')} {...props}/></div><div id="narrow"><BoardImage post={post('narrow',100,1600)} {...props}/></div></>)
  await wait(()=>at('busy')&&!at('busy').disabled&&!at('narrow').disabled)
  originals.length=0
  for(let i=0;i<5;i++){at('busy').click();await new Promise(r=>setTimeout(r,8))}
  await wait(()=>plays('busy'))
  const impatient=originals.join()
  const tile=at('narrow').getBoundingClientRect(),button=at('narrow').querySelector('.cn-media-gif').getBoundingClientRect()
  const narrow={fits:button.left>=tile.left&&button.right<=tile.right,tall:Math.round(tile.height)===Math.round(innerHeight*.8)}
  root.render(<div id="bad" key="bad"><BoardImage post={post('bad')} {...props}/></div>)
  await wait(()=>at('bad')&&!at('bad').disabled)
  broken=true;at('bad').click();await wait(()=>errors.length)
  await wait(()=>at('bad').ariaLabel==='Play GIF attachment')
  const failed={plays:plays('bad'),mark:mark('bad'),errors:errors.length}
  root.render(null);await settle()
  done({before,loading,playing,second,again,stopped,returned,whole,impatient,narrow,failed,opened:opened.length,leftover:made.size})
}catch(error){done({error:error.stack})}})()
`)
  assert.equal(result.error, undefined)
  assert.deepEqual(result, {
    before: { plays: false, fetched: 0, mark: 'GIF', label: 'Play GIF attachment', klipy: true, fills: true },
    loading: { mark: 'GIF', label: 'Stop GIF attachment' },
    // The searched GIF gives way to the one somebody started, and the still
    // frame hides, or it would show through a see-through GIF.
    playing: { poster: '0', mark: '', label: 'Stop GIF attachment', klipy: false, fetched: 'one' },
    second: { one: false, two: true, mark: 'GIF' },
    // Playing it again reuses the first download.
    again: { two: false, fetched: 'one,two' },
    stopped: { klipy: true, mark: 'GIF', poster: '1' },
    returned: false,
    // A conversation crops a tall still, but the playing GIF shows whole.
    whole: 'contain',
    // Tapping on and off while it downloads never starts a second download.
    impatient: 'busy',
    narrow: { fits: true, tall: true },
    failed: { plays: false, mark: 'GIF', errors: 1 },
    opened: 0,
    leftover: 0,
  })
})

test('only the searched GIF nearest the middle of the screen plays', { skip }, async () => {
  const result = await renderFixture(`
    import { createRoot } from 'react-dom/client'
    import { KlipyGif } from ${JSON.stringify(fileURLToPath(new URL('../ui/Gifs.jsx', import.meta.url)))}
    ${BLOBS}
    const canvas=document.createElement('canvas');canvas.width=canvas.height=240
    canvas.getContext('2d').fillRect(0,0,240,240)
    const searched=canvas.toDataURL()
    const ids=['one','two','three','four']
    createRoot(document.querySelector('#app')).render(<div id="list" style={{height:900,overflow:'auto'}}>
      {ids.map(id=><div key={id} id={id} style={{marginBottom:id==='four'?850:120}}><KlipyGif url={searched}/></div>)}</div>)
    const list=()=>document.querySelector('#list'),frame=id=>document.querySelector('#'+id+' .cn-gif-frame')
    const plays=()=>ids.filter(id=>frame(id)&&!frame(id).classList.contains('is-still')).join()
    const settle=async expected=>{for(let i=0;i<400&&plays()!==expected;i++)await new Promise(r=>setTimeout(r,10));await new Promise(r=>setTimeout(r,120));return plays()}
    const middle=id=>{const el=frame(id).getBoundingClientRect();list().scrollTop+=(el.top+el.bottom)/2-innerHeight/2}
    const shown=id=>getComputedStyle(document.querySelector('#'+id+' .cn-gif-still')).visibility
    ;(async()=>{try{
      await wait(()=>document.querySelectorAll('.cn-gif').length===4&&[...document.querySelectorAll('.cn-gif')].every(img=>{img.loading='eager';return img.naturalWidth}))
      const start=await settle('one')
      middle('three');const three=await settle('three')
      const covers=[shown('three'),shown('one')]
      middle('one');const back=await settle('one')
      list().scrollTop=list().scrollHeight;const none=await settle('')
      document.querySelector('#four').style.marginBottom='0';list().scrollTop=list().scrollHeight;const newest=await settle('four')
      done({start,three,covers,back,none,newest})
    }catch(error){done({error:error.stack})}})()
  `)
  assert.equal(result.error, undefined)
  // At the very top the first GIF plays, although the second is nearer the middle.
  assert.deepEqual(result, { start: 'one', three: 'three', covers: ['hidden', 'visible'], back: 'one', none: '', newest: 'four' })
})

test('every searched GIF in a short list can play: by scrolling a little, or by a tap when nothing scrolls', { skip }, async () => {
  const result = await renderFixture(`
    import { createRoot } from 'react-dom/client'
    import { KlipyGif } from ${JSON.stringify(fileURLToPath(new URL('../ui/Gifs.jsx', import.meta.url)))}
    ${BLOBS}
    const canvas=document.createElement('canvas');canvas.width=canvas.height=140
    canvas.getContext('2d').fillRect(0,0,140,140)
    const searched=canvas.toDataURL(),ids=['one','two','three','four']
    const root=createRoot(document.querySelector('#app'))
    const show=height=>root.render(<div id="list" style={{height,overflow:'auto'}}>{ids.map(id=><div key={id} id={id} style={{height:200}}><KlipyGif url={searched}/></div>)}</div>)
    const list=()=>document.querySelector('#list'),frame=id=>document.querySelector('#'+id+' .cn-gif-frame'),button=id=>document.querySelector('#'+id+' .cn-gif-play')
    const plays=()=>ids.filter(id=>!frame(id).classList.contains('is-still')).join()
    const settle=()=>new Promise(r=>setTimeout(r,60))
    ;(async()=>{try{
      show(700)
      await wait(()=>document.querySelectorAll('.cn-gif').length===4&&[...document.querySelectorAll('.cn-gif')].every(img=>{img.loading='eager';return img.naturalWidth})&&document.querySelectorAll('.cn-gif-play').length===3)
      const scrolled=[]
      for(let top=0;top<=100;top+=5){list().scrollTop=top;await settle();if(scrolled.at(-1)!==plays())scrolled.push(plays())}
      show(860);await settle();await settle()
      const scrolls=list().scrollHeight>list().clientHeight,tapped=[]
      for(const id of ids){button(id)?.click();await wait(()=>plays()===id);tapped.push(plays()+(button(id)?'+button':''))}
      done({scrolled,scrolls,tapped,label:button('one').ariaLabel})
    }catch(error){done({error:error.stack})}})()
  `)
  assert.equal(result.error, undefined)
  assert.deepEqual(result, { scrolled: ['one', 'two', 'three', 'four'], scrolls: false, tapped: ['one', 'two', 'three', 'four'], label: 'Play GIF' })
})
