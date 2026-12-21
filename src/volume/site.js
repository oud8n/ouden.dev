import {flip,active} from './foley.js'

import {articles} from './articles.js'

const mint='#edb898'
import {works,tools} from './data.js'
export const surface=document.createElement('canvas'),c=surface.getContext('2d',{alpha:false}),audio=document.querySelector('audio')
surface.id='plain'
let w,h,m,sky,heroH,over='',pic=[],last=-1,dirty=true,store={},zoomed=false,quiet=false,off=false
let offset=0,ratio=1,limit=0,previous='',focus='',sx=0
export let hits=[]
const ink='#15132b',milk='#f2e7cb',cyan='#e5d7b4',pink='#fa603a',body='#e1dded',muted='#b6ad98'
const pages=['About','Projects','Stack','Notes','Contact'],marks={}
const notes=[["credits","Credits without a mutex: let PostgreSQL count the money","8 min"],["llm-physics","Don’t trust the generator: self-checking physics problems","9 min"],["idempotency","Idempotency keys, on by default","7 min"]]
const planned=[["The race condition in my login rate limiter", "Next", "bridge", "LOGIN"], ["SQLITE_BUSY and a desktop app that writes from three places", "Planned", "lamp", "SQLITE"], ["Importing a problem bank that wasn’t built to be imported", "Planned", "field", "IMPORT"], ["Refactoring forms without changing a pixel", "Planned", "coupe", "FORMS"]]
let stretch=1
let lead=0,navUntil=0
export function navigating(){return performance.now()<navUntil}
function measure(){document.body.style.height=Math.ceil(innerHeight+lead+limit*ratio)+'px'}
export function entry(v){if(v!==lead){lead=v;measure()}}
const prompt=document.getElementById('command')
let consoleOn=false,historyList=[],historyPos=0,transcript=[],terminalTop=0,climate='auto',storm=false
const welcome='Type help for commands.'
function visitBrief(){location.assign(import.meta.env.BASE_URL+'work/')}
function flipTerminal(open=!consoleOn){
 if(large)expand(false)
 consoleOn=open;dirty=true;over=''
 document.documentElement.style.overflow=open?'hidden':''
 if(open){
  terminalTop=scrollY;store.zoom(true);prompt.disabled=false;prompt.value=''
  prompt.focus({preventScroll:true})
 }else{
  prompt.blur();prompt.disabled=true;scrollTo(0,terminalTop)
 }
 requestAnimationFrame(()=>accessible(false))
}
function run(command){
 const k=command.trim().toLowerCase();prompt.focus({preventScroll:true})
 if(!k)return
 historyList.push(k);historyPos=historyList.length;prompt.value=''
 let answer=''
 switch(k){
 case 'whoami':case 'about':answer='Ouden, fullstack developer based in the Netherlands. I work on Flip Flow at Taskforce and build my own products.';break
 case 'help':answer='about, hobbies, work, projects, stack, notes, contact, cv, brief, music, next, prev, clear, exit. Type a project name for details.';break
 case 'hobbies':answer='Cars, photography, guitar and machine learning. I’m saving up for a used Japanese car.';break
 case 'work':case 'experience':answer='Taskforce · Flip Flow. I work on safe retries, concurrent login attempts and reusable forms.';break
 case 'cv':case 'brief':answer='Ouden · Netherlands. Fullstack developer at Taskforce since July 2026. Go, TypeScript, PostgreSQL and React. Remote work in English or Russian. Personal projects include physics.ai and chronly.';break
 case 'projects':answer='physics.ai — physics exam trainer. chronly — Linux time tracking. Nymph — perfume store. GoEdit — Android video editor. ouden.dev — this portfolio.';break
 case 'stack':answer='Go and TypeScript for APIs, PostgreSQL and SQLite for storage, React and Next.js for the web, Wails for desktop and Kotlin for Android.';break
 case 'notes':answer=notes.slice(0,3).map(n=>n[1]).join(' · ');break
 case 'contact':answer='Email  skipyy1@proton.me   Telegram  @oud8n   GitHub  oud8n   Discord  socoolbaby';break
 case 'clear':transcript=[];dirty=true;return
 case 'exit':flipTerminal(false);return
 case 'music':answer=(song===fallback?'Featured · ':'Now playing · ')+song.artist+' — '+song.name;break
 case 'cat':answer='=^.^=';break
 default:answer=works.find(a=>a[0].toLowerCase()===k)?.[3]||'Unknown command. Type help.'
 }
 transcript.push(['> '+k,cyan],[answer,body]);transcript=transcript.slice(-14)
 document.querySelector('#speech').textContent=answer;dirty=true
}
prompt.addEventListener('keydown',e=>{
 e.stopPropagation()
 if(e.isComposing)return
 if(e.key==='Escape'){e.preventDefault();flipTerminal(false)}
 else if(e.key==='Enter'){e.preventDefault();run(prompt.value)}
 else if(['ArrowUp','ArrowDown'].includes(e.key)){
  e.preventDefault();historyPos=Math.max(0,Math.min(historyList.length,historyPos+(e.key==='ArrowDown'?1:-1)))
  prompt.value=historyList[historyPos]||'';dirty=true
 }
})
prompt.oninput=()=>dirty=true
function terminal(){
 hits=[];rect(0,0,w,h,'#101427')
 anchor('Exit terminal','Back',sx,28,()=>flipTerminal(false),23,cyan,'left',true)
 word('ouden.dev',w-sx,28,23,pink,'right');rect(sx,48,w-sx*2,1,'#365460')
 word('Terminal',sx,81,43,milk)
 const commands=['about','work','projects','contact','help']
 let x=sx,y=113
 for(const name of commands){
  c.font='20px Jersey';const width=textWidth(name)+14
  if(x+width>w-sx){x=sx;y+=37}
  rect(x,y,width,32,hot(name)?'#3f4560':'#223047');word(name,x+7,y+16,20,cyan)
  hit(name,x,y,width,32,()=>run(name),true);x+=width+5
 }
 const size=w<530?14:16,lh=size+7,lim=Math.floor((w-sx*2)/(.61*size))
 const lines=[]
 for(const [msg,col] of [[welcome,muted],...transcript]){
  let s=msg
  while(s.length>lim){let k=s.lastIndexOf(' ',lim);if(k<1)k=lim;lines.push([s.slice(0,k),col]);s=s.slice(k).trimStart()}
  lines.push([s,col])
 }
 y+=57;c.font=size+'px Mono';c.textAlign='left';c.textBaseline='middle'
 for(const [line,col] of lines.slice(-Math.max(1,Math.floor((h-65-y)/lh)))){
  c.fillStyle=col;c.fillText(line,sx,y);y+=lh
 }
 const line='> '+prompt.value.slice(-lim+4)
 c.fillStyle=mint;c.fillText(line,sx,y+6)
 if(quiet||Math.floor(performance.now()/550)%2===0)rect(sx+c.measureText(line).width+2,y-2,9,17,mint)
 hit('Type command',0,Math.min(y-13,h-70),w,h,()=>prompt.focus({preventScroll:true}),true)
}
let ac,passed=-1,passing
function armAudio(){
 if(!window.AudioContext)return
 ac??=new AudioContext()
 if(ac.state==='suspended')ac.resume().catch(()=>{})
}
function trainSound(t,night){
 if(quiet||audio.paused||!ac||ac.state!=='running')return
 const cycle=Math.floor((t*25+9000)/(w/2+310))
 if(cycle===passed)return
 passed=cycle
 const len=2.7,n=Math.round(ac.sampleRate*len),buffer=ac.createBuffer(1,n,ac.sampleRate),data=buffer.getChannelData(0)
 let prev=0
 for(let i=0;i<n;i++){
  const dt=i/ac.sampleRate,p=dt/len
  prev=.967*prev+.033*(Math.random()*2-1)
  data[i]=prev*Math.sin(p*Math.PI)**2*(.64+.35*Math.exp(-(dt%.18)*38))
 }
 const s=ac.createBufferSource(),g=ac.createGain()
 s.buffer=buffer;g.gain.value=night?.115:.145
 const pan=ac.createStereoPanner()
 pan.pan.setValueAtTime(-.85,ac.currentTime);pan.pan.linearRampToValueAtTime(.85,ac.currentTime+len)
 s.connect(g).connect(pan).connect(ac.destination);s.start();passing=s
}
function shower(y,H,t){
 const wet=storm?1:quiet||climate==='day'?0:Math.max(0,Math.sin(t*.21-1.6)*3-2)
 if(wet<=0)return
 c.save();c.beginPath();c.rect(0,y,w,H);c.clip();c.globalAlpha=.42*wet
 for(let i=0;i<w*.42;i++){
  const d=(((t*(117+i%5*24)+i*853)%(H+10))-8)
  const x=(i*391+d*-.18)%w
  rect(x,y+d,1,6,'#a8c6ea');rect(x-1,y+d+6,1,3,'#a8c6ea')
 }
 c.restore()
}


