// Title art, menus, sound control, in-game counters and the live compass map.
import { TEXT, ONLINE, MODES, DROPS as D, RULES, MAPS, ARMS, FACTIONS, COMBAT } from './config.js'
import { matchEvents } from './feed.js'
import { soloResults } from './results.js'
import { toggleSound } from './sound.js'

const svg=(body,view='0 0 32 32')=>`<svg viewBox="${view}" aria-hidden="true">${body}</svg>`
const hat=svg(`
  <path d="M13 58Q18 12 44 13Q65 -8 88 38L94 65H23Z" fill="#b31332" stroke="#17143d" stroke-width="5"/>
  <path d="M15 54Q27 3 63 12Q80 15 88 37L91 51L33 60Q41 32 50 25Q22 35 15 54" fill="#fb3244"/>
  <path d="M17 47Q25 16 47 13Q38 20 32 29Z" fill="#ff7771"/>
  <path d="M34 49Q61 39 94 47Q107 54 97 68Q65 63 33 71Q18 65 34 49" fill="#c1d5f8" stroke="#181843" stroke-width="4"/>
  <path d="M33 53Q52 43 91 48Q104 50 95 61Q71 56 32 65Q27 61 33 53" fill="#fffbeb"/>
  <circle cx="15" cy="57" r="13" fill="#dfeafe" stroke="#181843" stroke-width="4"/>
  <circle cx="13" cy="55" r="9" fill="#fffdf2"/>`,'-2 0 110 78')
const spark=svg('<path d="M16 0Q18 14 29 16Q18 18 16 32Q14 18 3 16Q14 14 16 0" fill="#ffd051"/>')
const gift=svg(`<path d="M16 10C0 9 10 -5 16 10C22 -5 32 9 16 10" fill="none" stroke="#ffd04a" stroke-width="3"/>
  <rect x="4" y="13" width="24" height="17" rx="3" fill="#ec2748"/><path fill="#be1e43" d="M4 14H28V18H4Z"/>
  <rect x="2" y="9" width="28" height="7" rx="2" fill="#ff5361"/><path fill="#ffd04a" d="M13 9H19V30H13Z"/>`)
const heart=svg(`<path fill="currentColor" d="M16 29C-9 12 7 -4 16 7C26 -4 41 12 16 29Z"/>
  <path d="M7 12Q7 9 10 9" stroke="white" stroke-width="3" stroke-linecap="round" fill="none"/>`)
const skull=svg(`<path fill="#fff5e0" d="M3 14a13 12 0 1 1 26 0q0 7-6 9v5q0 2-2 2H11q-2 0-2-2v-5q-6-2-6-9"/>
  <g fill="#321536"><circle cx="10.5" cy="14" r="4"/><circle cx="21.5" cy="14" r="4"/>
  <path d="M16 18L19 23H13ZM13 26H15V30H13ZM17 26H19V30H17Z"/></g>`)
const timer=svg(`<circle cx="16" cy="18" r="11" fill="none" stroke="currentColor" stroke-width="3"/>
  <path d="M13 2H19M16 3V6M25 9L27 7M16 12V18L20 21" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`)
const speaker=svg(`<path d="M3 12H9L16 6V26L9 20H3Z" fill="white"/>
  <g stroke="white" fill="none" stroke-width="2.6" stroke-linecap="round"><path class="waves" d="M21 11Q25 16 21 21M25 7Q33 16 25 25"/>
  <path class="mute" d="M21 12L29 20M29 12L21 20"/></g>`)
const triangle=svg('<path d="M8 6Q8 2 12 4L28 14Q31 16 28 18L12 28Q8 30 8 26Z" fill="currentColor"/>')

