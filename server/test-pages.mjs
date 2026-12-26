// Join one local Arena from three independent headless game pages via Chrome DevTools.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'

const url='http://127.0.0.1:8787'
const browser=process.env.CHROME || ['/usr/bin/chromium','/usr/bin/google-chrome','/usr/bin/google-chrome-stable'].find(existsSync)
assert.ok(browser,'Set CHROME to a Chrome/Chromium executable')
const profile=mkdtempSync(join(tmpdir(),'christmas-'))
const child=spawn(browser,[
  '--headless=new','--remote-debugging-port=0','--user-data-dir='+profile,
  '--disable-background-timer-throttling','--disable-renderer-backgrounding',
  '--disable-backgrounding-occluded-windows','--ignore-gpu-blocklist',
  '--enable-unsafe-swiftshader','--mute-audio','--no-first-run','about:blank',
],{stdio:'ignore'})
const errors=[], pending=new Map(), sentToys=new Set(), receivedToys=new Set()
let ws, serial=0
async function until(check,label,timeout=60000) {
  const deadline=Date.now()+timeout
  do {
    if(errors.length) throw new Error(errors.join('\n'))
    if(await check()) return
    await sleep(100)
  } while(Date.now()<deadline)
  throw new Error('Timed out: '+label)
}
function send(method,params={},sessionId) {
  const id=++serial
  return new Promise((resolve,reject)=>{
    pending.set(id,msg=>msg.error?reject(new Error(msg.error.message)):resolve(msg.result))
    ws.send(JSON.stringify({id,method,params,sessionId}))
  })
}
function receive({data}) {
  const msg=JSON.parse(data)
  const {method,params:p,id}=msg
  if(id) {
    pending.get(id)?.(msg)
    pending.delete(id)
  }
  if(method==='Network.webSocketFrameSent' || method==='Network.webSocketFrameReceived') {
    const packet=JSON.parse(p.response.payloadData)
    const poses=packet.type==='bots'?sentToys:packet.type==='states'?receivedToys:null
    if(poses) for(const pose of packet.list) {
      if(pose.id.startsWith('bot-')) poses.add(JSON.stringify([pose.id,pose.x,pose.z,pose.ry]))
    }
  }
  if(method==='Runtime.exceptionThrown') errors.push(p.exceptionDetails.exception?.description || p.exceptionDetails.text)
  if(method==='Runtime.consoleAPICalled' && p.type==='error') errors.push(p.args.map(a=>a.value || a.description).join(' '))
  if(method==='Network.responseReceived' && p.response.status>=400) errors.push(p.response.url)
  if(method==='Network.loadingFailed' && !p.canceled) errors.push(p.errorText)
}
async function page(name) {
  const {targetId}=await send('Target.createTarget',{url:'about:blank',newWindow:true})
  const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true})
  const ask=(method,params)=>send(method,params,sessionId)
  const evaluate=async expression=>{
    const {result,exceptionDetails}=await ask('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})
    if(exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text)
    return result.value
  }
  async function screenshot(label) {
    const path=join(tmpdir(),'christmas-'+label+'-'+Date.now()+'.jpg')
    const {data}=await ask('Page.captureScreenshot',{format:'jpeg',quality:80})
    writeFileSync(path,Buffer.from(data,'base64'))
    console.log(path)
  }
  await Promise.all(['Page','Runtime','Network'].map(domain=>ask(domain+'.enable')))
  await ask('Emulation.setDeviceMetricsOverride',{width:810,height:540,deviceScaleFactor:0.6,mobile:false})
  await ask('Page.navigate',{url})
  await until(()=>evaluate('!!window.game'),name+' game load')
  const enter=()=>evaluate(`
    document.querySelector('#modes button:last-child').click()
    document.querySelector('#play').click()
    document.querySelector('#nickname').value=${JSON.stringify(name)}
    document.querySelector('#lobby form').requestSubmit()
  `)
  return {evaluate,enter,screenshot}
}