export function locked(){return consoleOn||large}
const access=document.querySelector('#access')
function link(path){window.open(path.startsWith('/')?import.meta.env.BASE_URL+path.slice(1):path,'_blank','noopener,noreferrer')}
function hit(id,x,y,a,b,fn,sticky=false){
 hits.push({id,x,y:y-(sticky?0:offset),a,b,fn,sticky})
}
const textWidths=new Map(),textBlocks=new Map(),typeMetrics=new Map()
function known(map,key,max,read){
 if(map.has(key))return map.get(key)
 const value=read()
 if(map.size>=max)map.delete(map.keys().next().value)
 map.set(key,value)
 return value
}
function textWidth(s){
 return known(textWidths,c.font+'\u001f'+s,768,()=>c.measureText(s).width)
}
function textRows(s,width){
 return known(textBlocks,c.font+'\u001f'+width+'\u001f'+s,128,()=>{
  const rows=[]
  let row=''
  for(const part of s.split(' ')){
   if(row&&textWidth(row+' '+part)>width){rows.push(row);row=''}
   row+=(row?' ':'')+part
  }
  rows.push(row)
  return rows
 })
}
function clearTextMetrics(){
 textWidths.clear();textBlocks.clear();typeMetrics.clear();readerWidth=0;dirty=true
}
function word(s,x,y,size,co=milk,align='left'){label(s,x,y,size,co,align);return textWidth(s)}
function wrap(s,x,y,W,size,lh,color=body){
 c.font=size+'px Jersey'
 for(const row of textRows(s,W)){word(row,x,y,size,color);y+=lh}
 return y
}
function anchor(id,title,x,y,fn,size=24,color=cyan,align='left',sticky=false){
 const on=over===id||focus===id
 let width=word(title,x,y,size,on?milk:color,align)
 const a=x-(align==='right'?width:align==='center'?width/2:0)
 if(!sticky||on)rect(a,y+size*.43,width,on?2:1,on?milk:color)
 hit(id,a-5,y-18,width+10,36,fn,sticky);return width
}
function go(name,push=true){
 navUntil=performance.now()+900
 if(name!=='Home')store.zoom(true)
 const dest=name==='Home'?0:marks[name]??0
 if(push)pushPage('#'+name.toLowerCase())
 scrollTo({top:name==="Home"?0:lead+Math.round(Math.min(limit,dest)*ratio),behavior:quiet||!push?'instant':'smooth'})
}
function section(name,y){
 marks[name]=y-96
 word(name,sx,y+12,44,pink)
 rect(sx,y+38,w-sx*2,1,'#755b88')
 return y+67
}
let project=0
const icons=new Map()
async function loadIcons(){
 const doc=new DOMParser().parseFromString(await (await fetch('tool-logos.svg')).text(),'image/svg+xml')
 for(const sym of doc.querySelectorAll('symbol')){
  const img=new Image()
  img.onload=()=>{icons.set(sym.id,img);dirty=true}
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="'+sym.getAttribute('viewBox')+'" color="#e5d7b4" fill="#e5d7b4">'+sym.innerHTML+'</svg>')
 }
}
const stamps=[
 ['...1111...','..1....1..','.1..22..1.','1..2222..1','1...22...1','1........1','.1......1.','..1....1..','...1111...'],
 ['...1111...','.11....11.','.1..1...1.','1...1....1','1...111..1','1........1','.1......1.','.11....11.','...1111...'],
 ['...1111...','....11....','..111111..','.1......1.','.1.2222.1.','.1.2222.1.','.1......1.','.11111111.'],
 ['1111111111','1........1','1..22....1','1..222...1','1..2222..1','1..222...1','1..22....1','1........1','1111111111'],
 ['1111111111','1........1','1.2......1','1..2.....1','1.2..222.1','1........1','1111111111','....11....','..111111..'],
 ['1111111...','1.....11..','1.....111.','1.222...1.','1.......1.','1.22222.1.','1.......1.','1.2222..1.','1.......1.','111111111.']
]
function stamp(i,x,y,b,col,accent=pink){
 stamps[i].forEach((row,j)=>[...row].forEach((v,k)=>{if(v!=='.')rect(x+k*b,y+j*b,b,b,v==='2'?accent:col)}))
}
let midnight=false,petUntil=-1,book='',selection='All',switchAt=0
let readerWidth=0,bookRows=[],bookHeight=0,articleScroll=0,volumeError=false
const hot=id=>over===id||focus===id
const visible=(y,b)=>y<offset+h&&y+b>offset
let large=false
const fallback={id:'0XFZeItaZHlOOYgWSdh8O7',name:'Idioteque',artist:'Radiohead',image:'https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02f1ac4f358752b321586b3d78'}
let song=fallback
const musicPanel=document.querySelector('#spotify')
const player=musicPanel.querySelector('iframe'),listen=document.querySelector('#listen')
let playerTimer
function resetPlayer(){
 clearTimeout(playerTimer)
 player.hidden=true;player.removeAttribute('src')
 listen.hidden=false;listen.disabled=false;listen.textContent='Listen here'
}
window.addEventListener('message',event=>{
 if(event.origin!=='https://open.spotify.com'||event.source!==player.contentWindow||!player.hasAttribute('src'))return
 let msg=event.data
 if(typeof msg==='string'){try{msg=JSON.parse(msg)}catch{return}}
 if(msg?.type!=='ready'&&msg?.type!=='playback_update')return
 clearTimeout(playerTimer)
 player.hidden=false;listen.hidden=true
})
function showTrack(){
 if(player.dataset.track!==song.id){
  player.dataset.track=song.id
  resetPlayer()
 }
 const art=musicPanel.querySelector('img')
 art.hidden=true
 art.onload=()=>art.hidden=false
 art.onerror=()=>art.hidden=true
 art.src=song.image||fallback.image
 musicPanel.querySelector('a').href='https://open.spotify.com/track/'+song.id
 musicPanel.querySelector('strong').textContent=song===fallback?'Featured':'Now playing'
 musicPanel.querySelector('.record span').textContent=song.artist+' — '+song.name
}
function loadPlayer(){
 if(player.hasAttribute('src'))return
 player.src='https://open.spotify.com/embed/track/'+song.id
 listen.disabled=true;listen.textContent='Loading Spotify…'
 playerTimer=setTimeout(()=>{
  resetPlayer()
  listen.textContent='Player unavailable · Retry'
 },8000)
}
listen.onclick=loadPlayer
function listenHere(){
 if(musicPanel.hidden){
  musicPanel.hidden=false;showTrack()
  musicPanel.querySelector('a').focus({preventScroll:true})
 }
 loadPlayer()
}
function play(){
 musicPanel.hidden=!musicPanel.hidden
 if(!musicPanel.hidden)showTrack()
}
musicPanel.querySelector('button').onclick=play
musicPanel.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')musicPanel.hidden=true}
async function refreshTrack(){
 if(document.hidden)return
 let next=fallback
 try{
  const path=import.meta.env.BASE_URL+'api/now'
  const result=await fetch(path,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(8500)})
  const data=await result.json()
  if(/^[a-zA-Z0-9]{22}$/.test(data.id)&&data.name&&data.artist)next=data
 }catch{}
 if(song.id!==next.id|| (song===fallback)!==(next===fallback)){
  song=next;dirty=true
  if(!musicPanel.hidden||musicPanel.querySelector('iframe').src)showTrack()
 }
}
if(import.meta.env.VITE_NOW_PLAYING==='1'){
 refreshTrack();setInterval(refreshTrack,12000);document.addEventListener('visibilitychange',refreshTrack)
}

let screenOnly=false,strip=28,mixer=false
function mix(open){
 mixer=open;dirty=true
 requestAnimationFrame(()=>accessible(false))
}
function transport(){
 const y=h-strip/2,compact=w<555,pad=compact?22:Math.max(sx,40)
 const face='#111215',ink='#eeeee5',accent='#ffcf21'
 rect(0,h-strip,w,strip,face)
 rect(0,h-strip,w,1,'#686664')
 function key(id,label,x,W,fn,on=false){
  const high=hot(id)||on
  if(high)rect(x+1,h-strip+3,W-2,strip-6,accent)
  hit(id,x,h-strip,W,strip,fn,true)
  word(label,x+W/2,y,compact?17:16,high?face:ink,'center')
 }
 const a=compact?42:68,b=compact?44:54,z=screenOnly?0:61
 key('Terminal',compact?'Term':'Terminal',pad,a,()=>flipTerminal())
 const right=w-pad-b-z
 key('Audio settings','Mix',right,b,()=>mix(!mixer),mixer)
 if(z)key('Zoom',zoomed?'Room':'Zoom',right+b,z,()=>store.zoom())
 const mid=(pad+a+right)/2,W=Math.min(right-pad-a-6,305),start=mid-W/2
 const name=song.artist+' — '+song.name
 line(name.length>40?name.slice(0,39)+'…':name,mid+7,y,compact?17:16,hot('Music')?ice:accent,'Jersey','center',W-25)
 for(let j=0;j<3;j++){
  const bar=4+(j===1?8:2)
  rect(start+3+j*4,y-bar/2,2,bar,song===fallback?accent:'#85dd99')
 }
 hit('Music',start,h-strip,W,strip,play,true)
 if(!mixer)return
 const x=w-pad-151,row=compact?41:33,top=h-strip-row*3-3
 rect(x-1,top-1,153,row*3+4,ink)
 rect(x,top,151,row*3+3,face)
 for(const [i,[id,label,on,fn]] of [
  ['Mouse','Mouse',active('mouse'),()=>flip('mouse')],
  ['Keys','Keyboard',active('keys'),()=>flip('keys')],
  ['FX','Screen FX',!quiet,()=>{quiet=!quiet;store.motion(quiet)}]
 ].entries()){
  const by=top+i*row
  if(hot(id))rect(x,by,151,row,'#303034')
  word(label,x+10,by+row/2,19,ink)
  word(on?'ON':'OFF',x+139,by+row/2,18,on?accent:muted,'right')
  hits.unshift({id,x,y:by,a:151,b:row,fn,sticky:true})
 }
}

function expand(v){
 large=v;dirty=true
 if(v)store.zoom(true)
 document.documentElement.style.overflow=v?'hidden':''
 requestAnimationFrame(()=>accessible(false))
}
function showcase(t){
 hits=[]
 rect(0,0,w,h,'#0e0d22')
 const [name,,tags,desc,href,title]=works[project],image=pic[project],W=w-2*sx
 anchor('Close preview','Projects',sx,30,()=>expand(false),23,cyan,'left',true)
 anchor('Previous project','Prev',w-sx-113,30,()=>selectProject((project+4)%5),20,cyan,'center',true)
 word((project+1)+' of 5',w-sx-65,30,19,muted,'center')
 anchor('Next project','Next',w-sx-17,30,()=>selectProject((project+1)%5),20,cyan,'center',true)
 const gallery=w<576&&h>643
 const top=gallery?80:60,pad=gallery?7:sx,wide=w-2*pad,ph=Math.min(h-(m?265:241),wide*(gallery?.79:.78))
 function picture(i,x,y,width,height,cover){
  const shot=pic[i]
  rect(x,y,width,height,'#080818')
  if(i>=3){projectPlate(i,x,y,width,height,t);return}
  if(!shot?.naturalWidth)return
  const k=(cover?Math.max:Math.min)(width/shot.naturalWidth,height/shot.naturalHeight)
  c.save();c.beginPath();c.rect(x,y,width,height);c.clip();c.imageSmoothingEnabled=true
  c.drawImage(shot,x+(width-k*shot.naturalWidth)/2,y+(height-k*shot.naturalHeight)/2,k*shot.naturalWidth,k*shot.naturalHeight);c.restore()
 }
 picture(project,pad,top,wide,ph,false)
 if(project<3)hit('Full resolution',pad,top,wide,ph,()=>link(works[project][1]),true)
 const y=top+ph+25
 word(name,sx,y,34,milk)
 if(href)anchor('Project link',title,w-sx,y,()=>link(href),21,cyan,'right',true)
 const end=wrap(desc,sx,y+34,W,gallery?24:22,gallery?26:23)
 word(tags,sx,end+5,19,muted)
 if(gallery&&end+138<h-42){
  const row=h-139,tile=Math.floor((W-20)/works.length)
  if(row-end>72&&project<3)anchor('Original size','Full resolution',sx,end+48,()=>link(works[project][1]),22,cyan,'left',true)
  works.forEach(([label],i)=>{
   const x=sx+i*(tile+5),id='Preview '+label
   picture(i,x,row,tile,51,true)
   if(i===project||hot(id))rect(x,row+56,tile,3,i===project?pink:cyan)
   hit(id,x,row-4,tile,64,()=>selectProject(i),true)
  })
 }
 transport()
}

