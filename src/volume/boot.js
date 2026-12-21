import {sound} from './foley.js'
const snap=document.createElement('canvas')
let start=0,previous=0
export const length=6850
const loginKeys='oudendev'
export function startup(){start=performance.now();previous=0}
function ease(v){v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)}
const black='#111110',white='#f6f5eb',gray='#b3b7be'
const tiles=new Map()
function pattern(c,a,b){
 const id=a+b
 if(!tiles.has(id)){
  const s=document.createElement('canvas');s.width=s.height=2
  const p=s.getContext('2d');p.fillStyle=a;p.fillRect(0,0,2,2)
  p.fillStyle=b;p.fillRect(0,0,1,1);p.fillRect(1,1,1,1)
  tiles.set(id,c.createPattern(s,'repeat'))
 }
 return tiles.get(id)
}
export function boot(surface,ms,depress){
 const t=Math.max(0,ms-start)
 if(t>=length)return false
 const W=surface.width,H=surface.height,X=W/2,Y=H/2
 const c=surface.getContext('2d'),mobile=W<540
 const b=(x,y,w,h,col=black)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function txt(s,x,y,size=19,col=black,align='center',face='Jersey'){
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.font=size+'px '+face;c.fillText(s,Math.round(x),Math.round(y))
 }
 function frame(x,y,w,h,col=white,d=2){
  b(x,y,w,h);b(x+d,y+d,w-2*d,h-2*d,col)
 }
 function cursor(x,y){
  const rows=[1,2,3,4,5,6,7,8,9,10,6,6,7,7,8,8]
  rows.forEach((v,i)=>{
   let l=i<11?0:i<14?4:5
   b(x+2*l,y+i*2,(v-l)*2,2,white)
   if(i>1&&i!==15)b(x+2*l+1,y+i*2,(v-l)*2-2,2,black)
  })
 }
 function mac(x,y,k){
  c.save();c.translate(x,y);c.scale(k,k)
  b(-14,-16,28,33);b(-15,-15,30,31);b(-13,-14,26,29,white)
  b(-11,-12,22,17);b(-10,-11,20,15,white)
  b(-6,-8,2,3);b(5,-8,2,3);b(0,-7,1,4);b(-1,-4,2,1)
  b(-5,-2,2,2);b(4,-2,2,2);b(-3,0,7,1)
  b(-11,10,3,2);b(0,9,11,1);b(-12,17,24,2);b(-11,17,22,1,white)
  c.restore()
 }
 function disk(x,y){
  frame(x-23,y-13,46,26)
  b(x-21,y+1,42,1);b(x-18,y+6,3,3);b(x-2,y+6,20,2)
  for(let i=0;i<4;i++)b(x-17+i*3,y-9,1,6)
 }
 function finder(){
  b(0,0,W,H,pattern(c,'#93918b','#ecebe4'))
  b(0,0,W,30);b(0,0,W,28,white)
  mac(27,14,.62);txt('File     Edit     View     Special',52,15,19,black,'left')
  txt('Ouden',W-22,15,19,black,'right')
  const ww=Math.min(W-40,420),x=X-ww/2,y=Y-110,login=t>2170
  b(x+4,y+4,ww,226);frame(x,y,ww,226)
  for(let j=0;j<6;j++)b(x+7,y+6+j*3,ww-14,1)
  frame(x+11,y+5,16,16,white,1)
  const title=login?'Log In':'Startup Disk'
  b(X-61,y+3,122,20,white);txt(title,X,y+14,19);b(x,y+25,ww,2)
  if(!login){
   mac(X-69,y+84,2)
   txt('Welcome to',X-12,y+65,21,black,'left')
   txt('Ouden',X-14,y+96,48,black,'left')
   b(x+17,y+137,ww-34,1);disk(x+51,y+178)
   txt('System HD',x+91,y+163,18,black,'left')
   frame(x+91,y+180,ww-111,15)
   b(x+94,y+183,Math.floor((ww-117)*ease((t-580)/1440)),9,pattern(c,'#222','#666'))
  }else{
   mac(x+47,y+87,1.35)
   txt('Name',x+89,y+57,19,black,'left')
   txt('ouden',x+89,y+81,18,black,'left','Strong')
   txt('Password',x+89,y+110,19,black,'left')
   frame(x+88,y+123,ww-106,32)
   for(let j=0;j<loginKeys.length;j++){
    const at=2380+j*117
    if(t>=at){
     b(x+100+j*17,y+135,8,8)
     if(previous<at){depress(loginKeys[j]);sound('keys',true)}
    }
   }
   if(t<2380)b(x+99,y+130,2,19)
   frame(x+ww-118,y+168,102,40,white,3);frame(x+ww-113,y+173,92,30,t>3270?black:white)
   txt('Log In',x+ww-67,y+188,19,t>3270?white:black)
   if(t>=3270&&previous<3270){depress('return');sound('keys',true,'Enter')}
  }
  txt('Skip',W-30,H-30,18,black,'right')
 }
 function menuBar(){
  b(0,0,W,30);b(0,0,W,28,white)
  mac(27,14,.62);txt('File     Edit     View     Special',52,15,19,black,'left')
  txt('Finder',W-22,15,19,black,'right')
 }
 function windowFrame(x,y,w,h,title){
  b(x+3,y+3,w,h);frame(x,y,w,h)
  for(let i=0;i<6;i++)b(x+6,y+6+i*3,w-12,1)
  frame(x+11,y+5,16,16,white,1)
  frame(x+w-27,y+5,16,16,white,1);frame(x+w-27,y+5,10,9,white,1)
  const half=Math.min(w/2-31,title.length*4.8+9)
  b(x+w/2-half,y+3,half*2,20,white)
  txt(title,x+w/2,y+14,18)
  b(x,y+25,w,2)
 }
 const fw=Math.min(W-126,432),fx=Math.floor((W-fw-74)/2),fy=Math.floor(Y-117)
 const ix=fx+(fw-16)/4,iy=fy+100
 function desk(){
  b(0,0,W,H,pattern(c,'#93918b','#ecebe4'))
  menuBar()
  const right=W-57
  function caption(s,x,y,selected=false){
   const half=s.length*4.2+5
   b(x-half,y-10,half*2,20,selected?black:white)
   txt(s,x,y,17,selected?white:black)
  }
  function folder(x,y){
   frame(x-20,y-16,19,11)
   frame(x-20,y-11,41,27)
   b(x-18,y-8,37,2,pattern(c,black,white))
  }
  disk(right,69);caption('System HD',right,97)
  folder(right,150);caption('Projects',right,180)
  const ty=H-78
  frame(right-13,ty-14,26,32)
  frame(right-17,ty-19,34,6);frame(right-6,ty-23,12,5)
  for(let j=0;j<5;j++)b(right-8+j*4,ty-10,1,24)
  caption('Trash',right,ty+32)
  windowFrame(fx,fy,fw,239,'System HD')
  b(fx+2,fy+51,fw-4,1);b(fx+2,fy+54,fw-4,1)
  txt('4 items',fx+12,fy+39,16,black,'left');txt('28 MB available',fx+fw-12,fy+39,16,black,'right')
  b(fx+fw-18,fy+55,16,182,pattern(c,'#aaa',white))
  b(fx+fw-19,fy+55,1,182);frame(fx+fw-18,fy+56,16,32,white,1)
  b(fx+2,fy+220,fw-4,1);frame(fx+fw-18,fy+221,16,16)
  const selected=t>=4760,fg=selected?white:black
  if(selected)b(ix-22,iy-21,44,42)
  c.beginPath();c.arc(ix,iy,17,0,Math.PI*2);c.fillStyle=selected?black:white;c.fill()
  c.strokeStyle=fg;c.lineWidth=2;c.stroke()
  c.beginPath();c.ellipse(ix,iy,8,17,0,0,Math.PI*2);c.stroke()
  for(let j of [-7,0,7])b(ix-15,iy+j,30,1,fg)
  caption('Browser',ix,iy+31,selected)
  const rx=ix+(fw-16)/2
  folder(rx,iy);caption('System Folder',rx,iy+31)
  frame(ix-14,iy+55,28,32)
  for(let j=0;j<4;j++)b(ix-8,iy+62+j*5,j===3?9:16,1)
  caption('Read Me',ix,iy+102)
  mac(rx,iy+70,.93);caption('Ouden',rx,iy+102)
  const u=ease((t-3870)/880)
  if(t<4970)cursor(X+(ix+6-X)*u,Y+(iy-Y)*u)
  for(const at of [4780,4920])if(previous<at&&t>=at)sound('mouse',true)
  txt('Skip',30,H-30,18,black,'left')
 }
 if(t>=4970){
  if(snap.width!==W||snap.height!==surface.height){snap.width=W;snap.height=surface.height}
  snap.getContext('2d').drawImage(surface,0,0)
 }
 c.save();c.scale(1,surface.height/H);c.imageSmoothingEnabled=false
 if(t<320){
  b(0,0,W,H);const u=ease(t/160),v=ease((t-110)/210)
  b(X-X*u,Y-Y*v,W*u,Math.max(2,H*v),white)
 }else if(t<3550)finder()
 else{
  desk()
  if(t>=4970){
   const u=ease((t-4970)/590),q=ease((t-5930)/920)
   const ww=Math.round(110+(W*.88-110)*u+W*.12*q),hh=Math.round(70+(H*.83-70)*u+H*.17*q)
   const x=Math.round((W-ww)/2+(ix-X)*(1-u)),y=Math.round((H-hh)/2+(iy-Y)*(1-u))
   if(ww>216)windowFrame(x,y,ww,hh,'Ouden Browser')
   const border=6*(1-q),top=29*(1-q)
   b(x+border,y+top,ww-2*border,hh-top-border,white)
   if(t>=5240){
    c.globalAlpha=ease((t-5240)/310);c.imageSmoothingEnabled=true
    c.drawImage(snap,x+border,y+top,ww-2*border,hh-top-border)
   }
  }
 }
 c.restore();previous=t;return true
}