try {
  const file=join(profile,'DevToolsActivePort')
  await until(()=>existsSync(file),'Chrome startup')
  const [port,path]=readFileSync(file,'utf8').split('\n')
  ws=new WebSocket('ws://127.0.0.1:'+port+path)
  ws.onmessage=receive
  await once(ws,'open')
  const [first,second,late]=await Promise.all(['Oso Lunar','Tren Loco','Copo'].map(page))
  const pages=[first,second]
  const [a,b]=pages
  const both=expr=>Promise.all(pages.map(p=>p.evaluate(expr)))
  const check=(expr,label,timeout)=>until(async()=>(await both(expr)).every(Boolean),label,timeout)
  await a.enter()
  await until(()=>a.evaluate("game.online.phase==='waiting'"),'empty room')
  await b.enter()
  await check("game.online.phase==='countdown' && game.online.players.length===2",'countdown')
  console.log('countdown',await both("document.querySelector('#lobby [role=status]').textContent"))
  await check("game.online.phase==='playing' && game.state.phase==='playing' && game.online.remotes.size===1 && [...game.online.remotes.values()][0].received",'remote poses',45000)
  const snapshots=await both(`({
    id:game.online.id,phase:game.online.phase,map:game.state.map,
    players:game.online.players.map(f=>f.name),remote:[...game.online.remotes.keys()][0],
    bots:game.online.bots.size,visible:[...game.online.remotes.values()][0].visible
  })`)
  console.log(snapshots)
  for(const [i,s] of snapshots.entries()) {
    assert.equal(s.remote,snapshots[1-i].id)
    assert.deepEqual(s.players,['Oso Lunar','Tren Loco'])
    assert.equal(s.map,0)
    assert.equal(s.bots,10)
    assert.equal(s.visible,true)
  }
  await until(()=>[...receivedToys].some(pose=>sentToys.has(pose)),'host toy replication')
  console.log('host toy poses received')
  // Put the guest facing the host and wait for the real transport to catch up.
  if(process.argv.includes('--combat')) {
    await Promise.all([a.evaluate('game.player.position.set(2,0,0); game.player.rotation.y=0'),
      b.evaluate('game.player.position.set(2,0,1.8); game.player.rotation.y=Math.PI')])
    await check('Math.abs([...game.online.remotes.values()][0].position.distanceTo(game.player.position)-1.8)<0.01','interpolation')
  }
  // Slow software rendering can outlive the first drop's reusable slot.
  await check('game.drops.some(d=>d.visible)','weapon drop')
  const drops=await both('game.drops.filter(d=>d.visible).map(d=>[d.dropId,d.weapon,...d.position.toArray()])')
  const shared=drops[0].find(d=>drops[1].some(other=>other[0]===d[0]))
  assert.ok(shared)
  assert.deepEqual(shared,drops[1].find(d=>d[0]===shared[0]))
  console.log('matching drop',shared)
  await late.enter()
  await until(()=>late.evaluate(`
    game.state.phase==='playing' && game.state.follow?.fighter.hp && !game.player.visible &&
    game.online.remotes.size===2 && [...game.online.remotes.values()].every(m=>m.received && m.visible && m.parent.visible) &&
    [...game.online.bots.values()].some(m=>m.received && m.visible) &&
    document.querySelector('#spectator').innerText.includes('entras en la siguiente')
  `),'late spectator renders players and toys')
  assert.ok(await late.evaluate(`(()=>{
    const original=game.state.follow
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowRight'}))
    if(game.state.follow===original) return false
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowLeft'}))
    if(game.state.follow!==original) return false
    document.querySelector('#world').click()
    return game.state.follow!==original
  })()`))
  assert.equal(await a.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{code:'Tab'}));document.querySelectorAll('#board:not([hidden]) tbody tr').length"),12)
  console.log('late spectator received both players and toys, camera switches')
  await Promise.all([...pages,late].map((p,i)=>p.screenshot(i===2?'late':'arena-'+i)))
  assert.ok(await a.evaluate("window.dispatchEvent(new KeyboardEvent('keyup',{code:'Tab'}));document.querySelector('#board').hidden"))
  if(process.argv.includes('--combat')) {
    const lives=()=>a.evaluate('game.state.lives')
    const remoteHp=()=>b.evaluate('[...game.online.remotes.values()][0].fighter.hp')
    assert.equal(await lives(),3)
    assert.ok(await b.evaluate('game.state.weapon=4; game.state.ammo=1; game.attack()'))
    await until(async()=>await lives()===2 && await remoteHp()===2,'shot on host')
    console.log('shot confirmed on both pages')
    for(const hp of [1,0]) {
      await until(()=>b.evaluate('game.attack()'),'katana swing')
      await until(async()=>await lives()===hp && await remoteHp()===hp,'melee damage')
    }
    await until(()=>a.evaluate('game.state.place>1 && !!game.state.follow?.fighter.hp && !game.attack()'),'spectator')
    assert.ok(await b.evaluate('game.state.kills>0'))
    console.log('spectating',await a.evaluate('[game.state.place,game.state.follow.fighter.name]'))
    await a.screenshot('spectator')
  }
  assert.deepEqual(errors,[])
  console.log('PASS: two live players and a late spectator, reciprocal poses, same arena and drop, no console or network errors')
} finally {
  if(ws?.readyState===WebSocket.OPEN) ws.close()
  child.kill()
  if(child.exitCode===null && child.signalCode===null) await Promise.race([once(child,'exit'),sleep(1500)])
  rmSync(profile,{recursive:true,force:true,maxRetries:3})
}
