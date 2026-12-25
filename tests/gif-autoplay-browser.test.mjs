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
  const wait=async fn=>{for(let i=0;i<150;i++){if(fn())return;await new Promise(r=>setTimeout(r,10))}throw new Error('Fixture transition timed out')}
  const done=value=>{document.querySelector('#result').textContent=JSON.stringify(value)}
`

async function renderFixture(source) {
  const folder = await mkdtemp(join(tmpdir(), 'social-gif-autoplay-'))
  try {
    const require = createRequire(join(modules, 'package.json'))
    const { rolldown } = await import(pathToFileURL(require.resolve('rolldown')))
    const fixture = join(folder, 'fixture.jsx')
    await writeFile(fixture, source)
    const bundle = await rolldown({ input: fixture, resolve: { modules: [modules] }, transform: { jsx: 'react-jsx', define: { 'process.env.NODE_ENV': '"production"' } } })
    const { output } = await bundle.generate({ format: 'esm' })
    await bundle.close()
    const html = join(folder, 'fixture.html')
    await writeFile(html, `<style>body{margin:0}:root{--surface:#fff;--text:#111}${CSS}</style><div id="app"></div><pre id="result"></pre><script type="module">${output[0].code.replaceAll('</script', '<\\/script')}</script>`)
    return await renderLayout(process.env.CHROME_BIN, html, { width: 640, height: 900 })
  } finally { await rm(folder, { recursive: true, force: true }) }
}

const renderFeed = (reducedMotion) => renderFixture(`
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Lightbox, BoardImage } from ${JSON.stringify(fileURLToPath(new URL('../ui/Media.jsx', import.meta.url)))}
const matchMedia=window.matchMedia.bind(window)
window.matchMedia=query=>query.includes('reduced-motion')?{matches:${reducedMotion}}:matchMedia(query)
${BLOBS}
const originals=[]
window.fetch=async url=>{const thumb=String(url).includes('thumbnail=true');if(!thumb)originals.push(String(url));return new Response(thumb?still:motion)}
const post=id=>({id,attachments:[{mime:'image/gif',w:560,h:560}]})
function App(){const [image,setImage]=useState(null)
  const onOpen=(url,alt,cleanup,gallery,fillRatio)=>setImage({url,alt,cleanup,gallery,fillRatio})
  return <><div id="near"><BoardImage post={post('near-post')} onOpen={onOpen}/></div>
    <div style={{height:4000}}/><div id="far"><BoardImage post={post('far-post')} onOpen={onOpen}/></div>
    <Lightbox image={image} onClose={()=>setImage(null)}/></>}
createRoot(document.querySelector('#app')).render(<App/>)
const near=()=>document.querySelector('#near .cn-media'),far=()=>document.querySelector('#far .cn-media')
;(async()=>{try{
  await wait(()=>near()&&!near().disabled&&!far().disabled)
  if(${reducedMotion})await new Promise(r=>setTimeout(r,300));else await wait(()=>near().querySelectorAll('img').length===2)
  const box=near().getBoundingClientRect()
  const feed={label:near().ariaLabel,badge:!!near().querySelector('.cn-media-gif'),images:near().querySelectorAll('img').length,
    farLabel:far().ariaLabel,fetched:originals.map(url=>url.includes('near-post')?'near':'far'),
    width:Math.round(box.width),height:Math.round(box.height),column:document.querySelector('#near').clientWidth}
  near().click();await wait(()=>document.querySelector('.cn-lightbox-stage img')?.complete)
  const fetchesAfterOpen=originals.length
  await new Promise(r=>setTimeout(r,250))
  const opened=document.querySelector('.cn-lightbox-stage img').getBoundingClientRect()
  done({...feed,fetchesAfterOpen,openedWidth:Math.round(opened.width),openedHeight:Math.round(opened.height)})
}catch(error){done({error:error.stack})}})()
`)

