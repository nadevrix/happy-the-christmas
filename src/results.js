// Shared ranking table, online podium and winner celebration.
import { ONLINE as O, ARMS } from './config.js'

function node(tag,text) {
  const el=document.createElement(tag)
  if(text!==undefined) el.textContent=text
  return el
}

export function weaponName(key) {
  if(Number.isInteger(key)) return ARMS.names[key] || '—'
  return Object.hasOwn(O.weapons,key)?O.weapons[key]:'—'
}

export function standings(rows,id) {
  const table=node('table')
  const header=table.createTHead().insertRow()
  for(const title of O.columns) header.append(node('th',title))
  const names=new Map(rows.map(f=>[f.id,f.name]))
  const body=table.createTBody()
  for(const f of rows) {
    const tr=body.insertRow()
    const mine=id===f.id
    if(mine) tr.className='mine'
    const cause=f.hp?O.standing:names.get(f.killedBy) || O.disconnected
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