function selectProject(i){
 if(i===project)return
 project=i;switchAt=performance.now();dirty=true
}
const paper='#f6f3eb',coal='#151513',verm='#d32916',cobalt='#17367b'
const jp='PressJP,Mincho,"Noto Sans CJK JP","Hiragino Kaku Gothic ProN",sans-serif'
function loadPlate(path){
 const im=new Image();im.onload=()=>{dirty=true}; im.src=path;return im
}
const railFrames=[loadPlate('press/rail/01.webp')],railPerson=loadPlate('press/rail/commuter.webp')
const grain=loadPlate('paper-grain.webp')
let grainPattern=null
function loadRail(){
 for(let n=railFrames.length+1;n<=12;n++)railFrames.push(loadPlate('press/rail/'+String(n).padStart(2,'0')+'.webp'))
}
function line(s,x,y,size,color,face='Grotesk',align='left',max=w){
 c.save();c.fillStyle=color;c.textAlign=align;c.textBaseline='middle'
 c.font=size+'px '+face;c.fillText(s,x,y,max);const width=Math.min(max,textWidth(s));c.restore();return width
}
function type(s,x,y,width,height,color,weight=0,face='Headline'){
 c.save();c.translate(x,y)
 c.font='120px '+face;c.textAlign='left';c.textBaseline='alphabetic'
 const met=known(typeMetrics,face+'\u001f'+s,128,()=>c.measureText(s)),up=met.actualBoundingBoxAscent||84,down=met.actualBoundingBoxDescent
 c.scale(width/(met.actualBoundingBoxLeft+met.actualBoundingBoxRight||met.width),height/(up+down))
 c.fillStyle=c.strokeStyle=color;c.lineWidth=weight;c.lineJoin='round'
 if(weight)c.strokeText(s,met.actualBoundingBoxLeft,up)
 c.fillText(s,met.actualBoundingBoxLeft,up);c.restore()
}
function dots(x,y,a,b,alpha=.105){
 if(!grain.naturalWidth)return
 c.save();c.globalAlpha=alpha;c.fillStyle=grainPattern??=c.createPattern(grain,'repeat');c.fillRect(x,y,a,b);c.restore()
}
function ring(x,y,r,co){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=co;c.fill()
}
const railPersonClip=new Path2D('M300 111L311 97 329 90 348 94 353 111 348 140 343 147 357 160 374 165 390 187 405 228 412 266 395 298 363 288 352 341 378 379 375 392 303 392 305 360 295 345 298 308 291 285 294 248 290 206 301 161 310 153 312 143 300 139 303 130 295 125Z')
function commuter(x,y,H){
 if(!railPerson.naturalWidth)return
 c.save();c.translate(x,y);c.scale(H/293,H/293)
 c.translate(-341,-92);c.clip(railPersonClip)
 c.drawImage(railPerson,0,0);c.restore()
}
function trainBand(t,x,y,width,height,slope=0){
 c.save();c.translate(x,y);c.transform(1,slope,0,1,0,0)
 const id=quiet?0:Math.floor(t*8)%12
 const im=railFrames[id]?.naturalWidth?railFrames[id]:railFrames[0]
 rect(0,0,width,height,coal)
 if(im.naturalWidth)c.drawImage(im,0,55,680,222,0,0,width,height)
 c.restore()
}
function railCover(t,H){
 const portrait=w<540,duo=false
 const bg=duo?'#c2ed48':paper,red=duo?'#7645b2':verm,fg=duo?'#1f102d':coal
 const shift=quiet?0:Math.min(48,offset*.2)
 c.save();c.translate(0,81)
 c.beginPath();c.rect(0,0,w,H);c.clip();rect(0,0,w,H,bg)
 const radius=portrait?w*.32:Math.min(H*.413,w*.209)
 const cx=w*(portrait?.733:.784),cy=H*(portrait?.61:.45)+shift*.9
 ring(cx,cy,radius,red)
 const left=sx*.91,tw=w*(portrait?.78:.591),th=H*(portrait?.276:.376)
 const slope=portrait?-.102:-Math.min(.078,34/tw)
 c.save();c.translate(left,H*(portrait?.14:.167)+shift*.28);c.transform(1,slope,0,1,0,0)
 type('OUDEN',0,0,tw,th,fg,3)
 const dh=Math.min(28,H*.065)
 rect(1,th+9,tw*.639,dh+4,fg)
 type('FULLSTACK DEVELOPER',6,th+13,tw*.639-10,dh-5,bg,0)
 c.restore()
 const start=H*(portrait?.71:.706)+shift*.59
 const rise=H*(portrait?.158:.183)
 trainBand(t,0,start,w,H*.42,-rise/w)
 c.save();c.transform(1,-rise/w,0,1,0,start)
 rect(0,-8,w,6,red);rect(0,-2,w,2,fg)
 c.restore()
 const hy=cy-radius*.706-shift*.24,personH=H-hy+H*.11
 commuter(cx-.008*w,hy,personH)
 const column=portrait?23:Math.min(30,w*.041)
 const rx=w-sx*.78-column,ry=portrait?H*.042:H*.052
 rect(rx-4,ry-5,column+8,4*column+13,fg)
 for(let i=0;i<4;i++)line('デザイナ'[i],rx+column/2,ry+column*(i+.58),column*.91,bg,jp,'center')
 const chop=column+8
 rect(rx-4,ry+column*4+10,chop,chop,red)
 line('ー',rx+column/2,ry+column*4+chop*.5+9,column*.92,bg,jp,'center')
 if(portrait){
  line('ポートフォリオ',left,H*.597,20,fg,jp)
  line('OUDEN.DEV',left,H*.643,13,fg,'Typewriter')
 }else{
  line('ポートフォリオ',left,H*.058,15,red,jp)
  line('OUDEN.DEV',left+56,H*.058,13,fg,'Typewriter')
 }
 dots(0,0,w,H,.135)
 c.restore()
 trainSound(t,duo)
}
function toolLink(id,text,x,y,fn,align='left',size=17,col=coal,face='Grotesk',sticky=false){
 const length=line(text,x,y,size,hot(id)?verm:col,face,align)
 const a=align==='left'?x:align==='center'?x-length/2:x-length
 rect(a,y+size*.61,length,hot(id)?2:1,hot(id)?verm:col)
 hit(id,a-4,y-15,length+8,30,fn,sticky)
}
const lemon='#ffcf21', gloss='#fffbec'
const headMask=new Path2D('M430 420 Q446 406 444 357 Q455 296 505 291 Q567 288 576 415 L574 451 L534 489 L448 462 Z')
function fujiCover(t,H){

 const narrow=w<540,shift=quiet?0:Math.min(45,offset*.14)
 const ink='#14171a',im=photos.fuji,scale=w/901
 if(!narrow&&w/H>1.3){
  plateFrame(0,81,w,H,()=>{
   const split=Math.round(w*.49),pad=sx*.75
   rect(0,0,w,H,lemon)
   cropPrint(im,split,0,w-split,H,.52,.49,1,shift)
   rect(split-4,0,4,H,ink)
   line('ポートフォリオ',pad,23,16,ink,jp)
   line('VOL. 02',split-pad,23,15,ink,'Typewriter','right')
   rect(pad,40,split-2*pad,2,ink)
   logo(pad,H*.155,split-2*pad,H*.19,ink,gloss,ink)
   const size=Math.min(H*.105,split*.102)
   line('FULLSTACK',pad,H*.47,size,ink,'Headline')
   line('DEVELOPER',pad,H*.575,size,ink,'Headline')
   barcode(pad,H-56,86,32)
   featureLinks(split-pad-135,H-90,135,gloss,ink,false)
  })
  return
 }
 const iy=H*(narrow?.235:.272)-291*scale+shift
 const top=narrow?29:24
 plateFrame(0,81,w,H,()=>{
  rect(0,0,w,H,'#a4bfbe')
  if(im.naturalWidth)c.drawImage(im,0,iy,w,1200*scale)
  const g=c.createLinearGradient(0,0,w,0)
  g.addColorStop(0,'#051417a6');g.addColorStop(.49,'#10263400');g.addColorStop(.66,'#19262d00');g.addColorStop(1,'#0e171c99')
  rect(0,0,w,H,g)
  const tw=w*.894,th=H*(narrow?.185:.267)
  c.save()
  c.translate(.068*w,top+14+shift*.34)
  c.transform(1,-10/w,-.17,1,0,0)
  type('OUDEN',0,6,tw,th,ink,11,'Speed')
  type('OUDEN',0,0,tw,th,gloss,8,'Speed')
  type('OUDEN',0,0,tw,th,ink,5,'Speed')
  type('OUDEN',0,0,tw,th,lemon,0,'Speed')
  c.restore()
  if(im.naturalWidth){
   c.save();c.translate(0,iy);c.scale(scale,scale);c.clip(headMask)
   c.drawImage(im,0,0);c.restore()
  }
  rect(0,0,w,top,ink)
  line('ポートフォリオ',sx,top/2,13,lemon,jp,'left',w*.27)
  line('OUDEN.DEV',w/2,top/2,14,gloss,'Typewriter','center')
  line('VOL. 01',w-sx,top/2,14,lemon,'Typewriter','right')
  c.save()
  const ax=narrow?20:sx*.83,ay=narrow?H*.339:H*.46
  c.translate(ax,ay+shift*.55);c.transform(1,-.05,-.055,1,0,0)
  const fw=w*(narrow?.39:.362),fh=Math.min(43,fw*.18)
  for(const [j,l] of ['FULLSTACK','DEVELOPER'].entries()){
   const v=j*(fh+5)
   type(l,0,v,fw,fh,ink,8)
   type(l,0,v,fw,fh,j?gloss:lemon,1)
  }
  rect(0,2*fh+13,115,22,verm)
  line('デベロッパー',57,2*fh+24,15,gloss,jp,'center')
  c.restore()
  const block=narrow?96:Math.min(150,w*.201)
  const bx=w-block-(narrow?17:sx*.8),by=narrow?H*.572:H*.468
  for(const [j,label] of ['Projects','Notes'].entries()){
   const id='Feature '+label,yy=by+j*(narrow?50:60)
   const color=hot(id)?lemon:gloss
   const n='0'+(j?notes.length:works.length)
   const a=block*.35
   type(n,bx,yy,a,block*.293,ink,8)
   type(n,bx,yy,a,block*.293,lemon,1)
   type(label.toUpperCase(),bx+a+5,yy+block*.128,block-a-5,block*.163,ink,10)
   type(label.toUpperCase(),bx+a+5,yy+block*.128,block-a-5,block*.163,color,1)
   rect(bx,yy+block*.293+5,block,2,color)
   hit(id,bx-3,81+yy-5,block+10,narrow?47:57,()=>go(label))
  }
  barcode(ax,H-39,72,26)
  if(narrow||H>330){
   rect(ax,H-68,87,22,ink)
   line('スペシャル',ax+43,H-57,15,gloss,jp,'center')
  }
 })
}
const badge=new Path2D(
 'M44 3H131Q151 3 151 25V73Q151 104 117 104H22Q2 104 2 82V35Q2 3 44 3Z M52 31Q43 31 43 40V76H103Q110 76 110 67V31Z '+
 'M157 22H196V79H252V22H291V70Q291 104 262 104H179Q157 104 157 81Z '+
 'M297 22H404Q426 22 426 44V80Q426 104 403 104H297Z M336 47V79H383Q388 79 388 71V47Z '+
 'M456 22H553L544 45H470V53H541L534 71H470V81H555L546 104H453Q432 104 432 85V42Q432 22 456 22Z '+
 'M562 22H604L654 66V22H690V104H652L599 57V104H562Z')