test('an uploaded GIF near the screen plays by itself, fills the post and enlarges when opened', { skip }, async () => {
  const result = await renderFeed(false)
  assert.equal(result.error, undefined)
  assert.equal(result.label, 'Open GIF attachment')
  assert.equal(result.badge, false)
  assert.equal(result.width, result.column)
  assert.equal(result.height, result.width)
  // Only the visible post downloads its original, and opening reuses it.
  assert.deepEqual(result.fetched, ['near'])
  assert.equal(result.farLabel, 'Play GIF attachment')
  assert.equal(result.fetchesAfterOpen, 1)
  assert.ok(result.openedWidth > 580, JSON.stringify(result))
  assert.ok(Math.abs(result.openedWidth - result.openedHeight) <= 1, JSON.stringify(result))
})

test('reduced motion keeps the still frame until the owner opens it', { skip }, async () => {
  const result = await renderFeed(true)
  assert.equal(result.error, undefined)
  assert.equal(result.label, 'Play GIF attachment')
  assert.equal(result.badge, true)
  assert.equal(result.images, 1)
  assert.deepEqual(result.fetched, [])
  assert.equal(result.fetchesAfterOpen, 1)
})

test('only the GIF nearest the middle of the screen plays, uploaded or searched', { skip }, async () => {
  const result = await renderFixture(`
    import { createRoot } from 'react-dom/client'
    import { BoardImage } from ${JSON.stringify(fileURLToPath(new URL('../ui/Media.jsx', import.meta.url)))}
    import { KlipyGif } from ${JSON.stringify(fileURLToPath(new URL('../ui/Gifs.jsx', import.meta.url)))}
    ${BLOBS}
    window.fetch=async url=>new Response(String(url).includes('thumbnail=true')?still:motion)
    const post=id=>({id,attachments:[{mime:'image/gif',w:300,h:300}]})
    const searched=URL.createObjectURL(motion)
    createRoot(document.querySelector('#app')).render(<div id="list" style={{height:900,overflow:'auto'}}>
      {['one','two','three'].map(id=><div key={id} id={id} style={{width:300,marginBottom:60}}><BoardImage post={post(id)} onOpen={()=>{}}/></div>)}
      <div id="four" style={{height:300,marginBottom:700}}><KlipyGif url={searched}/></div></div>)
    const list=()=>document.querySelector('#list')
    const plays=()=>[...['one','two','three'].filter(id=>document.querySelector('#'+id+' .cn-media')?.querySelectorAll('img').length===2),
      ...(document.querySelector('#four .cn-gif-frame')&&!document.querySelector('#four .is-still')?['four']:[])].join()
    const settle=async expected=>{for(let i=0;i<150&&plays()!==expected;i++)await new Promise(r=>setTimeout(r,10));await new Promise(r=>setTimeout(r,120));return plays()}
    const middle=id=>{const el=document.querySelector('#'+id+' button, #'+id+' .cn-gif-frame').getBoundingClientRect();list().scrollTop+=(el.top+el.bottom)/2-innerHeight/2}
    ;(async()=>{try{
      await wait(()=>document.querySelectorAll('.cn-media:not([disabled])').length===3)
      const start=await settle('one')
      middle('three');const three=await settle('three')
      middle('four');const four=await settle('four')
      const still=getComputedStyle(document.querySelector('.cn-gif-still')).visibility
      middle('one');const back=await settle('one')
      const covered=getComputedStyle(document.querySelector('.cn-gif-still')).visibility
      list().scrollTop=list().scrollHeight;const none=await settle('')
      document.querySelector('#four').style.marginBottom='0';list().scrollTop=list().scrollHeight;const newest=await settle('four')
      done({start,three,four,still,back,covered,none,newest})
    }catch(error){done({error:error.stack})}})()
  `)
  assert.equal(result.error, undefined)
  // At the very top the first GIF plays, although the second is nearer the middle.
  assert.deepEqual(result, { start: 'one', three: 'three', four: 'four', still: 'hidden', back: 'one', covered: 'visible', none: '', newest: 'four' })
})
