let ctx,master
export function enable(muted) {
  if(!ctx) {
    ctx=new AudioContext()
    master=ctx.createGain()
    master.connect(ctx.destination)
  }
  ctx.resume()
  master.gain.value=muted?0:.42
}
function note(hz,end,duration,volume=.17,delay=0,type='sine') {
  const t=ctx.currentTime+delay,o=ctx.createOscillator(),v=ctx.createGain()
  o.type=type
  o.frequency.setValueAtTime(hz,t)
  o.frequency.exponentialRampToValueAtTime(end,t+duration)
  v.gain.setValueAtTime(0,t)
  v.gain.linearRampToValueAtTime(volume,t+.008)
  v.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.connect(v).connect(master)
  o.start(t);o.stop(t+duration)
}
function wash(duration,hz,volume) {
  const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*duration),ctx.sampleRate)
  const data=buffer.getChannelData(0)
  for(let i=0;i<data.length;i++) data[i]=(Math.random()-.5)*volume*Math.sin(Math.PI*i/data.length)**2
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
  source.buffer=buffer;filter.type='bandpass';filter.frequency.value=hz
  source.connect(filter).connect(master);source.start()
}
export function sound(id) {
  if(!ctx || !master.gain.value)return
  switch(id) {
    case 'cast': wash(.4,1300,.7);break
    case 'plip': note(370,920,.18);wash(.25,700,.7);break
    case 'bite': wash(.48,2400,1);note(550,1240,.3,.4);note(970,1450,.24,.3,.12);break
    case 'hook': note(145,480,.14);break
    case 'snap': note(520,50,.34,.28,0,'triangle');wash(.13,3300,1);break
    case 'click': note(760,320,.045,.1,0,'triangle');break
    case 'strain': note(159,210,.23,.065,0,'sawtooth');break
    case 'catch': [392,494,587,784,988].forEach((n,i)=>note(n,n,.69,.24,i*.1));break
    case 'coin': note(1250,1250,.25);note(1760,1760,.38,.15,.08);break
    case 'water': wash(3,520,.15);break
    case 'bird': note(2100,3100,.2,.035);note(2800,2100,.22,.035,.2)
  }
}