const flash='#ffcf21',rubine='#ee341b',ice='#f8f6ec',nightInk='#0b0c0f',raceBlue='#1944ba'
let issue=0,turnStart=-1,previousIssue=0
const editions=['Flash','Club','Midnight','Fuji','Rail']
function logo(x,y,W,H,fill,edge=ice,shade=nightInk){
 c.save();c.translate(x+W*.046,y);c.scale(W/725,H/112);c.transform(1,0,-.31,1,0,0)
 c.lineJoin='round'
 for(const [dy,l,col] of [[4,15,shade],[0,9,edge],[0,4,shade]]){
  c.save();c.translate(0,dy);c.strokeStyle=col;c.lineWidth=l;c.stroke(badge);c.restore()
 }
 c.fillStyle=fill;c.fill(badge,'evenodd')
 c.restore()
}
function burst(str,x,y,W,H,fill,outline=nightInk,angle=-.05){
 c.save();c.translate(x,y);c.transform(1,angle,-.09,1,0,0)
 type(str,1,2,W,H,outline,9)
 type(str,0,0,W,H,fill,1)
 c.restore()
}
function travel(y,H){
 return quiet?0:Math.min(1,Math.max(-1,(offset+h*.5-y-H*.5)/((h+H)*.5)))
}
function cropPrint(im,x,y,W,H,fx=.5,fy=.5,zoom=1,lift=0){
 if(!im?.naturalWidth)return
 const sc=Math.max(W/im.width,H/im.height)*zoom
 const sw=W/sc,sh=H/sc
 const sy=Math.max(0,Math.min(im.height-sh,(im.height-sh)*fy-lift/sc))
 c.drawImage(im,(im.width-sw)*fx,sy,sw,sh,x,y,W,H)
}
function featureLinks(x,y,W,ink,outline,compact){
 const A=compact?33:37
 for(const [j,label] of ['Projects','Notes'].entries()){
  const id='Feature '+label,yy=y+j*A,n=j?notes.length:works.length
  const over=hot(id),col=over?flash:ink
  rect(x,yy,W,A-3,over?nightInk:outline)
  line('0'+n,x+6,yy+(A-3)*.51,compact?17:20,col,'Typewriter')
  line(label.toUpperCase(),x+(compact?34:39),yy+(A-3)*.51,compact?18:22,col,'Headline','left',W-(compact?38:45))
  hit(id,x,81+yy,W,A,()=>go(label))
 }
}
function slantTag(x,y,W,H,label,fill,color,face='Headline'){
 if(face===jp){rect(x,y-5,W,H,fill);line(label,x+W/2,y-5+H/2,18,color,jp,'center');return}
 c.save();c.translate(x,y);c.rotate(-.08)
 rect(0,0,W,H,fill)
 type(label,W*.052,H*.18,W*.896,H*.64,color,0,face)
 c.restore()
}
function seal(x,y){
 rect(x,y,50,50,'#ab2315');rect(x+3,y+3,44,44,ice);rect(x+4,y+4,42,42,'#ab2315')
 ;[...'オウデン'].forEach((ch,i)=>line(ch,x+(i<2?35:15),y+(i%2?34:14),19,ice,jp,'center'))
}
function facePlate(n,H,drift){
 const slim=w<540,im=photos.driver
 const k=Math.max(w/1080,H/1170),dy=H*(slim?.44:.551)-452*k+drift
 const dx=(w-1080*k)*.4
 if(im.naturalWidth)c.drawImage(im,dx,dy,k*1080,k*1350)
 const g=c.createLinearGradient(w*.47,0,w*.95,0)
 g.addColorStop(0,'#0000');g.addColorStop(1,'#060404bd');rect(0,0,w,H,g)
 const head=H*(slim?.21:.313)
 logo(w*.026,8,w*.948,head,rubine)
 if(im.naturalWidth){
  c.save();c.translate(dx,dy);c.scale(k,k)
  c.clip(new Path2D('M251 454 Q241 392 296 376 Q363 349 421 396 L466 447 L523 477 L438 520 L317 551Z'))
  c.drawImage(im,0,0);c.restore()
 }
 const bx=slim?w*.548:w*.607,bw=w-bx-sx*.74
 const yy=slim?Math.min(H*.537,H-171):H*.424
 slantTag(bx,yy,bw,slim?33:36,'FULLSTACK',flash,nightInk)
 burst('DEVELOPER',bx+3,yy+39,bw-5,slim?32:38,ice,nightInk,-.077)
 const lx=slim?19:sx*.81
 if(n){
  featureLinks(slim?bx:w-sx*.72-136,H-87,slim?bw:136,ice,'#111215eb',slim)
 }
 barcode(lx,H-44,67,30)
 rect(lx,H-66,67,22,nightInk)
 line('NO. 02',lx+34,H-55,14,flash,'Typewriter','center')
 if(slim) {
  seal(19,head+16)
 }else{
  seal(lx+76,H-65)
 }
}
function club(n,H,drift){
 const slim=w<540,x=slim?0:Math.round(w*.28),top=slim?H*.24:0
 const ph=H-top
 rect(0,0,w,H,ice)
 const side=w-x,scale=side/736,sy=Math.min(0,H*.246-233*scale+drift*.82)
 if(slim)cropPrint(photos.silver,x,top,side,ph,.5,.71,1.10,drift*.75)
 else if(photos.silver.naturalWidth)c.drawImage(photos.silver,x,sy,side,side)
 rect(0,0,w,7,raceBlue)
 if(!slim)rect(0,0,8,H,raceBlue)
 logo(16,14,w-30,H*(slim?.18:.277),ice,raceBlue)
 if(!slim&&photos.silver.naturalWidth){
  c.save();c.translate(x,sy);c.scale(scale,scale)
  c.clip(new Path2D('M196 361L201 320Q205 300 225 292L232 260Q247 226 269 235Q293 241 282 291Q307 307 298 365Z'))
  c.drawImage(photos.silver,0,0);c.restore()
 }
 const lx=slim?12:sx*.61,ty=slim?H*.278:H*.366
 const width=slim?w*.39:w*.222
 if(slim)rect(0,ty-6,width+23,66,ice)
 type('FULLSTACK',lx,ty,width,slim?24:29,raceBlue,2)
 type('DEVELOPER',lx,ty+(slim?29:34),width,slim?24:29,nightInk,2)
 if(n)featureLinks(lx,slim?H-84:ty+78,Math.min(width,152),ice,raceBlue,slim)
 if(!slim)barcode(lx,H-34,75,25)
 else barcode(w-85,H-38,64,24)
}
function afterDark(n,H,drift){
 const slim=w<540
 const ny=(w*364/736-H*.295)/(w*921/736-H)
 cropPrint(photos.night,0,0,w,H,.5,slim?.522:ny,slim?1.13:1,drift)
 const W=w*(slim?.61:.52)
 const y=slim?H*.203:H*.435
 const grad=c.createLinearGradient(0,0,W,0)
 grad.addColorStop(0,'#09120899');grad.addColorStop(1,'#09120800');rect(0,0,W,H,grad)
 logo(w*.033,12,w*(slim?.93:.633),H*(slim?.15:.283),'#d7f65d','#111611',ice)
 burst('FULLSTACK',sx,y,W*.85,36,ice,nightInk,-.046)
 burst('DEVELOPER',sx,y+40,W*.85,36,'#d7f65d',nightInk,-.046)
 if(n)featureLinks(sx,H-83,134,nightInk,'#e6f4a8',slim)
}
function art(n,H,t,live){
 if(n===4){railCover(t,H);return}
 if(n===3){const count=hits.length;fujiCover(t,H);if(!live)hits.length=count;return}
 const drift=quiet?0:Math.min(40,offset*.19)
 plateFrame(0,81,w,H,()=>{
  rect(0,0,w,H,nightInk)
  ;[facePlate,club,afterDark][n](live,H,drift)
 })
}
function cover(t,H){
 const p=quiet||turnStart<0?1:Math.min(1,(performance.now()-turnStart)/415)
 if(p<1){
  const u=p*p*(3-2*p),x=w*(1-u)
  art(previousIssue,H,t,false)
  c.save();c.beginPath();c.rect(x,81,w-x,H);c.clip();art(issue,H,t,true);c.restore()
  const sh=c.createLinearGradient(x-38,0,x,0)
  sh.addColorStop(0,'#0000');sh.addColorStop(1,'#0009')
  rect(x-38,81,38,H,sh);rect(x,81,3,H,ice)
 }else art(issue,H,t,true)
}
function turn(n){
 if(n===3||n===4)loadRail()
 coverElapsed=0
 previousIssue=issue;issue=n;midnight=n===4||n===2;turnStart=performance.now()
 dirty=true
 requestAnimationFrame(()=>accessible(false))
}
let holdCovers=false,coverElapsed=0,coverClock=0
const coverDuration=7400
function advanceCover(){
 const now=performance.now(),dt=now-coverClock
 coverClock=now
 if(quiet||holdCovers||document.hidden||document.body.dataset.scene!=='site'||book||consoleOn||large||mixer||offset>24||editing||focus||over?.startsWith('Feature '))return
 coverElapsed+=Math.min(220,dt)
 if(coverElapsed>=coverDuration)turn((issue+1)%editions.length)
}
function editionBar(y){
 const small=w<540,A=small?29:35
 rect(0,y,w,45,nightInk)
 const x=sx+(small?0:82)
 if(!small)line('COVERS',sx,y+22,19,ice,'Headline')
 editions.forEach((v,i)=>{
  const left=x+i*A,id='Cover '+v,sel=i===issue
  if(sel||hot(id))rect(left,y+8,A-3,28,sel?flash:paper)
  line(String(i+1),left+A/2-2,y+22,19,sel||hot(id)?nightInk:ice,'Typewriter','center')
  hit(id,left,y+3,A,39,()=>turn(i))
 })
 const px=x+A*5+19
 if(!quiet){
  const id=holdCovers?'Resume rotation':'Pause rotation',col=hot(id)?flash:ice
  if(holdCovers)line('Auto',px,y+22,15,col,'Headline','center')
  else {rect(px-5,y+16,3,12,col);rect(px+2,y+16,3,12,col)}
  hit(id,px-17,y+2,35,41,()=>{holdCovers=!holdCovers;dirty=true;requestAnimationFrame(()=>accessible(false))})
  rect(0,y,w,2,'#303034')
  rect(0,y,w*coverElapsed/coverDuration,2,flash)
 }
 if(w>665)line(editions[issue],px+24,y+22,16,flash,'Strong')
}