export function createUi() {
  document.title=TEXT.title.join(' ')
  const app=document.querySelector('#app')
  app.innerHTML=`
    <div id="shade"></div>
    <section id="menu">
      <h1>${hat}<span></span> <span></span><i>${spark}</i><i>${spark}</i><i>${spark}</i></h1>
      <div id="warning">${TEXT.warning}</div>
      <p id="story"></p>
      <div id="modes" role="group" aria-label="${MODES.label}">${MODES.choices.map((m,i)=>`<button type="button" aria-pressed="${i===MODES.default}">${m}</button>`).join('')}</div>
      <div id="maps">${MAPS.map((m,i)=>`<button type="button" aria-pressed="${i===0}"><b aria-hidden="true">${m.icon}</b>${m.name}</button>`).join('')}</div>
      <button id="play" disabled>${triangle}<span>${TEXT.loading}</span></button>
      <div id="keys"><div><kbd>WASD</kbd><small>${TEXT.or}</small><kbd>←↑↓→</kbd> ${TEXT.move}</div>
        <div><kbd>${TEXT.shift}</kbd> ${TEXT.run}</div>
        <div class="attack"><kbd>${TEXT.space}</kbd> ${TEXT.jump}</div>
        <div><kbd>${TEXT.strike}</kbd><small>${TEXT.or}</small><kbd>${TEXT.mouse}</kbd> ${TEXT.attack}</div>
        <div><kbd>${ARMS.hint}</kbd><span> · R ${TEXT.restart}</span></div>
      </div>
    </section>
    <section id="hud" hidden>
      <div class="pill" id="count" aria-label="${TEXT.gifts}">${gift}<span></span></div>
      <div class="pill" id="kills" aria-label="${TEXT.kills}">${skull}<span></span></div>
      <div id="weapon" class="pill"><small>${ARMS.hint}</small><span></span></div>
      <div id="practice" hidden>${MODES.controls.map(line=>`<div>${line}</div>`).join('')}</div>
      <button id="exit" hidden>${ONLINE.exit}</button>
      <div id="spectator" hidden></div>
      <div id="placement" hidden></div>
      <div id="combo" role="status"></div>
      <div class="pill" id="time" aria-label="${TEXT.seconds}">${timer}<span></span></div>
      <div class="pill" id="lives" aria-label="${TEXT.lives}">${heart.repeat(RULES.lives)}</div>
      <div id="hint" role="status"></div>
      <canvas id="map" width="320" height="320" aria-label="${TEXT.map}"></canvas>
    </section>
    <button id="sound" aria-label="${TEXT.soundOff}">${speaker}</button>`
  const events=matchEvents(app)
  const solo=soloResults(app)
  const get=id=>document.getElementById(id)
  const sound=get('sound'), play=get('play'), menu=get('menu'), hud=get('hud')
  sound.onclick=()=>{
    const mute=toggleSound()
    sound.classList.toggle('muted',mute)
    sound.setAttribute('aria-label',mute?TEXT.soundOn:TEXT.soundOff)
    sound.blur()
  }
  let lastReason
  function screen(state,reason=TEXT.story) {
    lastReason=reason
    const {phase}=state
    const playing=phase==='playing'
    get('warning').hidden=phase!=='start'
    get('combo').getAnimations().forEach(anim=>anim.cancel())
    get('combo').textContent=''
    events.reset(state)
    solo.show(state,reason)
    menu.hidden=playing || !!state.finished
    hud.hidden=!playing
    app.classList.toggle('playing',playing)
    const practice=state.mode===MODES.training
    const arena=state.mode===MODES.online
    get('exit').hidden=!arena
    get('placement').hidden=true
    hud.classList.remove('watching')
    get('spectator').hidden=true
    get('count').classList.toggle('online',arena)
    if(arena) get('count').removeAttribute('aria-label')
    else get('count').setAttribute('aria-label',TEXT.gifts)
    get('weapon').hidden=false
    get('time').hidden=practice
    get('lives').hidden=practice
    get('practice').hidden=!practice
    if(playing || state.finished) return
    const lines=phase==='start'?TEXT.title:TEXT[phase]
    menu.querySelectorAll('h1 span').forEach((span,i)=>{
      span.textContent=lines[i]
      span.dataset.word=lines[i]
    })
    menu.querySelector('h1').className=phase
    get('story').textContent=reason
    play.querySelector('span').textContent=play.disabled?TEXT.loading:phase==='start'?TEXT.play:TEXT.replay
  }
  screen({phase:'start'})
  const count=get('count').lastElementChild, clock=get('time').lastElementChild, hint=get('hint')
  const kills=get('kills').lastElementChild
  const popup=get('combo')
  function combo(count) {
    popup.textContent=TEXT.combo(TEXT.combos[(count-1)%TEXT.combos.length],count)
    popup.getAnimations().forEach(a=>a.cancel())
    popup.animate(COMBAT.popupFrames,{duration:COMBAT.popupMs})
  }
  const hearts=[...get('lives').children]
  const ctx=get('map').getContext('2d')
  function update({online,state,player,enemies,gifts,drops}) {
    events.update(online)
    const weapon=get('weapon').lastElementChild
    const name=ARMS.names[state.weapon], held=state.weapon>=D.start
    const label=held?D.ammo(name,state.ammo):name
    const key=held?D.slot:state.ammo?D.stored:ARMS.hint
    if(weapon.textContent!==label) weapon.textContent=label
    if(weapon.previousElementSibling.textContent!==key) weapon.previousElementSibling.textContent=key
    const seconds=Math.ceil(state.time)
    const arena=state.mode===MODES.online
    const score=arena?ONLINE.alive(state.alive):state.collected+' / '+state.total
    if(arena) {
      const watching=!!state.follow
      hud.classList.toggle('watching',watching)
      const banner=get('spectator')
      banner.hidden=!watching
      if(watching) {
        const title=ONLINE.spectator(state.alive,seconds)
        if(banner.textContent!==title) banner.textContent=title
      }
      const toast=get('placement')
      toast.hidden=!state.place || performance.now()>=state.toastUntil
      if(!toast.hidden) toast.textContent=ONLINE.out(state.place)
    }
    if(kills.textContent!==String(state.kills)) kills.textContent=state.kills
    if(count.textContent!==score) count.textContent=score
    if(clock.textContent!==String(seconds)) {
      clock.textContent=seconds
      get('time').classList.toggle('urgent',seconds<=RULES.urgent)
    }
    const message=state.follow?ONLINE.watching(state.follow.fighter.name):arena && state.bannerTime?state.banner:state.hint
    if(hint.textContent!==message) hint.textContent=message
    hearts.forEach((h,i)=>h.classList.toggle('empty',i>=state.lives))
    drawMap(ctx,state.follow || player,arena?online.targets:enemies,gifts,drops,state.remaining,MAPS[state.map])
  }
  function selector(id,choose) {
    const cards=[...get(id).children]
    cards.forEach((card,i)=>card.onclick=()=>{
      choose(i)
      cards.forEach(other=>other.setAttribute('aria-pressed',String(other===card)))
      card.blur()
    })
  }
  return {screen,update,combo,feed:events.feed,board:events.board,onResults:solo.onResults,onExit:leave=>get('exit').onclick=leave,onMap:choose=>selector('maps',choose),onMode:choose=>{
    selector('modes',index=>{
      choose(index)
      const online=index===MODES.online
      get('maps').hidden=online
      get('keys').querySelector('span').hidden=online
      if(online) {
        get('story').textContent=ONLINE.story
        play.querySelector('span').textContent=TEXT.play
        return
      }
      play.querySelector('span').textContent=menu.querySelector('h1').classList.contains('start')?TEXT.play:TEXT.replay
      get('story').textContent=menu.querySelector('h1').classList.contains('start')?
        (index===MODES.training?MODES.practice:TEXT.story):lastReason
    })
  },onPlay(callback){
    play.onclick=callback
    play.disabled=false
    screen({phase:'start'})
  }}
}

