// Profile dimensions control belly depth, tail fork and dorsal crest.
export const species = [
 ['Reedling',0,0,0,0,0,.2,1,9,'#65a498',16,9,8],
 ['Honeyfin',0,0,0,1,1,.5,2,10,'#eca544',26,14,9],
 ['Ink dart',0,1,0,0,3,.3,1.4,11,'#537997',12,16,4],
 ['Claybelly',0,0,0,1,2,1,3,8,'#ce7253',30,7,6],
 ['Moss sail',1,0,0,1,0,1,4,14,'#659454',23,12,23],
 ['Rosewake',1,1,1,1,2,2,5,15,'#ec7070',18,17,12],
 ['Bellgill',1,1,0,0,1,1,3,16,'#4c9ebc',29,15,15],
 ['Moonlace',1,0,1,2,3,2,5,14,'#9783c8',20,22,16],
 ['Thornray',2,0,1,1,2,3,7,21,'#bf5965',25,15,27],
 ['Glass pike',2,1,1,2,1,4,8,22,'#32a9a4',14,18,11],
 ['Dusk crown',2,1,1,1,3,3,6,24,'#8665b7',21,10,25],
 ['Sun sovereign',3,1,1,2,2,7,14,32,'#ff852e',27,22,22],
 ['Star keeper',3,0,1,2,3,8,16,34,'#559add',24,24,30]
].map(([name,rank,water,deep,lure,hour,min,max,rate,color,h,fork,fin],id)=>
 ({id,name,rank,water,deep,lure,hour,min,max,rate,color,h,fork,fin}))

export function chooseFish(g) {
  const weights = species.map(f=>{
    if (f.deep && !g.deep || f.rank===3 && g.bait!==2) return 0
    return [9,5,2,1][f.rank]*(g.water===f.water?3:1)*(g.period===f.hour?3:1)*
      (g.bait===f.lure?4:1)*(g.deep===!!f.deep?3:1)*(g.wind===f.water?1.3:1)
  })
  let roll = g.random()*weights.reduce((a,b)=>a+b)
  return species.find((_,i)=>(roll-=weights[i])<0)
}
