import {sweet,safe} from './config.js'
import {chooseFish} from './species.js'
import {advance,recordCatch} from './state.js'

function enter(g,phase,sound) {
  g.phase=phase
  g.age=0
  g.cue=sound
}
function escape(g,reason) {
  g.reason=reason
  enter(g,'lost','snap')
  advance(g,6)
}
export function press(g) {
  if (g.phase==='ready' && g.stock[g.bait]) {
    g.power=0
    enter(g,'casting')
  } else if(g.phase==='waiting') escape(g,'Too early · Fish escaped')
  else if(g.phase==='bite') {
    g.tension=38
    g.stamina=100
    g.slack=0
    g.surgeIn=1.55
    g.held=true
    enter(g,'fighting','hook')
  } else if(g.phase==='fighting') g.held=true
  else if(['caught','lost'].includes(g.phase)) enter(g,'ready')
}
export function release(g) {
  g.held=false
  if(g.phase!=='casting') return
  g.stock[g.bait]--
  g.deep=g.power>=sweet(g.rod) && g.power<=95
  g.fish=chooseFish(g)
  const f=g.fish
  g.kg=+(f.min+g.random()*(f.max-f.min)).toFixed(2)
  g.wait=1.6+g.random()*2.2-f.rank*.32
  g.window=1.35-f.rank*.21
  enter(g,'flight','cast')
  advance(g,4)
}
function fight(g,dt) {
  const rank=g.fish.rank
  g.surgeIn-=dt
  if(g.surgeIn<-.68) g.surgeIn=1.65+g.random()*1.5-rank*.18
  const surge=g.surgeIn<=0
  const pull=(g.held?36+rank*4:-42)+(surge?61+rank*5:0)
  g.tension=Math.max(0,g.tension+pull*dt*(pull>0?1-g.rod*.14:1))
  if(g.tension>=100) return escape(g,'Line snapped!')
  g.slack=g.tension<9?g.slack+dt:0
  if(g.slack>1.4) return escape(g,'Slack line · Fish escaped')
  if(g.tension>=safe[0] && g.tension<=safe[1])
    g.stamina-=dt*(g.held?32:16)/(1+rank*.28)
  if(g.stamina<=0) {
    recordCatch(g,g.fish,g.kg)
    enter(g,'caught','catch')
  }
}
export function tick(g,dt) {
  if(['caught','lost','settlement'].includes(g.phase)) return
  g.age+=dt
  advance(g,dt)
  switch(g.phase) {
    case 'casting': g.power=50-50*Math.cos(g.age*2.85); break
    case 'flight': if(g.age>=.45) enter(g,'waiting','plip'); break
    case 'waiting': if(g.age>=g.wait) enter(g,'bite','bite'); break
    case 'bite': if(g.age>=g.window) escape(g,'Too late · Fish escaped'); break
    case 'fighting': fight(g,dt)
  }
}
