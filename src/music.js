// Web Audio clock scheduler for the glockenspiel, bouncing bass and sleigh bells.
import { MUSIC as M } from './config.js'

const hz=note=>M.tuning*2**((note-M.reference)/M.octave)

export function tone(ctx,out,at,freq,end,length,volume,type='sine') {
  const oscillator=ctx.createOscillator(), gain=ctx.createGain()
  oscillator.type=type
  oscillator.frequency.setValueAtTime(freq,at)
  if(end!==freq) oscillator.frequency.exponentialRampToValueAtTime(end,at+length)
  gain.gain.setValueAtTime(0,at)
  gain.gain.linearRampToValueAtTime(volume,at+M.attack)
  gain.gain.exponentialRampToValueAtTime(M.floor,at+length)
  oscillator.connect(gain).connect(out)
  oscillator.start(at)
  oscillator.stop(at+length)
}

export function startMusic(ctx,out,urgent) {
  let bar=0, beat=0, next=ctx.currentTime
  function schedule() {
    if(ctx.state!=='running') return
    next=Math.max(next,ctx.currentTime)
    while(next<ctx.currentTime+M.lookAhead) {
      const note=M.lead[bar][beat], chord=M.harmony[bar]
      function sound(freq,length,level,type) {
        tone(ctx,out,next,freq,freq,length,level,type)
      }
      if(note) for(const [ratio,volume,length] of M.glock) sound(hz(note)*ratio,length,volume)
      if(beat%4===0) sound(hz(chord[beat/4]),M.bassDecay,M.bass,'triangle')
      if(beat%4===2) for(const n of chord.slice(2)) sound(hz(n),M.chordDecay,M.chord,'triangle')
      for(const f of M.bells) sound(f,M.bellDecay,M.bellVolume*(beat%2?1:M.accent))
      next+=60/(urgent()?M.urgentBpm:M.bpm)/M.subdivision
      if(++beat===M.lead[bar].length) {
        beat=0
        bar=(bar+1)%M.lead.length
      }
    }
  }
  schedule()
  setInterval(schedule,M.interval)
}