function folioHead(name,japanese,y,black=false){
 marks[name]=y-96
 const light=black?ice:nightInk,sm=w<540
 const height=sm?40:name==='Notes'?34:49
 const title=name.toUpperCase(),idx=pages.indexOf(name)+1
 const width=Math.min((w-sx*2)*.556,title.length*height*.8)
 const red=black?flash:issue===1?raceBlue:verm
 rect(sx,y,w-2*sx,2,light)
 c.save();c.translate(sx+7,y+11);c.transform(1,0,-.15,1,0,0)
 type(title,0,0,width,height,light,2,'Headline')
 c.restore()
 const ly=y+height*.56+10
 const tagW=Math.min(w*.35,japanese.length*(sm?18:22)+10)
 c.save();c.translate(w-sx-tagW+2,ly);c.transform(1,0,0,1,0,0)
 rect(-9,-10,3,20,black?flash:verm)
 line(japanese,tagW/2,0,sm?18:21,light,jp,'center',tagW)
 c.restore()
 const ix=sx+width+18
 if(ix+48<w-sx-japanese.length*(sm?13:18)){
  line('0'+idx,ix,y+20,sm?14:16,red,'Typewriter')
 }
 return y+height+28
}
function photograph(x,y,W,H,t){
 const motion=travel(y,H)
 plateFrame(x,y,W,H,()=>{
  cropPrint(photos.night,0,0,W,H,.5,.5,1.14,motion*H*.075)
  c.save();c.translate(10,11);c.transform(1,0,-.09,1,0,0)
  type('AFTER',0,0,W*.49,H*.163,flash,2)
  type('HOURS',0,H*.181,W*.49,H*.163,ice,2)
  c.restore()
  rect(0,H-26,W*.55,26,nightInk)
  line('ソロワーク',11,H-13,15,ice,jp)
  if(performance.now()<petUntil)line('=^･ω･^=',W*.66,H-26,18,ice,'Typewriter','center')
 })
}
const goEditFilmSources=[
 'assets/train-04-VG70qq2e.webp',
 'assets/train-05-B9x_NC72.webp',
 'assets/train-06-DmJKUOlD.webp',
 'assets/train-07-D7l6Akku.webp',
 'assets/train-08-B-hyLqro.webp',
 'assets/train-09-CCz303sh.webp',
 'assets/train-10-DvYNk9KE.webp'
]
let goEditFilm
function projectPlate(i,x,y,W,H,t){
 plateFrame(x,y,W,H,()=>{
  c.save();c.scale(W/480,H/244)
  if(i===3){
   rect(0,0,480,244,nightInk)
   cropPrint(photos.silver,0,0,480,182,.5,.49,1.08,travel(y,H)*16)
   const f=c.createLinearGradient(0,0,280,0)
   f.addColorStop(0,'#000d');f.addColorStop(1,'#0000')
   rect(0,0,310,182,f)
   slantTag(12,21,96,26,'ビデオ',flash,nightInk,jp)
   burst('GoEdit',12,61,237,80,ice,nightInk,-.07)
   line('ANDROID    4K     720P',15,160,14,flash,'Typewriter')
   goEditFilm??=goEditFilmSources.map(loadPlate)
   for(let j=0;j<goEditFilm.length;j++){
    cropPrint(goEditFilm[j],j*69,190,67,46,.5,.5)
    for(let k=0;k<6;k++)rect(j*69+k*11+2,184,6,3,ice)
   }
   const head=quiet?294:37+373*(.5+.5*Math.sin(t*.92))
   rect(head,182,2,58,flash);rect(head-4,181,10,6,flash)
  }else{
   rect(0,0,480,244,nightInk)
   cropPrint(photos.optic,109,0,371,244,.5,.68,1.52,travel(y,H)*18)
   for(let j=2;j<244;j+=4)rect(109,j,371,1,'#06100d61')
   rect(0,0,109,244,'#bafa82')
   type('CRT',9,11,90,52,nightInk,2)
   line('モニター',55,84,19,nightInk,jp,'center')
   barcode(11,184,86,40)
   logo(29,109,412,67,rubine,ice)
   rect(337,15,143,24,nightInk)
   line('WEBGL  VOL. 02',409,28,14,ice,'Typewriter','center')
   line('ouden.dev',126,214,24,nightInk,'Strong')
  }
  c.restore()
 })
}
function jacket(i,x,y,W,H,on){

 if(on)rect(x+4,y+2,W,H,nightInk)
 const im=[photos.skyline,photos.optic,photos.silver][i]
 const tint=[rubine,'#c7fc72','#3d5aca'][i]
 plateFrame(x,y-(on&&!quiet?5:0),W,H,()=>{
  cropPrint(im,0,0,W,H,i===2?.32:.5,i===1?.7:.5,i===1?1.33:1.13,travel(y,H)*H*.06)
  const k=W/150
  c.save();c.scale(k,k)
  logo(5,7,140,26,i===2?ice:tint,i===2?raceBlue:ice)
  const bottom=H/k
  if(i===2){
   slantTag(70,49,78,19,'RETRY',ice,raceBlue)
   slantTag(70,70,78,19,'LOGIC',raceBlue,ice)
  }else if(!i){
   burst('CREDITS',8,40,107,30,ice)
  }else{
   rect(0,0,150,38,'#0e382c')
   logo(6,5,138,26,tint,'#0e382c',ice)
   burst('PHYSICS',9,bottom-62,124,27,ice)
  }
  rect(0,bottom-25,151,25,nightInk)
  line('0'+(i+1),8,bottom-12,16,ice,'Typewriter')
  line(['クレジット','サイエンス','リトライ'][i],140,bottom-12,14,i===2?ice:tint,jp,'right')
  c.restore()
 })
}
function backCover(y,nh){
 plateFrame(0,y,w,nh,()=>{
  cropPrint(photos.skyline,0,0,w,nh,.55,.49,quiet?1:1.16,travel(y,nh)*nh*.195)
  const f=c.createLinearGradient(w*.52,0,w,0)
  f.addColorStop(0,'#0000');f.addColorStop(1,'#0f0b0ac0');rect(0,0,w,nh,f)
  const wide=w<540?w*.74:Math.min(w*.475,nh*3.2)
  logo(w-sx-wide,nh-wide*.157-22,wide,wide*.157,rubine)
  rect(0,0,w,5,nightInk)
 })
}

function prose(str,x,y,width,size=17,lh=22,color=coal,face='Grotesk'){
 c.font=size+'px '+face
 for(const row of textRows(str,width)){line(row,x,y,size,color,face);y+=lh}
 return y
}


const photos=Object.fromEntries(['driver','night','silver','skyline','fuji','optic','bridge','lamp','field','coupe'].map(n=>[n,loadPlate('press/'+n+'.png')]))
const stock='#f4e9cd'
function barcode(x,y,W,H){
 rect(x,y,W,H,stock)
 let i=2
 while(i<W-3){
  const n=(i*17%7<3?1:2)
  rect(x+i,y+2,n,H-4,coal);i+=n+(i%4?1:2)
 }
}
function pageStamp(x,y,n,bg,ink){
 rect(x,y,36,23,bg)
 line(n,x+18,y+11,16,ink,'Typewriter','center')
}
function plateFrame(x,y,W,H,fn){
 c.save();c.translate(x,y)
 c.beginPath();c.rect(0,0,W,H);c.clip()
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 fn()
 dots(0,0,W,H,.085)
 c.restore()
}
function spread(y,W,small,t){
 const textW=small?W:Math.round(W*.484)
 const height=small?302:Math.min(405,Math.round(W*.49))
 const pw=small?W:W-textW-21
 const photoY=y
 if(visible(y,height))photograph(w-sx-pw,y,pw,height,t)
 if(small)y+=height+23
 const intro='I’m from the Netherlands. I work on Flip Flow at Taskforce. I also build a physics exam trainer and a Linux time tracker.'
 const sz=small?19:Math.max(16,Math.min(19,Math.round(textW/16.5)))
 y=prose(intro,sx,y+sz*.46,textW,sz,sz+4,coal,'Strong')+11
 rect(sx,y,textW,1,'#968c74')
 toolLink('Flip Flow','FLIP FLOW',sx,y+21,()=>link('https://flipflow.fund/'),'left',25,verm,'Headline')
 toolLink('Taskforce','Taskforce',sx+111,y+23,()=>link('https://taskforce.now/'),'left',16)
 y=prose('If you lose the connection and hit Submit again, the server returns the first result without saving a duplicate.',sx,y+53,textW,16,20)
 toolLink('Work note','Read my notes on retries',sx,y+6,()=>openBook('idempotency'),'left',16)
 return Math.max(y+28,photoY+height)
}
function upcoming(y,W,small){
 const cols=small?1:2,unit=(W-20*(cols-1))/cols,rh=small?153:167
 rect(sx,y,W,2,nightInk)
 line('ON THE DESK',sx,y+31,30,nightInk,'Headline')
 line('プレビュー',w-sx,y+31,18,verm,jp,'right')
 y+=60
 planned.forEach(([title,status,id,caption],i)=>{
  const x=sx+(i%cols)*(unit+20),top=y+Math.floor(i/cols)*rh
  const cw=Math.min(105,unit*.34),ch=cw*1.25
  if(visible(top,ch))plateFrame(x,top,cw,ch,()=>{
   cropPrint(photos[id],0,0,cw,ch,[.54,.5,.5,.29][i],.5,1.15,travel(top,ch)*ch*.07)
   logo(4,6,cw-8,20,[flash,ice,rubine,raceBlue][i])
   const ink=[nightInk,raceBlue,verm,nightInk][i]
   rect(0,ch-24,cw,24,ice)
   rect(0,ch-24,24,24,ink)
   line('0'+(i+4),12,ch-12,12,ice,'Typewriter','center')
   line(caption,30,ch-12,17,nightInk,'Headline','left',cw-34)
  })
  const a=x+cw+12
  line(status.toUpperCase(),a,top+9,14,verm,'Typewriter')
  prose(title,a,top+39,unit-cw-12,small?17:16,20,coal,'Strong')
 })
 return y+Math.ceil(planned.length/cols)*rh
}