function drawMap(ctx,player,enemies,gifts,drops,remaining,map) {
  ctx.setTransform(1,0,0,1,160,160)
  ctx.clearRect(-160,-160,320,320)
  const scale=144/RULES.radius
  function dot({x,z},r,color) {
    ctx.beginPath()
    ctx.arc(x*scale,z*scale,r,0,Math.PI*2)
    ctx.fillStyle=color
    ctx.fill()
  }
  for (const [x,z] of map.trees) dot({x,z},5,'#8eacd25e')
  ctx.fillStyle=remaining?'#58e2a9':'#ffce43'
  ctx.beginPath()
  ctx.moveTo(0,-22)
  ctx.lineTo(16,10)
  ctx.lineTo(-16,10)
  ctx.fill()
  ctx.fillRect(-4,10,8,7)
  for (const gift of gifts) if(gift.visible) dot(gift.position,9,'#ffcf47')
  for (const enemy of enemies) if(enemy.visible) dot(enemy.position,enemy.chasing?9:7,enemy.role==='rival'?FACTIONS.mapColor:'#ff4861')
  for(const d of drops) if(d.visible) {
    dot(d.position,D.dot,D.marker)
    dot(d.position,D.center,D.inner)
  }
  ctx.translate(player.position.x*scale,player.position.z*scale)
  ctx.rotate(-player.rotation.y)
  ctx.beginPath()
  ctx.moveTo(0,17)
  ctx.lineTo(-13,-13)
  ctx.lineTo(0,-8)
  ctx.lineTo(13,-13)
  ctx.closePath()
  ctx.strokeStyle='#1d2444'
  ctx.lineWidth=5
  ctx.stroke()
  ctx.fillStyle='white'
  ctx.fill()
}
