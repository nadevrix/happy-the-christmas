// Short synthesised chimes, countdown pips and low hit notes.
import { startMusic, tone } from './music.js'
import { NOTES, GORE, MUSIC, RULES } from './config.js'

let context, master, muted=false
let urgent=false
export function tempo(state) {
  urgent=state.phase==='playing' && state.time<=RULES.urgent
}
export function chirp(name) {
  if(context && !muted) tone(context,master,context.currentTime,...MUSIC[name])
}
export function unlock() {
  if(!window.AudioContext) return
  if(!context) {
    context=new AudioContext()
    master=context.createGain()
    master.connect(context.destination)
    startMusic(context,master,()=>urgent)
  }
  if(context.state==='suspended') context.resume()
}
export function toggleSound() {
  unlock()
  muted=!muted
  if(master) master.gain.value=muted ? 0 : 1
  if(!muted) playSound('gift')
  return muted
}
export function playSound(event) {
  if(!context || muted) return
  NOTES[event].forEach((frequency,i)=>{
    const oscillator=context.createOscillator()
    const envelope=context.createGain()
    const start=context.currentTime+NOTES.step*i
    oscillator.type=event==='hit'?'triangle':'sine'
    oscillator.frequency.value=frequency
    envelope.gain.setValueAtTime(0,start)
    envelope.gain.linearRampToValueAtTime(NOTES.volume,start+0.008)
    envelope.gain.exponentialRampToValueAtTime(0.0001,start+NOTES.decay)
    oscillator.connect(envelope).connect(master)
    oscillator.start(start)
    oscillator.stop(start+NOTES.decay)
  })
}

export function squish() {
  if(!context || muted) return
  const s=GORE.squish, now=context.currentTime
  const noise=context.createBuffer(1,Math.ceil(context.sampleRate*s.duration),context.sampleRate)
  const samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++) {
    samples[i]=(Math.random()*2-1)*Math.abs(Math.sin(i/samples.length*s.bubbles*Math.PI))
  }
  const source=context.createBufferSource(), filter=context.createBiquadFilter(), gain=context.createGain()
  source.buffer=noise
  filter.type='lowpass'
  filter.frequency.setValueAtTime(s.cutoff,now)
  filter.frequency.exponentialRampToValueAtTime(s.finish,now+s.duration)
  filter.Q.value=s.resonance
  gain.gain.setValueAtTime(s.volume,now)
  gain.gain.exponentialRampToValueAtTime(s.endGain,now+s.duration)
  source.connect(filter).connect(gain).connect(master)
  source.start()
}
