import {seeded} from './random.js'
import {prices,dayLength} from './config.js'

export function newDay(seed,previous) {
  const random=seeded(seed)
  return {seed,random,wind:+(random()>.5),day:(previous?.day||0)+1,
    gold:previous?.gold??20,rod:previous?.rod??0,journal:previous?.journal??{},
    stock:[12,...(previous?.stock.slice(1)??[3,1])],bait:0,water:0,
    phase:'ready',time:0,age:0,catches:[],total:0,
    get period(){return Math.min(3,Math.floor(this.time*4/dayLength))}}
}
export function recordCatch(g,fish,kg) {
  const price=Math.round(kg*fish.rate)
  g.catches.push({fish,kg,price})
  g.total+=price
  g.gold+=price
  g.journal[fish.id]=Math.max(kg,g.journal[fish.id]||0)
}
export function buy(g,i) {
  if (g.gold<prices[i] || i<=g.rod || !(i in prices)) return false
  g.gold-=prices[i]
  if(i<3) g.rod=i
  else {g.bait=i-3; g.stock[g.bait]+=4}
  return true
}
export function advance(g,seconds) {
  g.time=Math.min(dayLength,g.time+seconds)
  if(g.time>=dayLength) g.phase='settlement'
}
