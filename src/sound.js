// Short synthesised chimes, countdown pips and low hit notes.
import { NOTES } from './config.js'

let context, master, muted=false
export function unlock() {
  if(!window.AudioContext) return
  if(!context) {
    context=new AudioContext()
    master=context.createGain()
    master.connect(context.destination)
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
