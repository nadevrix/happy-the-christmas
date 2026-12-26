// Online name entry, room membership, synchronized countdown and results.
import { podium } from './results.js'
import { connect } from './net.js'
import { ONLINE as O } from './config.js'

export function createLobby(start,stop) {
  const panel=document.createElement('dialog')
  panel.id='lobby'
  panel.setAttribute('aria-labelledby','roomTitle')
  panel.innerHTML=`
    <h2 id="roomTitle"></h2>
    <form><label for="nickname">${O.name}</label>
      <input id="nickname" maxlength="16" autocomplete="nickname" required>
      <button>${O.join}</button>
    </form>
    <div role="status"></div>
    <p></p><ul></ul><section id="ranking"></section>
    <button id="retry">${O.retry}</button>
    <button id="leave">${O.leave}</button>`
  document.body.append(panel)
  const get=selector=>panel.querySelector(selector)
  const input=get('input'), form=get('form'), list=get('ul'), retry=get('#retry')
  const storageKey='happy-toy'
  try { input.value=localStorage.getItem(storageKey) || '' } catch {}
  if(!input.value) input.value=O.names[Math.floor(Math.random()*O.names.length)]+Math.floor(Math.random()*100)
  let net=null, failed=false, resultsTimer

  function refresh() {
    const phase=failed?'closed':net?.phase
    const ranking=phase==='ended' && net.ranking
    form.hidden=!!phase
    retry.hidden=phase!=='closed'
    const results=get('#ranking')
    panel.classList.toggle('results',!!ranking)
    results.replaceChildren()
    list.replaceChildren()
    get('h2').textContent=ranking?O.won(ranking[0].name):O.title
    get('p').textContent=''
    if(ranking) {
      if(ranking[0].id===net.id) get('p').textContent=O.winner
      podium(results,ranking,net.id)
    } else {
      if(net?.lobby.players.length) get('p').textContent=O.connected
      for(const f of net?.lobby.players || []) {
        const li=document.createElement('li')
        li.textContent=f.name+(f.id===net.id?O.me:'')
        list.append(li)
      }
    }
    if(!panel.open) panel.showModal()
    tick()
  }

  function tick() {
    if(!panel.open) return
    const status=get('[role=status]')
    const seconds=net?Math.max(0,Math.ceil((net.lobby.endsAt-net.now())/1000)):0
    let text=failed?O.closed:O[net?.phase] || ''
    if(net?.phase==='countdown') text=O.countdown(seconds)
    if(net?.phase==='ended') text=O.next(seconds)
    if(text!==status.textContent) status.textContent=text
  }

  function join() {
    const name=input.value.trim()
    if(!name) { input.value=''; input.focus(); return }
    try { localStorage.setItem(storageKey,name) } catch {}
    failed=false
    try { net=connect(name) } catch { failed=true }
    refresh()
    if(failed) return
    const current=net
    function on(event,fn) {
      current.on(event,msg=>{ if(current===net) fn(msg) })
    }
    function enter(round) {
      clearTimeout(resultsTimer)
      stop()
      panel.close()
      start(net,round)
    }
    on('welcome',msg=>msg.late && msg.round?enter(msg.round):refresh())
    on('lobby',()=>{ if(panel.open && net.phase!=='ended') refresh() })
    on('start',enter)
    function finish() {
      clearTimeout(resultsTimer)
      stop()
      refresh()
    }
    on('end',()=>{
      if(panel.open) finish()
      else resultsTimer=setTimeout(finish,O.finalMs)
    })
    on('close',finish)
  }

  function leave() {
    clearTimeout(resultsTimer)
    stop()
    net?.close()
    net=null
    failed=false
    panel.close()
  }
  panel.oncancel=leave
  get('#leave').onclick=leave
  retry.onclick=join
  form.onsubmit=event=>{event.preventDefault(); join()}
  return {
    open(){ if(!panel.open && !net) {refresh(); input.select()} },
    get id(){return net?.id},
    get active(){return panel.open || !!net},
    get phase(){return failed?'closed':net?.phase || (panel.open?'name':'idle')},
    get players(){return net?.lobby.players || []},
    tick,leave,
  }
}
