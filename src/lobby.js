// Online name entry, room membership, synchronized countdown and results.
import { connect } from './net.js'
import { ONLINE as O } from './config.js'

export function createLobby() {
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
    <p></p><ul></ul>
    <button id="retry">${O.retry}</button>
    <button id="leave">${O.leave}</button>`
  document.body.append(panel)
  const get=selector=>panel.querySelector(selector)
  const input=get('input'), form=get('form'), list=get('ul'), retry=get('#retry')
  const storageKey='happy-toy'
  try { input.value=localStorage.getItem(storageKey) || '' } catch {}
  if(!input.value) input.value=O.names[Math.floor(Math.random()*O.names.length)]+Math.floor(Math.random()*100)
  let net=null, failed=false

  function refresh() {
    const phase=failed?'closed':net?.phase
    const ranking=phase==='ended' && net.ranking
    form.hidden=!!phase
    retry.hidden=phase!=='closed'
    get('h2').textContent=ranking?O.ended:phase==='playing'?(net.late?O.late:O.playing):O.title
    get('p').textContent=net?.lobby.players.length && !ranking?O.connected:''
    list.replaceChildren()
    for(const f of ranking || net?.lobby.players || []) {
      const li=document.createElement('li')
      li.textContent=(ranking?O.result(f):f.name)+(f.id===net.id?O.me:'')
      list.append(li)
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
    if(net?.phase==='playing') {
      const alive=[...net.round.players,...net.round.bots].filter(f=>f.hp)
      text=O.left(seconds,alive.length)+' · '+alive.map(f=>f.name).join(', ')
    }
    if(text!==status.textContent) status.textContent=text
  }

  function join() {
    const name=input.value.trim()
    if(!name) return input.select()
    try { localStorage.setItem(storageKey,name) } catch {}
    failed=false
    try { net=connect(name) } catch { failed=true }
    refresh()
    if(failed) return
    const current=net
    for(const event of ['welcome','lobby','start','end','close']) {
      net.on(event,()=>{
        if(net===current) refresh()
      })
    }
  }

  function leave() {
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
    open(){ if(!panel.open) {refresh(); input.select()} },
    get active(){return panel.open || !!net},
    get phase(){return failed?'closed':net?.phase || (panel.open?'name':'idle')},
    get players(){return net?.lobby.players || []},
    tick,leave,
  }
}
