import {species} from './species.js'
import {recordCatch} from './state.js'
export function preset(g,shot) {
  if(shot==='start') return 'title'
  for(const [id,kg] of [[0,.8],[4,2.3],[1,1.6],[9,5.4],[5,3.8]])
    recordCatch(g,species[id],kg)
  Object.assign(g,{time:72,water:1,rod:1,bait:2,stock:[10,1,0],gold:g.gold-85,
    fish:species[11],kg:10.6,deep:true,power:87,phase:'fighting',age:2,
    tension:63,stamina:41,surgeIn:.32,held:true})
  if(shot==='end') {
    recordCatch(g,g.fish,g.kg)
    g.time=120
    g.phase='settlement'
  }
  if(shot==='play') {g.time=45;g.phase='waiting';return 'journal'}
  return ''
}
