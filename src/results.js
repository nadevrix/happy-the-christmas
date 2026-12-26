// Shared ranking table, online podium and winner celebration.
import { ONLINE as O, ARMS, TEXT, RULES, clockText } from './config.js'

function node(tag,text) {
  const el=document.createElement(tag)
  if(text!==undefined) el.textContent=text
  return el
}

export function weaponName(key) {
  if(Number.isInteger(key)) return ARMS.names[key] || '—'
  return Object.hasOwn(O.weapons,key)?O.weapons[key]:'—'
}

export function standings(rows,id,live=false) {
  const table=node('table')
  const header=table.createTHead().insertRow()
  for(const title of O.columns) header.append(node('th',title))
  const names=new Map(rows.map(f=>[f.id,f.name]))
  const body=table.createTBody()
  for(const f of rows) {
    const tr=body.insertRow()
    const mine=id===f.id
    if(mine) tr.className='mine'
    const cause=f.hp?(live?'♥'.repeat(f.hp):O.standing):names.get(f.killedBy) || O.disconnected
    for(const value of [f.place,f.name+(mine?O.me:''),f.kills,cause,weaponName(f.weapon)]) {
      tr.insertCell().textContent=value
    }
  }
  const scroll=node('div')
  scroll.className='standings'
  scroll.append(table)
  return scroll
}

export function podium(root,ranking,id) {
  const winners=node('div')
  winners.className='podium'
  for(const f of ranking.slice(0,3)) {
    const step=node('div')
    step.append(node('b',f.place+'º'),node('span',f.name))
    winners.append(step)
  }
  root.append(winners,standings(ranking,id))
  if(id!==ranking[0].id) return
  const shower=node('div')
  shower.className='confetti'
  shower.setAttribute('aria-hidden','true')
  for(let i=0;i<64;i++) {
    const piece=node('i')
    piece.style.left=Math.random()*100+'%'
    piece.style.animationDelay=-Math.random()*4+'s'
    piece.style.animationDuration=(2.6+Math.random()*2)+'s'
    shower.append(piece)
  }
  root.append(shower)
}

export function soloResults(app) {
  const panel=node('section')
  panel.id='solo'
  panel.hidden=true
  const title=node('h2'), reason=node('p'), stats=node('dl')
  const replay=node('button',TEXT.replay), back=node('button',TEXT.menu)
  panel.append(title,reason,stats,replay,back)
  app.append(panel)
  function show(state,detail) {
    panel.hidden=!state.finished
    if(panel.hidden) return
    const won=state.phase==='won'
    panel.classList.toggle('victory',won)
    title.textContent=won?TEXT.wonRound:state.lives?TEXT.expired:TEXT.died
    reason.textContent=won?TEXT.cleared:detail
    stats.replaceChildren()
    const score=[
      [TEXT.kills,state.kills],[TEXT.best,'×'+state.bestCombo],
      [TEXT.delivered,(won?state.collected:0)+' / '+state.total],
      [TEXT.gathered,state.collected+' / '+state.total],
      [TEXT.elapsed,clockText(Math.round(RULES.seconds-state.time))],
    ]
    for(const [label,value] of score) stats.append(node('dt',label),node('dd',value))
  }
  return {show,onResults(begin,menu){replay.onclick=begin; back.onclick=menu}}
}