function newsstand(y,W,small){
 const row=small||W<490
 const gap=16,col=row?W:Math.floor((W-2*gap)/3)
 const ah=row?146:Math.round(Math.min(172,col*.97)),aw=Math.round(ah*180/224)
 let top=y
 let bottom=y
 for(const [i,[slug,title,time]] of notes.entries()){
  if(!row&&i>0&&i%3===0)top=bottom+24
  const x=row?sx:sx+i%3*(col+gap)
  const by=row?bottom:top,on=hot(slug)
  const left=row?x:x+Math.floor((col-aw)*.5)
  if(visible(by,ah+6))jacket(i,left,by,aw,ah,on)
  const tx=row?x+aw+14:x,ty=row?by+13:by+ah+19
  const width=col-(tx-x)
  const size=row?18:col<190?15:16
  line(time+' read',tx,row?by+ah-10:by+ah+96,14,verm,'Typewriter')

  if(!row)rect(tx,by+ah+82,width,1,'#968c74')
  const end=prose(title,tx,ty,width,size,size+3,on?verm:coal,'Strong')
  const low=Math.max(by+ah+(row?0:110),end+4)
  hit(slug,x,by-6,col,low-by+12,()=>openBook(slug))
  if(row){
   if(i<notes.length-1)rect(sx,low+12,W,1,'#968c74')
   bottom=low+25
  }else bottom=Math.max(bottom,low)
 }
 return bottom+14
}

const profile='https://open.spotify.com/user/31xlxiqoaw33u2icxtk3pr664lva'
let sleeve=null,artSrc=''
function listening(y,W,small){
 const side=small?96:146,tx=sx+side+18,tw=W-side-18
 rect(sx,y,W,2,nightInk)
 y+=22
 line('SPOTIFY',sx,y+17,38,nightInk,'Headline')
 line('ミュージック',sx+W,y+18,18,verm,jp,'right')
 y+=52
 if(visible(y,side)){
  const src=song.image||fallback.image
  if(artSrc!==src){
   artSrc=src;sleeve=new Image();sleeve.crossOrigin='anonymous'
   sleeve.onload=()=>dirty=true;sleeve.src=src
  }
  rect(sx,y,side,side,nightInk)
  if(sleeve.naturalWidth)c.drawImage(sleeve,sx,y,side,side)
  else for(let j=0;j<20;j++)rect(sx+side*.12+j*side*.039,y+side*.65-j%7*4,2,10+j%7*4,flash)
 }
 line(song===fallback?'ON REPEAT':'NOW PLAYING',tx,y+10,14,verm,'Typewriter')
 line(song.name,tx,y+side*.48,small?21:30,nightInk,'Strong','left',tw)
 line(song.artist,tx,y+side*.78,small?17:20,coal,'Grotesk','left',tw)
 y+=side+24
 toolLink('Listen here','Listen here',sx,y,listenHere,'left',17,coal,'Strong')
 toolLink('Spotify profile','My Spotify profile',w-sx,y,()=>link(profile),'right',17,verm,'Strong')
 return y+42
}
const roll=[
 ['car-01',16/9,'Autumn street'],['car-02',1,'Dodge in black and white'],
 ['car-03',16/9,'Night street'],['car-04',1,'Winged statue']
].map(([id,aspect,title])=>({image:loadPlate('press/'+id+'.jpg'),aspect,title}))
const frameCount=roll.length,clampFrame=x=>Math.max(0,Math.min(frameCount-1,x))
const frameNumber=i=>String(i+1).padStart(2,'0')
let selectedFrame=0,frameFrom=0,frameStart=0,frameDrag=null,filmBox=null
let wheelTime=-Infinity,wheelPixels=0,wheelDirection=0,wheelSwitched=false
function galleryBlend(){
 if(frameFrom===selectedFrame)return 1
 const t=quiet?1:Math.min(1,(performance.now()-frameStart)/220)
 if(t===1){frameFrom=selectedFrame;dirty=true}
 return t*t*(3-2*t)
}
export function galleryMoving(){return galleryBlend()<1}
function selectFrame(i){
 i=clampFrame(i)
 if(i===selectedFrame)return
 const blend=galleryBlend()
 if(blend>=.5)frameFrom=selectedFrame
 selectedFrame=i
 if(quiet)frameFrom=i
 frameStart=performance.now()
 document.querySelector('#speech').textContent='Photograph '+(i+1)+' of '+frameCount+': '+roll[i].title
 dirty=true
}
function inFilm(x,y){
 if(!filmBox||book||large||consoleOn)return false
 const py=y/stretch
 return x>=filmBox.x&&x<=filmBox.x+filmBox.width&&py>=81&&py<h/stretch-strip&&py>=filmBox.top-offset&&py<=filmBox.top-offset+filmBox.height
}
export function galleryWheel(x,y,e){
 if(e.ctrlKey||!inFilm(x,y)||!e.shiftKey&&Math.abs(e.deltaX)<=Math.abs(e.deltaY))return false
 const units=e.deltaMode===1?16:e.deltaMode===2?innerWidth:1
 const dx=(e.shiftKey?(e.deltaX||e.deltaY):e.deltaX)*units,dir=Math.sign(dx),now=performance.now()
 if(!dir)return false
 if(now-wheelTime>150||dir!==wheelDirection){wheelPixels=0;wheelSwitched=false;wheelDirection=dir}
 wheelTime=now
 if(wheelSwitched)return true
 if(clampFrame(selectedFrame+dir)===selectedFrame)return false
 wheelPixels+=Math.abs(dx)
 if(wheelPixels>=28){wheelSwitched=true;selectFrame(selectedFrame+dir)}
 return true
}
function startFilmDrag(x,y,e){
 if(!e||!e.isPrimary||e.button!==0||!inFilm(x,y))return
 wheelTime=-Infinity
 frameDrag={id:e.pointerId,x:e.clientX,y:e.clientY,horizontal:false}
}
addEventListener('pointermove',e=>{
 const d=frameDrag
 if(!d||d.id!==e.pointerId||d.horizontal)return
 const dx=Math.abs(e.clientX-d.x),dy=Math.abs(e.clientY-d.y)
 if(Math.max(dx,dy)<7)return
 if(dx<=dy){frameDrag=null;return}
 d.horizontal=true
},{passive:true})
function releaseFilm(e){
 const d=frameDrag
 if(!d||d.id!==e.pointerId)return
 frameDrag=null
 const dx=d.x-e.clientX,dy=d.y-e.clientY
 if(e.type==='pointerup'&&d.horizontal&&Math.abs(dx)>=36&&Math.abs(dx)>Math.abs(dy))selectFrame(selectedFrame+Math.sign(dx))
}
addEventListener('pointerup',releaseFilm,{passive:true})
addEventListener('pointercancel',releaseFilm,{passive:true})
function drawFilmPhoto(i,top,W,fh,alpha){
 const {image,aspect}=roll[i],width=fh*(image.naturalWidth/image.naturalHeight||aspect),x=sx+(W-width)/2
 c.globalAlpha=alpha
 if(!image.naturalWidth)return
 c.fillStyle=paper
 c.fillRect(sx,top,x-sx,fh);c.fillRect(x+width,top,sx+W-x-width,fh)
 c.drawImage(image,x,top,width,fh)
}
function offDuty(y,W,small){
 marks['Off Duty']=y-96
 rect(sx,y,W,2,nightInk)
 line('OFF DUTY',sx,y+36,39,nightInk,'Headline')
 line('スナップ',w-sx,y+36,19,verm,jp,'right')
 y=prose('I love cars and photography. I’m saving up for a used Japanese car. When I’m home, I play guitar and write code for fun. Lately I’ve been exploring machine learning.',sx,y+83,W,small?18:20,small?23:26,coal,'Strong')+14
 const fh=Math.round(Math.min(W*.89*9/16,Math.max(212,Math.min(340,layoutHeight*.53))))
 const top=y+49
 filmBox={x:sx,top,width:W,height:fh}
 const blend=galleryBlend(),buttonW=Math.min(48,Math.floor(W/frameCount)),group=(W-frameCount*buttonW)/2
 for(let i=0;i<frameCount;i++){
  const id='Photograph '+(i+1)+': '+roll[i].title,x=sx+group+i*buttonW,on=i===selectedFrame
  rect(x+1,y+2,buttonW-2,34,on?nightInk:hot(id)?lemon:paper)
  line(frameNumber(i),x+buttonW/2,y+20,17,on?paper:coal,'Typewriter','center')
  if(!on)rect(x+3,y+34,buttonW-6,1,verm)
  hit(id,x,y,buttonW,40,()=>selectFrame(i))
 }
 if(visible(top-4,fh+38)){
  c.save();c.beginPath();c.rect(sx,top,W,fh);c.clip()
  if(blend<1)drawFilmPhoto(frameFrom,top,W,fh,1)
  if(blend>0)drawFilmPhoto(selectedFrame,top,W,fh,blend)
  c.restore()
  line(frameNumber(selectedFrame)+' / '+frameNumber(frameCount-1),sx,top+fh+18,13,verm,'Typewriter')
  line(roll[selectedFrame].title,sx+W,top+fh+18,small?14:16,coal,'Strong','right',W-78)
 }
 if(blend<1)dirty=true
 return top+fh+47
}

