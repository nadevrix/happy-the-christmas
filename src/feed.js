// Temporary elimination messages and the held online scoreboard.
import { TEXT, ONLINE } from './config.js'
import { standings, weaponName } from './results.js'

export function matchEvents(app) {
  const log=document.createElement('aside')
  log.id='feed'
  log.setAttribute('role','log')
  const panel=document.createElement('section')
  panel.id='board'
  panel.hidden=true
  const title=document.createElement('h2')
  title.textContent=TEXT.scoreboard
  app.append(log,panel)
  let previous=''
  function feed(killer,victim,weapon) {
    const row=document.createElement('div')
    const names=document.createElement('b')
    names.textContent=killer?`${killer} ✂ ${victim}`:victim
    row.append(names,killer?weaponName(weapon):ONLINE.disconnected)
    log.prepend(row)
    if(log.childElementCount>TEXT.feedLimit) log.lastElementChild.remove()
    setTimeout(()=>row.remove(),TEXT.feedMs)
  }
  function board(show,online) {
    panel.hidden=!show
    if(!show) {
      previous=''
      return
    }
    const fighters=online.roster()
    const key=fighters.map(f=>f.hp+'-'+f.kills+'-'+f.place).join(',')
    if(previous===key) return
    previous=key
    const rows=fighters.sort((a,b)=>b.hp-a.hp || (a.place || 0)-(b.place || 0) || b.kills-a.kills)
      .map((f,i)=>({...f,place:i+1}))
    panel.replaceChildren(title,standings(rows,online.id,true))
  }
  function reset(state) {
    board(false)
    if(!state.finished) log.replaceChildren()
  }
  return {feed,board,reset,update(online){if(!panel.hidden) board(true,online)}}
}
