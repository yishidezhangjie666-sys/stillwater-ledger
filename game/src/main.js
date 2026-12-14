import {newDay,buy} from './state.js'
import {bait,rods,prices,periods,waters,rarity,colors,sweet} from './config.js'
import {species} from './species.js'
import {press,release,tick} from './fishing.js'
import {controls} from './input.js'
import {paint,drawFish} from './render.js'
import {sound,enable} from './audio.js'
import {preset} from './shots.js'

const $=id=>document.getElementById(id)
const params=new URLSearchParams(location.search)
const requested=params.get('shot')
const shot=['start','cover','play','end'].includes(requested)?requested:null
let g=newDay(Number(params.get('seed')??Date.now()))
let menu=shot?preset(g,shot):'title',muted=false,t=1.3,oldList,oldGear
const button=(key,label,disabled=false,style='')=>
  `<button class="${style}" data-key="${key}" ${disabled?'disabled':''}>${label}</button>`
const primary=text=>button('act',text,false,'primary')
const image=(f,style='')=>`<canvas class="${style}" width="300" height="150" data-id="${f.id}"></canvas>`
function illustrate(node) {
  for(const el of node.querySelectorAll('canvas[data-id]'))
    drawFish(el.getContext('2d'),species[el.dataset.id],126,80,1.82)
}
function replace(id,html) {
  const node=$(id)
  if(node.rendered!==html){node.innerHTML=html;node.rendered=html}
}
function ledger() {
  if(oldList===g.catches.length)return
  oldList=g.catches.length
  $('list').innerHTML=g.catches.slice().reverse().map(({fish,kg,price})=>
    `<div class="row">${image(fish)}<div>${fish.name}<small>${kg.toFixed(2)} kg</small></div><strong>${price} g</strong></div>`).join('')||
    '<p>Your first catch goes here.</p><small>Fish sell on landing</small>'
  $('list').scrollTop=0
  illustrate($('list'))
  replace('total',`Day total <b>${g.total} g</b>`)
}
function hud() {
  const minutes=Math.floor(300+g.time*9)
  replace('clock',`<small>Day ${g.day} · ${periods[g.period]}</small>${String(Math.floor(minutes/60)).padStart(2,'0')}:${String(minutes%60).padStart(2,'0')}`)
  replace('count','<small>Caught</small>'+g.catches.length+' fish')
  replace('gold','<small>Gold</small>'+g.gold+' g')
  replace('day','Day '+String(g.day).padStart(2,'0'))
  replace('mute',muted?'Muted':'Sound on')
  ledger()
  const locked=!['ready','lost','caught'].includes(g.phase)
  const gear=[locked,g.water,g.rod,g.bait,g.stock.join()].join()
  if(oldGear!==gear){
    oldGear=gear
    replace('gear',button('w','<small>Water ↔</small>'+waters[g.water],locked)+
      button('s','<small>Rod '+(g.rod+1)+'</small>'+rods[g.rod],locked)+
      button('bait','<small>Bait ↻</small>'+bait[g.bait]+' × '+g.stock[g.bait],locked))
    document.querySelector('nav [data-key=s]').disabled=locked
  }
}
function bar(name,value,kind='') {
  const n=Math.round(value)
  const inside=kind==='cast'?'<em style="left:'+sweet(g.rod)+'%;width:'+(95-sweet(g.rod))+'%"></em>':''
  return `<div class="split label">${name}<span>${n}%</span></div><div class="track ${kind}">${inside}${kind?'<u style="left:'+n+'%"></u>':'<em style="width:'+n+'%"></em>'}</div>`
}
function meters(){
  let tag=periods[g.period]+' · '+waters[g.wind]+' active',title='Hold to cast',tip='Space or press the lake',bars=bar('Cast power',0,'cast')
  const depth=g.deep?'Deep water':'Shallows'
  switch(g.phase){
    case 'ready':
      if(!g.stock.some(Boolean)&&g.gold<5){title='No bait left';tip='Tap to settle the day'}
      else if(!g.stock[g.bait]){title='Out of bait';tip='Switch bait or visit shop'}
      break
    case 'casting':
      title='Release in green';tip='Hit the band for deep water';bars=bar('Cast power',g.power,'cast');break
    case 'flight':case 'waiting':
      tag=depth;title='Watch the float';tip='Wait for the splash…';bars='<small>Hook on the red !</small>';break
    case 'bite':
      tag=depth;title='Hook now!';tip='Press Space or tap';bars=bar('Bite window',100*(1-g.age/g.window));break
    case 'fighting':
      tag=depth+' · '+rarity[g.fish.rank]
      title=g.tension>76?'Ease off!':g.surgeIn<.55?'Surge! Release':g.tension<28?'Reel in!':'Fish on!'
      tip='Hold to reel · Stay in green'
      bars=bar('Line tension',g.tension,'tension')+bar('Fish stamina',g.stamina);break
    case 'settlement':
      tag='Night';title='Lines in';tip='Day complete';bars='<small>Final tally · '+g.total+' g</small>';break
    case 'lost':
      tag='Lost · 6 s penalty';title=g.reason;tip='Tap to try again';bars='<small>One bait lost</small>';break
    case 'caught':
      tag=rarity[g.fish.rank]+' · '+g.kg+' kg';title=g.fish.name;tip='Tap to continue'
      bars='<b>Sold for '+g.catches.at(-1).price+' gold</b>';break
  }
  replace('signal',`<small>${tag}</small><b>${title}</b><span>${tip}</span>`)
  replace('gauges',bars)
}
function journal() {
  return '<h2>Species journal <span>'+Object.keys(g.journal).length+'/13</span></h2><div class="grid">'+species.map(f=>{
    const kg=g.journal[f.id]
    return `<div>${kg?image(f):'<span class="unknown">?</span>'}${kg?f.name:periods[f.hour]+' · '+(f.deep?'Deep':'Shallow')}<small style="color:${colors[f.rank]}">${kg?kg+' kg':bait[f.lure]+' · '+(f.water?'Cove':'Reeds')}</small></div>`
  }).join('')+'</div>'+primary('Back to lake')
}
function shop() {
  return '<h2>Tackle shop <span>'+g.gold+' g</span></h2><small>Rods · Wider sweet spot & stronger line</small>'+
    [...rods,...bait].map((name,i)=>{
      const owned=i<=g.rod
      return (i===3?'<p></p><small>Bait · Four per pack</small>':'')+
        button('buy'+i,name+(i>=3?' · '+['Common','Rare','Legendary'][i-3]:'')+
        '<strong>'+(owned?'Owned':prices[i]+' g')+'</strong>',owned||prices[i]>g.gold,'buy')
    }).join('')+primary('Back to lake')
}
function settlement(){
  const best=g.catches.slice().sort((a,b)=>b.price-a.price)[0]
  return '<small>Day '+g.day+' · Settlement</small><h2>Day’s end</h2>'+
    (best?image(best.fish,'hero')+'<small>Best catch</small><h2>'+best.fish.name+' · '+best.kg+' kg</h2>':'<p>Empty creel. Fresh grubs tomorrow.</p>')+
    '<h2>'+g.catches.length+' caught <span>'+g.total+' g earned</span></h2><p>Journal · '+Object.keys(g.journal).length+' of 13 species</p>'+primary('Fish another day')
}
function show(){
  $('overlay').hidden=!menu
  if(!menu)return
  $('panel').innerHTML=({
    title:()=>`<i></i><h1>Stillwater Ledger</h1><b>Cast deep, hook fast, land the legend.</b>
    <p>Hold Space or click and hold to cast. Release in green. Press on the splash, then hold to reel. Let go on a surge.</p>
    <small>1–3 Bait · W Water · J / Tab Journal</small><small>S Shop · P Pause · M Mute</small>${primary('Click to begin')}`,
    pause:()=>'<h2>Paused</h2><p>Keep tension in green. Release when the line turns red.</p>'+primary('Resume'),
    journal,shop,settlement
  })[menu]()
  illustrate($('panel'))
}
function action(key) {
  if(shot)return
  if(key==='blur') {
    if(g.phase==='casting')g.phase='ready'
    g.held=false
    if(!menu){menu='pause';show()}
    return
  }
  if(key==='m')muted=!muted
  enable(muted)
  if(key==='m')return
  if(menu){
    if(menu==='shop'&&key.startsWith('buy')){
      if(buy(g,+key.slice(3)))sound('coin')
      show();return
    }
    if(!['act','enter','escape',menu==='journal'?'j':menu==='shop'?'s':'p'].includes(key))return
    if(menu==='settlement'){g=newDay(g.seed+7919,g);oldList=null}
    menu='';show();return
  }
  const free=['ready','caught','lost'].includes(g.phase)
  if(key==='p'||key==='j'||key==='s'&&free){
    if(g.phase==='casting')g.phase='ready'
    menu={p:'pause',j:'journal',s:'shop'}[key]
    g.held=false;show()
  }else if(key==='act'){
    if(g.phase==='ready'&&!g.stock[g.bait]) {
      const next=g.stock.findIndex(n=>n>0)
      if(next>=0)g.bait=next
      else if(g.gold>=5){menu='shop';show()}
      else g.phase='settlement'
    }else press(g)
  }else if(free){
    if(key==='w')g.water=1-g.water
    if(key==='bait')g.bait=(g.bait+1)%3
    if(['1','2','3'].includes(key))g.bait=+key-1
  }
}
controls(action,()=>{if(!menu&&!shot)release(g)})
let last=performance.now(),click=0,water=0
function frame(now){
  const dt=Math.min(.08,(now-last)/1000)
  last=now
  if(!shot&&!menu){
    t+=dt
    tick(g,dt)
    if(g.phase==='settlement'){menu='settlement';show()}
    if(g.cue){
      sound(g.cue)
      if(g.cue==='catch')setTimeout(()=>sound('coin'),520)
      g.cue=null
    }
    if(t>water){sound('water');if(g.period!==3)sound('bird');water=t+6}
    if(g.phase==='fighting'&&t>click){
      if(g.tension>76)sound('strain')
      else if(g.held)sound('click')
      click=t+.14
    }
  }
  if(menu==='title'&&!shot)t+=dt
  hud();meters();paint($('lake'),g,t)
  if(!shot)requestAnimationFrame(frame)
}
show()
if(g.phase==='settlement'){menu='settlement';show()}
frame(last)
if(shot)window.addEventListener('resize',()=>frame(last))