function page(t){
 if(book)return read(t)
 const small=w<540, W=w-2*sx, H=m?Math.min(layoutHeight,620)-126-strip:layoutHeight-126-strip
 if(offset<81+H){
  surface.dataset.night=midnight?'1':'0'
  cover(t,H)
 }
 let y=81+H
 editionBar(y)
 toolLink('In brief','In brief',w-sx-(small?64:77),y+21,visitBrief,'right',small?17:19,paper)
 toolLink('Resume','CV',w-sx,y+21,()=>link('cv.pdf'),'right',small?17:19,paper)
 y=folioHead('About','プロフィール',y+62)
 y=spread(y,W,small,t)
 y=folioHead('Projects','ワークス',y+36)
 y=folio(y,W,t)
 const darkStart=y+9
 const n=kit(darkStart+100,W,t,true)
 rect(0,darkStart,w,n-darkStart+14,coal)
 folioHead('Stack','ツール',darkStart+16,true)
 y=kit(darkStart+100,W,t,false)+42
 y=folioHead('Notes','ノート',y)
 y=newsstand(y,W,small)
 y=upcoming(y+19,W,small)
 y=listening(y+30,W,small)
 y=offDuty(y,W,small)
 y=folioHead('Contact','コンタクト',y+22)
 line('Remote work · English and Russian',sx,y+6,small?16:18,coal)
 y+=31
 for(const [name,value,url] of [['Email','skipyy1@proton.me','mailto:skipyy1@proton.me'],['GitHub','oud8n','https://github.com/oud8n'],['Telegram','@oud8n','https://t.me/oud8n'],['Discord','socoolbaby','https://discord.gg/VKqSreqpHw']]){
  line(name.toUpperCase(),sx,y+10,20,coal,'Headline')
  toolLink(name,value,w-sx,y+10,()=>link(url),'right',17,verm,'Strong');y+=36
 }
 const nh=Math.round(Math.min(w*(small?.66:.47),layoutHeight*(small?.52:.75)))
 if(visible(y,nh))backCover(y,nh)
 return y+nh
}
function folio(y,W,t){
 const compact=w<540,row=compact?43:38,left=compact?0:Math.round(W*.307)
 const px=sx+left,pw=W-left,ph=compact?Math.ceil(pw*.57):Math.max(190,Math.ceil(pw*.50)),py=compact?y+51:y
 const [name,,tags,desc,href,title]=works[project],image=pic[project]
 works.forEach(([label],i)=>{
  const tile=compact?W/5:left-9
  const x=sx+(compact?tile*i:0),yy=y+(compact?0:i*row),id='Select '+label
  const active=i===project,over=hot(id)
  rect(x,yy,tile-2,row-2,active?coal:over?lemon:paper)
  line('0'+(i+1),compact?x+tile/2:x+8,yy+row/2,compact?23:14,active?lemon:verm,compact?'Headline':'Typewriter',compact?'center':'left')
  if(!compact)line(label,x+34,yy+row/2,18,active?paper:coal,'Strong','left',tile-41)
  rect(x,yy+row-2,tile-2,1,coal);hit(id,x,yy,tile-2,row-2,()=>selectProject(i))
 })
 if(visible(py,ph)){
  rect(px,py,pw,ph,coal)
  if(project<3&&image?.naturalWidth){
   const f=Math.min(pw/image.naturalWidth,ph/image.naturalHeight)
   c.drawImage(image,px+(pw-image.naturalWidth*f)/2,py+(ph-image.naturalHeight*f)/2,image.naturalWidth*f,image.naturalHeight*f)
  }else if(project>=3)projectPlate(project,px,py,pw,ph,t)
  const u=(performance.now()-switchAt)/280
  if(!quiet&&switchAt&&u>=0&&u<1)for(let i=0;i<8;i++){
   const k=Math.max(0,1-u*(1.15+.3*Math.sin(i*7))+i*.018)
   rect(px,py+ph*i/8,pw*k,ph/8,i%3===0?verm:coal)
  }
  rect(px+pw-34,py+ph-33,34,33,hot('Enlarge project')?verm:paper)
  line('+',px+pw-17,py+ph-17,22,coal,'Strong','center')
 }
 hit('Enlarge project',px,py,pw,ph,()=>expand(true))
 const base=py+ph+29
 line(name,sx,base,compact?26:31,coal,'Strong')
 if(href)toolLink('Open project',title,w-sx,base,()=>href.startsWith('/notes/')?openBook(href.split('/')[2]):link(href),'right',16,verm)
 const end=prose(desc,sx,base+37,W,17,21)
 line(tags,sx,end+9,14,coal,'Typewriter','left',W)
 return end+34
}
function kit(y,W,t,measureOnly){
 const labels=['All','Languages','Frontend','Backend','Apps','Tools']
 const groups=['All',...Object.keys(tools)]
 let x=sx
 const size=w<630?15:17
 for(let j=0;j<groups.length;j++){
  const k=groups[j],title=labels[j],id='Group '+k
  c.font=size+'px Strong';const len=Math.ceil(textWidth(title))+19
  if(x+len>sx+W){x=sx;y+=36}
  if(!measureOnly){
   if(selection===k)rect(x+5,y+29,len-10,2,lemon)
   line(title,x+len/2,y+16,size,selection===k||hot(id)?lemon:paper,'Strong','center')
   hit(id,x,y,len,32,()=>{selection=k;remeasure()})
  }
  x+=len+4
 }
 y+=53
 const col=w>=710?4:w>=511?3:2,cw=W/col
 for(const [k,list] of Object.entries(tools)){
  if(selection!=='All'&&k!==selection)continue
  if(!measureOnly){
   rect(sx,y-6,W,1,'#645f54')
   line(k.toUpperCase(),sx,y+12,22,paper,'Headline')
  }
  y+=35
  if(!measureOnly)for(const [i,[id,title]] of list.entries()){
   const x=sx+i%col*cw,yy=y+Math.floor(i/col)*39
   if(visible(yy,39)){
    if(icons.has(id))c.drawImage(icons.get(id),x,yy+4,23,23)
    line(title,x+31,yy+16,16,paper,'Grotesk','left',cw-36)
   }
  }
  y+=Math.ceil(list.length/col)*39+18
 }
 return y
}

