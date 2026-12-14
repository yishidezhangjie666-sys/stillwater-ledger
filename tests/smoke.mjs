import assert from 'node:assert/strict'
import {newDay,buy} from '../game/src/state.js'
import {press,release,tick} from '../game/src/fishing.js'
import {prices} from '../game/src/config.js'

function cast(){
  const g=newDay(1)
  press(g)
  tick(g,.83)
  release(g)
  assert.ok(g.deep)
  assert.equal(g.stock[0],11)
  tick(g,.46)
  assert.equal(g.phase,'waiting')
  return g
}
function bite(){
  const g=cast()
  tick(g,g.wait)
  assert.equal(g.phase,'bite')
  return g
}
function hook(){
  const g=bite()
  tick(g,g.window*.5)
  press(g)
  assert.equal(g.phase,'fighting')
  return g
}
const early=cast()
press(early)
assert.match(early.reason,/early/)
const late=bite()
tick(late,late.window)
assert.match(late.reason,/late/)
const snap=hook()
for(let i=0;i<500;i++)tick(snap,.01)
assert.match(snap.reason,/snapped/)
const g=hook()
assert.equal(g.fish,snap.fish)
for(let i=0;i<3000&&g.phase==='fighting';i++){
  if(g.tension>57 || g.surgeIn<.2 && g.tension>32) release(g)
  else if(g.tension<40) press(g)
  tick(g,.01)
}
assert.equal(g.phase,'caught')
assert.equal(g.catches.length,1)
assert.equal(g.total,g.catches[0].price)
assert.equal(g.gold,20+g.total)
assert.equal(g.journal[g.fish.id],g.kg)
g.gold=100
assert.ok(buy(g,1))
assert.equal(g.gold,100-prices[1])
assert.equal(g.rod,1)
assert.equal(buy(g,1),false)
press(g)
tick(g,120)
assert.equal(g.phase,'settlement')
console.log('PASS')
