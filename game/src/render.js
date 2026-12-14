import {seeded} from './random.js'

const palettes=[
 ['#728ec2','#ffb197','#ffe4ac','#729ca8','#20546a','#102f46','#ae8693','#655d79','#324663','#172e44','#ffe2ad'],
 ['#389fca','#9bdde1','#fff1be','#68c8c2','#187b88','#0c4056','#729daa','#416d83','#205463','#0b3648','#fffbd1'],
 ['#766798','#ff8965','#ffdc87','#e79271','#336979','#10394a','#c56d65','#855371','#423e59','#162f40','#ffca76'],
 ['#101839','#354778','#a98798','#536894','#203c63','#08182e','#544774','#37355c','#222846','#0c172d','#c0eaff']
]
const tau=Math.PI*2
function oval(c,x,y,w,h,color,rotation=0) {
  c.beginPath();c.ellipse(x,y,w,h,rotation,0,tau)
  c.fillStyle=color;c.fill()
}
function shape(c,color,...points) {
  c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.closePath();c.fillStyle=color;c.fill()
}
function path(c,d,fill,stroke,width=1) {
  const p=new Path2D(d)
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
}
function gradient(c,top,bottom,...colors) {
  const g=c.createLinearGradient(0,top,0,bottom)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  return g
}
export function drawFish(c,f,x,y,size,angle=0,shadow=false) {
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size)
  const {h,fork,fin,color,id}=f
  const ink=shadow?'#072d39':'#243542',rim=shadow?ink:'#ffe6a3'
  const paint=shadow?ink:gradient(c,-h,h,ink,color,color,'#fff3c3')
  const edge=shadow?ink:gradient(c,-h,h,color,'#ab4529',color)
  const tail=60+fork
  path(c,`M34 -6 Q55 -8 ${tail} ${-fork-6} L${tail-fork} 0 L${tail} ${fork+6} Q52 9 34 6Z`,edge,ink,1.5)
  for(let i=-2;i<=2;i++)shape(c,color,41,0,tail-6,i*fork*.47,47,i*2)
  for(let i=0;i<3+id%4;i++){
    const dx=-22+i*8
    shape(c,edge,dx,-h*.75,dx+fin*.74,-h-fin+i*2,dx+13,-h*.51)
  }
  shape(c,edge,-6,h*.6,11,h+fin*.6,15,h*.5,32,h*.8,27,h*.15)
  const body=`M-56 0 Q-39 ${-h*1.42} -6 ${-h} C21 ${-h} 29 -7 48 -6 L48 6 C22 7 22 ${h} -8 ${h} Q-36 ${h} -50 6 L-42 4Z`
  path(c,body,paint,ink,1.6)
  if(!shadow){
    c.save();c.clip(new Path2D(body))
    for(let j=-3;j<=3;j++)for(let i=0;i<9;i++) {
      const a=i*8-23+j%2*4,b=j*6
      if((i+j+id)%3===0)oval(c,a,b,2,1.6,id%2?rim:ink+'88')
      else path(c,`M${a} ${b} q5 3 0 6`,null,'#fff8bf66',.8)
    }
    path(c,`M-53 -6 Q-25 ${-h*1.6} 39 -5`,null,rim,4)
    path(c,'M-28 -15 Q-14 1 -30 15',null,ink,1.5)
    c.restore()
    path(c,'M-18 3 Q0 2 7 17 Q-10 17 -18 3',edge,ink)
    oval(c,-37,-4,5,5,rim);oval(c,-37,-4,3.7,3.7,ink);oval(c,-38,-5,1,1,'white')
    if(f.rank===3)for(let i=0;i<3;i++)
      path(c,`M25 ${i*4} q50 ${i*20-39} 64 ${i*33-31}`,null,rim,1.3)
  }
  c.restore()
}
function pine(c,x,y,h,ink,r) {
  c.fillStyle=ink;c.fillRect(x-h*.014,y-h,h*.028,h)
  for(let i=1;i<=8;i++){
    const w=h*i*.023,b=y-h+i*h*.114
    shape(c,ink,x,b-h*.28,x-w,b,x,b-h*.052,x+w,b+r()*3)
  }
}
function shore(c,p,water,r) {
  for(let layer=0;layer<4;layer++){
    const ink=p[6+layer],base=279+layer*12
    for(let x=0;x<1004;x+=3){
      const dist=Math.abs(x-(water?626:420))
      const h=layer<2? (2-layer)*31+Math.sin(x*.014+layer*5)*26+
        Math.sin(x*.035)*8+Math.sin(x*.075)*3+dist*.1+r()*3 :
        Math.max(0,(dist-115-(layer-2)*184)*.24+Math.sin(x*.018)*14)
      if(h<1)continue
      c.fillStyle=ink;c.fillRect(x,base-h,4,h+1)
      if(layer>=2 && r()<.36)pine(c,x,base-h+4,(10+r()*h*.85)*(layer-1)*.82,ink,r)
      c.globalAlpha=.23;c.fillRect(x,base,4,h*r()*.88);c.globalAlpha=1
    }
  }
}
let background,cacheKey
function lake(g) {
  const key=g.period+'-'+g.water+'-'+g.seed
  if(cacheKey===key)return background
  cacheKey=key
  background=document.createElement('canvas')
  background.width=1500;background.height=960
  const c=background.getContext('2d'),p=palettes[g.period],r=seeded(135+g.water)
  c.scale(1.5,1.5)
  c.fillStyle=gradient(c,0,280,...p.slice(0,3));c.fillRect(0,0,1000,280)
  const sx=715,sy=[145,92,159,115][g.period]
  const glow=c.createRadialGradient(sx,sy,38,sx,sy,245)
  glow.addColorStop(0,p[10]+'aa');glow.addColorStop(1,p[10]+'00')
  c.fillStyle=glow;c.fillRect(0,0,1000,280)
  oval(c,sx,sy,48,48,'#fff8d5')
  for(let i=0;i<23;i++){
    let x=r()*1050,y=12+r()*190
    for(let j=0;j<12;j++){
      oval(c,x+r()*165-85,y+r()*14,10+r()*79,1+r()*5,p[10]+'29',-.05)
    }
  }
  if(g.period===3)for(let i=0;i<99;i++)oval(c,r()*1000,r()*185,1,1,'#fffdec')
  c.fillStyle=gradient(c,275,640,...p.slice(3,6));c.fillRect(0,275,1000,365)
  shore(c,p,g.water,r)
  for(let i=0;i<1500;i++){
    const x=r()*1000,y=280+r()*360
    oval(c,x,y,2+r()*35,.3+r()*(y-230)/240,i%3?p[9]+'29':p[10]+'48')
  }
  for(let i=0;i<420;i++){
    const u=r()
    oval(c,sx+(r()-.5)*(70+u*230)*r(),280+u*260,2+r()*24,1+r(),u<.4?'#fff6bf99':p[10]+'55')
  }
  for(let i=0;i<6;i++) {
    const x=445+r()*146,y=65+r()*64
    path(c,`M${x} ${y} q7 -3 12 4 q3 -9 12 -9`,null,p[9],2)
  }
  // Timber landing and iron nails
  shape(c,'#251f29',0,502,220,526,380,640,0,640)
  for(let i=0;i<6;i++){
    const y=498+i*28,x=195+i*42
    shape(c,i%2?'#945642':'#ac6847',0,y,x,y+17,x+34,y+42,0,y+25)
    shape(c,p[10],0,y,x,y+17,x+3,y+20,0,y+2)
    for(let j=0;j<14;j++)oval(c,r()*x,y+5+r()*22,4+r()*40,1,'#522d2c77',.07)
    oval(c,x-9,y+29,3,2,'#312739')
  }
  for(const [x,y] of [[175,461],[281,547]]){
    c.fillStyle='#513338';c.fillRect(x-23,y,46,83)
    for(let i=0;i<16;i++)c.fillRect(x-21+r()*40,y,2,77*r())
    oval(c,x,y,23,9,'#e29d65');oval(c,x,y,17,6,'#8c4b38');oval(c,x,y,12,4,'#ca8552')
    for(let i=0;i<4;i++)path(c,`M${x-24} ${y+22+i*5} q26 12 48 -1`,null,i%2?'#a57549':'#edbd78',5)
  }
  for(let i=0;i<95;i++){
    const x=i<30?r()*86:805+r()*240,y=i<30?560:650,h=r()*(g.water?153:230),dx=r()*120-65
    shape(c,i%2?p[9]:p[5],x-7,y,x+dx*.35,y-h*.57,x+dx,y-h,x+6,y)
    if(i%8===0)oval(c,x+dx,y-h,5,20,'#452837',dx/140)
  }
  return background
}
function spray(c,x,y,t,n) {
  for(let i=0;i<n;i++) {
    const u=(i*.618+t*1.6)%1,side=i%2?1:-1
    oval(c,x+side*(20+u*(50+i%7*22)),y-Math.sin(Math.PI*u)*(18+i%9*13),
      1+i%4,2+i%6,'#e5ffffdc',side*.6)
  }
}
export function paint(canvas,g,t) {
  const c=canvas.getContext('2d')
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2)
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
  }
  c.setTransform(canvas.width/1000,0,0,canvas.height/640,0,0)
  c.drawImage(lake(g),0,0,1000,640)
  const fighting=g.phase==='fighting',bite=g.phase==='bite',flight=g.phase==='flight'
  const active=fighting||bite||flight||g.phase==='waiting'
  const u=flight?g.age/.45:1,deep=active&&g.deep
  const x=305+u*((deep?585:465)+g.rod*18-305)+(fighting?Math.sin(t*5)*28:0)
  const y=210+u*((deep?393:484)-210)-Math.sin(u*Math.PI)*174+Math.sin(t*4)*4+(bite?15:0)
  for(let i=0;i<6;i++){
    const a=500+Math.sin(t*.55+i*2)*185,b=425+i*29
    c.globalAlpha=.23
    drawFish(c,g.fish||{h:19,fork:15,fin:10,id:3},a,b,Math.cos(t*.55+i*2)>0?-.64:.64,0,true)
    c.globalAlpha=1
  }
  c.lineCap='round'
  const hot=bite||fighting&&(g.surgeIn<.55||g.tension>76)
  const tip=130+(fighting?g.tension*.92:0)+(g.phase==='casting'?-g.power*.8:0)
  const rod=`M35 553 Q183 55 388 ${tip}`
  path(c,rod,null,'#172437',10);path(c,rod,null,'#ebac56',4)
  path(c,'M29 570 L79 426',null,'#201e2a',21)
  path(c,'M37 546 L68 453',null,'#bb7141',15)
  for(const r of [31,24,17,8])oval(c,82,512,r,r,r%2?'#162838':'#ffc575')
  if(g.phase!=='lost'){
    const line=`M388 ${tip} Q${(388+x)/2} ${(tip+y)/2+(fighting?0:62)} ${x} ${y-12}`
    path(c,line,null,'#17243699',5);path(c,line,null,hot?'#ff5438':'#fff6cd',3)
  }
  if(g.phase!=='lost')for(let i=0;i<4;i++){
    const k=(t*.75+i*.25)%1
    c.globalAlpha=1-k;c.strokeStyle='#d6fffa';c.lineWidth=fighting?4:2
    c.beginPath();c.ellipse(x+(fighting?62:0),y+3,k*(fighting?185:84),k*24,0,0,tau);c.stroke()
    c.globalAlpha=1
  }
  if(fighting||g.phase==='caught'){
    const fy=y-11+Math.sin(t*8)*9
    oval(c,x+94,y+6,115,14,'#eaffffac')
    const scale=1.25+g.fish.rank*.19,angle=.36+Math.sin(t*7)*.14
    const mouthX=x+89-56*scale*Math.cos(angle),mouthY=fy-56*scale*Math.sin(angle)
    const leader=`M${x} ${y-12} L${mouthX} ${mouthY} q4 9 9 0`
    path(c,leader,null,'#142a36',5)
    path(c,leader,null,'#fff9d6',2)
    drawFish(c,g.fish,x+89,fy,scale,angle)
    spray(c,x+84,y,t,hot?74:28)
  }
  if(bite||g.phase==='waiting'&&g.age<.4)spray(c,x,y,t,32)
  if(g.phase!=='lost'){
    path(c,`M${x} ${y-38}v44`,null,'#1e2834',6)
    oval(c,x,y-10,13,15,'#252832');oval(c,x,y-10,11,13,'#fff8dc')
    path(c,`M${x-11} ${y-10}a11 13 0 0 1 22 0Z`,'#ff4125')
    oval(c,x,y-37,4,6,'#ff4929')
    if(bite){
      oval(c,x,y-89,30,30,'#ff4b25')
      c.fillStyle='white';c.font='bold 44px sans-serif';c.textAlign='center';c.fillText('!',x,y-73)
    }
  }
}