const address=document.createElement('input')
address.type='text';address.id='location';address.maxLength=80
address.autocomplete='off';address.autocapitalize='none';address.spellcheck=false
address.enterKeyHint='go';address.setAttribute('aria-label','Address on ouden.dev')
address.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none;font-size:16px'
address.tabIndex=-1;document.body.append(address)
let editing=false,badAddress=false,cursor=0,tail=0
function pushPage(hash,reader=false){
 tail=++cursor
 history.pushState({reader,cursor},'',hash)
 dirty=true
}
function edit(url){
 editing=true;badAddress=false;address.value=url
 address.focus({preventScroll:true});address.select();dirty=true
}
function submit(){
 const path=address.value.toLowerCase().trim().replace(/^(https?:\/\/)?(www\.)?ouden\.dev/,'').replace(/^[\/#]+|\/+$/g,'')
 const slug=path.replace(/^(notes\/|read-)/,'')
 const page=['Home',...pages].find(n=>n.toLowerCase()===(path||'home'))
 if(!page&&!Object.hasOwn(articles,slug)&&!['work','brief','cv','cv.pdf'].includes(path)){
  badAddress=true;address.select();dirty=true;return
 }
 address.blur()
 if(page){
  if(book){book='';remeasure();requestAnimationFrame(()=>accessible(false))}
  go(page)
 }else if(Object.hasOwn(articles,slug))openBook(slug)
 else if(path.startsWith('cv'))link('/cv.pdf')
 else visitBrief()
}
addEventListener('mousedown',e=>{
 if(editing&&(e.target===surface||e.target.id==='tube'))e.preventDefault()
})
address.oninput=()=>{badAddress=false;dirty=true}
address.onblur=()=>{editing=false;dirty=true}
address.onkeydown=e=>{
 e.stopPropagation()
 if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();if(e.key==='Escape')address.blur();else submit()}
}
function browserBar(active){
 const left=m?18:Math.max(31,sx-6),bar='#bab3a0',dark='#252222'
 const y=25,step=m?39:45
 const url='ouden.dev/'+(book?'notes/'+book+'/':active?'#'+active.toLowerCase():'')
 rect(0,0,w,44,bar);rect(0,43,w,1,'#68607b')
 for(const [i,name,fn,allowed] of [
  [0,'Back',()=>cursor?history.back():go('Home'),cursor||active||book],
  [1,'Forward',()=>history.forward(),cursor<tail],
  [2,'Home page',()=>{if(book){book='';remeasure();requestAnimationFrame(()=>accessible(false))}go('Home')},true]
 ]){
  const x=left+step*(i+.5),col=allowed?dark:'#8c87a1'
  if(hot(name)&&allowed)rect(x-step*.43,y-12,step*.86,24,'#ede9f4')
  if(i===2){
   for(let j=0;j<5;j++)rect(x-1-j*2,y-9+j*2,2+j*4,2,col)
   rect(x-6,y,12,7,col);rect(x-2,y+2,4,5,bar)
  }else{
   word(i?'Next':'Back',x,y,17,col,'center')
  }
  if(allowed)hit(name,x-step/2,y-17,step,34,fn,true)
 }
 const x=left+3*step+6,W=w-x-left-5
 rect(x,y-13,W,27,'#ede4cf');rect(x,y-13,W,2,'#534c44');rect(x,y-13,2,27,'#534c44')
 const p=x+16
 for(let j=-7;j<=7;j++){
  const half=Math.round(Math.sqrt(54-j*j))
  rect(p-half,y+j,2*half+1,1,'#3a3735')
  if(j===0||Math.abs(j)===4)rect(p-half,y+j,2*half+1,1,'#ecb393')
  if(Math.abs(j)<7)for(const d of [-1,1])rect(p+d*Math.round(half*.45),y+j,1,1,'#eee2bf')
 }
 const selected=editing&&address.selectionEnd>address.selectionStart
 const value=badAddress?'Try #projects or #notes':editing?address.value:url
 c.save();c.font=(m?14:15)+'px Mono';c.textBaseline='middle';c.textAlign='left'
 if(selected&&!badAddress)rect(x+28,y-9,Math.min(W-60,c.measureText(value).width+3),20,'#514774')
 c.fillStyle=badAddress?'#932146':selected?'white':dark
 c.fillText(value+(editing&&!selected?'_':''),x+29,y+1,W-62)
 c.restore()
 const goX=x+W-14
 word('Go',goX,y,17,dark,'center')
 hit('Address',x,y-16,W-27,32,()=>edit(url),true)
 hit('Go',x+W-27,y-16,27,32,()=>{if(editing)submit();else edit(url)},true)
}

function header(){
 rect(0,0,w,81,'#141414')
 const active=pages.filter(name=>offset>=Math.min(limit,marks[name])-5).pop()
 if(book){
  anchor('All notes','Notes',sx,63,closeBook,24,cyan,'left',true)
  anchor('Original','Interactive version',w-sx,63,()=>link('notes/'+book+'/'),22,cyan,'right',true)
 }else{
  const items=m?pages:['Home',...pages],pad=m?22:34
  const names=items.map(n=>n==='Home'?'oud8n':n)
  const size=m?16:18
  c.font=size+'px Strong'
  let total=names.reduce((a,s)=>a+textWidth(s),0),x=pad
  items.forEach((v,i)=>{
   const id='nav '+v,a=line(names[i],x,62,size,v===active||hot(id)?pink:paper,'Strong')
   hit(id,x-5,45,a+10,34,()=>go(v),true)
   x+=a+(w-2*pad-total)/(items.length-1)
  })
 }
 rect(0,80,w,1,'#695947')
 browserBar(active)
 transport()
}

function remeasure(){
 hits=[]
 limit=Math.max(1,page(0)-surface.height+strip+1)
 measure();dirty=true
}
function openBook(slug,push=true){
 if(!book)articleScroll=scrollY
 book=slug;readerWidth=0;store.zoom(true);navUntil=performance.now()+800
 if(push)pushPage('#read-'+slug,true)
 remeasure()
 scrollTo(0,lead+1)
 requestAnimationFrame(()=>accessible(false))
}
function closeBook(){
 if(history.state?.reader){history.back();return}
 leaveBook()
 history.replaceState({cursor},'','#notes')
}
function leaveBook(){
 book='';navUntil=performance.now()+700;remeasure()
 scrollTo(0,articleScroll||lead+Math.round(marks.Notes*ratio))
 requestAnimationFrame(()=>accessible(false))
}
function layoutArticle(){
 const rows=[],W=Math.min(670,w-2*sx),left=Math.floor((w-W)*.5)
 let y=139
 function add(txt,size,lh,color,code=false){
  const face=size+'px '+(code?'Mono':size>=24?'Headline':'Grotesk')
  c.font=face
  const room=W-(code?26:0)
  function put(line){rows.push({line,face,color,y:y+lh/2,x:left+(code?12:0),lh,code});y+=lh}
  for(let part of txt.replaceAll('\t','  ').split('\n')){
   while(c.measureText(part).width>room){
    let n=1
    while(n<part.length&&c.measureText(part.slice(0,n+1)).width<room)n++
    const k=part.lastIndexOf(' ',n)
    if(k>n*.4)n=k
    put(part.slice(0,n))
    part=part.slice(n).trimStart()
   }
   put(part)
  }
 }
 const [,title,time]=notes.find(n=>n[0]===book)
 add(title,m?35:42,m?39:45,coal)
 y+=7;add(time+' read',17,24,verm);y+=24
 for(const [type,raw] of articles[book]){
  if(type==='PRE'){add(raw,14,21,paper,true);y+=18}
  else if(type==='H2'){y+=16;add(raw.replace(/^\d+\n/,''),29,34,verm);y+=14}
  else{add((type==='LI'?'•  ':'')+raw,18,26,coal);y+=13}
 }
 readerWidth=w;bookRows=rows;bookHeight=y+33
}
function read(t){
 if(readerWidth!==w)layoutArticle()
 c.save()
 if(offset<132){
  const pos=notes.findIndex(item=>item[0]===book)
  const left=(w-Math.min(670,w-2*sx))/2
  rect(left,98,w-2*left,30,nightInk)
  line('TECH NOTES',left+9,113,19,flash,'Headline')
  line('VOL. 02     0'+(pos+1),w-left-10,113,14,ice,'Typewriter','right')
 }
 for(const {line,face,color,y,x,lh,code} of bookRows){
  if(y<offset-30||y>offset+h+30)continue
  if(code)rect(x-12,y-lh/2,Math.min(670,w-2*sx),lh+1,'#201f1d')
  c.fillStyle=color;c.textAlign='left';c.textBaseline='middle';c.font=face;c.fillText(line,x,Math.round(y))
 }
 c.restore()
 anchor('Return to notes','Back to notes',sx,bookHeight,closeBook,24,verm)
 return bookHeight+38
}
function historyMove(){
 cursor=history.state?.cursor||0;dirty=true
 if(large)expand(false);if(consoleOn)flipTerminal(false)
 const name=location.hash.slice(1)
 if(name.startsWith('read-')&&Object.hasOwn(articles,name.slice(5)))openBook(name.slice(5),false)
 else if(book)leaveBook()
 else go(name==='off-duty'?'Off Duty':pages.find(n=>name===n.toLowerCase())||'Home',false)
}

export function init(settings){
 store=settings;quiet=settings.quiet;loadIcons().catch(()=>{})
 for(const event of ['loadingdone','loadingerror'])document.fonts.addEventListener(event,clearTextMetrics)
 pic=works.slice(0,3).map(([,src])=>loadPlate(src))
 for(let event of ['play','pause','error'])audio.addEventListener(event,()=>dirty=true)
 history.scrollRestoration='manual';addEventListener('popstate',historyMove)
}
let layoutHeight=0
export function fitGlass(){
 const next=2*Math.round(Math.max(320,Math.min(1100,w*innerHeight/innerWidth))/2)
 if(h!==next){
  limit=Math.max(1,limit+h-next)
  h=surface.height=next
 }
 measure();dirty=true
}
export function resizeDesk(phone){
 screenOnly=phone;strip=phone?36:28
 const progress=limit?offset/limit:0
 const aspect=innerWidth/innerHeight
 m=aspect<1.17
 const rh=m?Math.max(504,Math.min(1000,392/aspect)):480+Math.min(38,Math.max(0,(innerWidth-1440)*.08))
 w=surface.width=2*Math.round(Math.max(m?392:576,Math.min(1160,rh*aspect))/2)
 layoutHeight=h=surface.height=2*Math.round(rh/2);heroH=m?Math.round(Math.min(h*.70,526)):386;sx=m?26:Math.round(w*.057)
 if(m&&h<610)heroH=404
 hits=[];limit=page(0)-h+strip+1;ratio=phone?1:Math.max(1,innerHeight*.84/h)
 measure();scrollTo(0,lead+Math.round(progress*limit*ratio));dirty=true
}
export function settings(z,power,q){zoomed=z;off=power;quiet=q;dirty=true}
export function draw(t,approach=1,camera=0){
 if(off)return false
 const p=Math.min(1,Math.max(0,(approach-.58)/.42))
 const y=Math.min(limit,Math.round(Math.max(0,scrollY-lead)/ratio*p*p*(3-2*p)))
 const scale=h/Math.min(h,Math.round(620+(h-620)*camera))
 if(scale!==stretch)dirty=true
 stretch=scale
 if(petUntil>0&&performance.now()>=petUntil){petUntil=0;dirty=true}
 if(!dirty&&offset===y&&((quiet||!consoleOn&&book)&&audio.paused||last===Math.floor(t*30)))return false
 offset=y;advanceCover();last=Math.floor(t*30);dirty=false;hits=[]
 rect(0,0,w,h,paper)
 const height=h
 h=Math.round(h/stretch)
 c.save();c.scale(1,stretch);c.save();c.translate(0,-offset)
 if(!consoleOn&&!large)page(quiet?12:t+9);c.restore();if(consoleOn)terminal();else if(large)showcase(quiet?12:t+9);else header();c.restore()
 h=height
 return true
}
function find(x,y){return hits.find(e=>(e.sticky||y>81&&y<h/stretch-strip)&&x>=e.x&&x<=e.x+e.a&&y>=e.y&&y<=e.y+e.b)}
export function input(kind,x,y,e){
 if(kind==='down')startFilmDrag(x,y,e)
 const found=find(x,y/stretch)
 if(kind==='down'&&mixer&&!['Audio settings','Mouse','Keys','FX'].includes(found?.id))mix(false)
 if(kind==='down'){if(editing&&!['Go','Address'].includes(found?.id))address.blur();previous=found?.id}
 if(kind==='up'){if(found&&found.id===previous){found.fn();dirty=true}previous=''}
 if(over!==found?.id){over=found?.id;dirty=true}
 return found&&found.id!=='Change sky'?'pointer':'default'
}
export function key(k){if(mixer&&k==='Escape'){mix(false);return}if(large){
  if(k==='Escape')expand(false)
  if(k==='ArrowRight'||k==='ArrowLeft')selectProject((project+(k==='ArrowLeft'?4:1))%5)
  return
 }
 if(consoleOn){if(k==='Escape')flipTerminal(false);return}
 if(!book&&filmBox&&['ArrowLeft','ArrowRight'].includes(k)&&(focus.startsWith('Photograph ')||filmBox.top+filmBox.height>offset+81&&filmBox.top<offset+h/stretch-strip)){
  selectFrame(selectedFrame+(k==='ArrowRight'?1:-1));return
 }
 if(k==='~'||k==='`'){flipTerminal();return}
 if(book){if(k==='Escape')closeBook();return}if(['ArrowLeft','ArrowRight'].includes(k)&&offset>=marks.Projects-40&&offset<marks.Stack-80){selectProject((project+(k==='ArrowRight'?1:-1)+works.length)%works.length)}else if(k==='Escape')go('Home');else if(+k>0&&+k<6)go(pages[+k-1])}
export function accessible(first=true){
 access.replaceChildren()
 const ordered=[...hits.filter(a=>a.sticky),...hits.filter(a=>!a.sticky)]
 for(const item of ordered){
 const btn=document.createElement('button');btn.textContent=item.id.replace('nav ','')
 btn.onfocus=()=>{focus=item.id;dirty=true;const b=hits.find(e=>e.id===item.id);if(b&&!b.sticky)scrollTo(0,lead+(offset+b.y-h*.35)*ratio)}
 btn.onblur=()=>{focus='';dirty=true}
 btn.onclick=()=>hits.find(e=>e.id===item.id)?.fn()
 access.append(btn)
 }
 if(first&&location.hash)historyMove()
}


function rect(x,y,a,b,color,t=c){t.fillStyle=color;t.fillRect(Math.floor(x),Math.floor(y),Math.ceil(a),Math.ceil(b))}
function label(str,x,y,size,color=ink,align='left',t=c){t.textAlign=align;t.font=size+'px Jersey';t.fillStyle=color;t.textBaseline='middle';t.fillText(str,Math.round(x),Math.round(y))}

export function refresh(){dirty=true}
export function inBook(){return !!book}
