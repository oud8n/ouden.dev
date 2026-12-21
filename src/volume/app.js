import {startup,boot,length as bootLength} from './boot.js'
import {sound} from './foley.js'
history.scrollRestoration="manual"
let initial=true
let booting=false,bootStart=0,skipPointer=-1
function begin(){
 booting=true;bootStart=performance.now();startup()
 document.body.dataset.scene='starting'
}
function skip(){
 if(!booting)return
 booting=false;dirty=true;desk.refresh();document.body.dataset.scene='site'
 if(initial){initial=false;desk.accessible(true)}
}
const shapes=[]
function cursorImage(rows,sx,sy){
 const node=document.createElement('canvas'),p=node.getContext('2d')
 node.width=rows[0].length*2;node.height=rows.length*2
 rows.forEach((s,y)=>[...s].forEach((a,x)=>{
  if(a==='.')return
  p.fillStyle=a==='x'?'#100f17':'#fffbe8';p.fillRect(x*2,y*2,2,2)
 }))
 shapes.push({node,sx,sy})
 return 'url('+node.toDataURL()+') '+sx+' '+sy+', auto'
}
const arrow=cursorImage([
 'o.............','oo............','oxo...........','oxxo..........','oxxxo.........','oxxxxo........','oxxxxxo.......',
 'oxxxxxxo......','oxxxxxxxo.....','oxxxxxxxxo....','oxxxxxxxxxo...','oxxxxxoooooo..','oxxoxxo.......',
 'oxo.oxxo......','oo..oxxo......','o....oxxo.....','.....oxxo.....','......oo......'
],1,1)
const palm=cursorImage([
 '....xx...........','...xoox..........','...xoox..........','...xoox..........','...xoox.xx.......',
 '...xooxxooxxx....','...xooxooxooxxx..','xx.xooxooxooxoox.','xooxooooooooooox.','xoooooooooooooox.',
 '.xooooooooooooox.','..xooooooooooooox'.slice(0,14)+'x..','...xoooooooooox..','....xoooooooox...','....xoooooooox...','....xxxxxxxxxx...'
],9,1)

import * as desk from './site.js'
const canvas=document.querySelector('#tube'),media=matchMedia('(prefers-reduced-motion: reduce)')
const handheld=matchMedia('(max-width: 720px), (pointer: coarse) and (max-height: 540px), (max-aspect-ratio: 21/25)')
let screenOnly=handheld.matches
let zoom=screenOnly,power=false,quiet=media.matches,renderer,mouseX=0,mouseY=0,x=0,y=0,z=Number(screenOnly),on=1,dirty=true,last=0,down=-1
function prefs(){dirty=true;desk.settings(zoom,power,quiet)}
let touch=false
addEventListener('touchstart',()=>{touch=true;if(prev>0)scrollStart=-1},{passive:true})
addEventListener('touchend',()=>{touch=false;if(scrollStart>=0)scrollStart=performance.now()-65},{passive:true})
addEventListener('touchcancel',()=>{touch=false;scrollStart=-1},{passive:true})
let keepPage=false,start=0,from=0,duration=0,scrollStart=-1,prev=0
function magnify(v=!zoom){
 if(screenOnly||zoom===v)return
 keepPage=prev>0&&v;from=z;zoom=v;start=performance.now()
 duration=(v?940:790)*Math.sqrt(Math.abs(Number(v)-from))
 prefs()
}
function track(){
 const y=Math.max(0,scrollY),now=performance.now()
 if(y===prev)return
 if(y>0)skip()
 if(screenOnly||desk.locked()){prev=y;dirty=true;return}
 if(y===0){scrollStart=-1;desk.entry(0);if(!desk.inBook()&&!desk.locked())magnify(false)}
 else if(y>prev&&!power){
  if(prev===0&&!zoom&&!desk.navigating()){
   scrollStart=now
  }
  if(scrollStart>=0&&(touch||now-scrollStart<175)&&!desk.navigating()){
   desk.entry(Math.min(y,Math.round(innerHeight*.42)))
  }
  magnify(true)
 }else scrollStart=-1
 prev=y;dirty=true
}
function toggle(){power=!power;prefs();if(!power)begin()}
media.onchange=()=>{quiet=media.matches;if(quiet)skip();prefs()}
desk.init({zoom:magnify,motion:v=>{quiet=v;prefs()},quiet})
let lastWidth=0,lastHeight=0,resizeFrame=0,resizeTimer=0
function scheduleResize(){
 if(!resizeFrame)resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;resize()})
}
function resize(settledHeight=0){
 clearTimeout(resizeTimer);resizeTimer=0
 const width=innerWidth,height=innerHeight,phone=handheld.matches
 if(lastWidth===width&&lastHeight===height&&screenOnly===phone)return
 const barsOnly=screenOnly&&lastWidth===width&&phone
 if(barsOnly&&height!==settledHeight){
  resizeTimer=setTimeout(()=>resize(height),150)
  return
 }
 lastWidth=width;lastHeight=height
 if(barsOnly){
  desk.fitGlass()
  renderer?.resize();dirty=true
  return
 }
 if(screenOnly!==phone){
  screenOnly=phone;duration=0;keepPage=false;scrollStart=-1
  zoom=screenOnly||scrollY>0;z=Number(zoom);desk.entry(0)
 }
 desk.resizeDesk(screenOnly);prefs()
 renderer?.resize();dirty=true
}
let pointer=null
function clearPointer(){
 pointer=null;dirty=true
 canvas.style.cursor='default'
 desk.input('move',-1,-1)
}
canvas.addEventListener('pointerleave',clearPointer)
canvas.addEventListener('pointercancel',clearPointer)
addEventListener('blur',clearPointer)
function projectPointer(p){
 if(!pointer||power||booting){
  canvas.style.cursor=pointer&&power?palm:'default'
  return -1
 }
 const cursor=desk.input('move',p.x??-1,p.y??-1)
 const style=p.x!==undefined?'none':p.button!==undefined?palm:'default'
 if(canvas.style.cursor!==style)canvas.style.cursor=style
 return p.x===undefined?-1:Number(cursor==='pointer')
}
function point(e,kind){
 if(renderer){
  pointer=e.pointerType==='mouse'?{x:e.clientX,y:e.clientY}:null
  dirty=true
 }
 if(kind==='down'){
  if(e.pointerType==='mouse'){sound('mouse',false,'down');renderer?.pressMouse(e.button)}
  if(booting){skipPointer=e.pointerId;skip();return}
  skipPointer=-1
 }
 if(kind==='up'&&e.pointerType==='mouse')sound('mouse',false,'up')
 if(kind==='up'&&skipPointer===e.pointerId){skipPointer=-1;return}
 if(booting)return
 if(kind==='up'&&e.pointerType!=='mouse')sound('mouse')
 const X=e.clientX,Y=e.clientY
 if(kind==='move'&&renderer){
  if(pointer&&e.buttons===0){
   mouseX=(X/innerWidth*2-1)*.52;mouseY=(Y/innerHeight*2-1)*.55
  }
  return
 }
 let p
 if(renderer)p=renderer.pick(X,Y)
 else{const r=desk.surface.getBoundingClientRect();p={x:(X-r.left)*desk.surface.width/r.width,y:(Y-r.top)*desk.surface.height/r.height}}
 if(kind==='move'&&e.pointerType==='mouse'&&e.buttons===0){
 mouseX=(X/innerWidth*2-1)*.52;mouseY=(Y/innerHeight*2-1)*.55
 }
 if(kind==='down'){if(document.activeElement?.id==='location')e.preventDefault();down=p.button;if(desk.locked()&&e.pointerType==='mouse')e.preventDefault()}
 if(p.button!==undefined){
 canvas.style.cursor=palm
 if(kind==='up'&&down===p.button){if(down===0)toggle();else magnify(down===2)}
 return
 }
 if(power){
 canvas.style.cursor=palm
 if(kind==='up')toggle()
 return
 }
 const cursor=desk.input(kind,p.x??-1,p.y??-1,e)
 if(renderer)return
 const style=p.x===undefined?'default':cursor==='pointer'?palm:arrow
 if(canvas.style.cursor!==style){canvas.style.cursor=style;desk.surface.style.cursor=style}
}
for(const kind of ['down','move','up'])addEventListener('pointer'+kind,e=>{if(e.target===canvas||e.target===desk.surface)point(e,kind)})
addEventListener('keydown',e=>{if(e.ctrlKey||e.altKey||e.metaKey)return
 if(e.key==='Escape'&&!document.querySelector('#spotify').hidden){document.querySelector('#spotify').hidden=true;return}
 if(e.key==='Backquote'||e.code==='Backquote')e.preventDefault()
 if(booting){skip();if(e.key!=='Tab')e.preventDefault();return}
 if(desk.locked()){desk.key(e.key);return}
 if(e.key==='+'||e.key==='=')magnify(true);else if(e.key==='-')magnify(false);else if(power)toggle();else desk.key(e.key);dirty=true})
addEventListener('keydown',e=>{if(!e.repeat&&!e.metaKey&&!e.ctrlKey){renderer?.depress(e.key);sound('keys',false,e.key);dirty=true}},true)
canvas.addEventListener('mousedown',e=>{if(desk.locked())e.preventDefault()})
function draw(ms){
 requestAnimationFrame(draw)
 if(document.hidden)return
 const elapsed=(ms-last)/1000
 const moving=z!==Number(zoom)||Math.abs(Number(!power)-on)>.001||
  !quiet&&(Math.abs(mouseX-x)+Math.abs(mouseY-y)>.004)||desk.galleryMoving?.()
 if(!booting&&!dirty&&!moving&&elapsed<(renderer?.soft?1/24:1/30)-.001)return
 const dt=Math.min(.09,Math.max(0,elapsed))
 last=ms
 const smooth=quiet?1:1-Math.exp(-dt*5.7)
 x+=((quiet?0:mouseX)-x)*smooth;y+=((quiet?0:mouseY)-y)*smooth
 const u=quiet||!duration?1:Math.min(1,Math.max(0,(ms-start)/duration))
 const f=u*u*u*(10+u*(6*u-15))
 z=u===1?Number(zoom):from+(Number(zoom)-from)*f
 on+=(Number(!power)-on)*(quiet?1:1-Math.exp(-dt*17))
 if(booting&&(ms-bootStart>=(quiet?1050:bootLength)))skip()
 if(booting)desk.refresh()
 let update=desk.draw(ms/1000,zoom&&!keepPage?z:1,z)
 const age=Math.max(0,ms-bootStart)
 if(booting){boot(desk.surface,quiet?bootStart+1420:ms,key=>renderer?.depress(key));update=true}

 if(renderer&&(update||dirty||!quiet&&(!power||on>.001)))renderer.render(quiet?0:ms/1000,x,y,z,booting&&!quiet?Math.min(1,age/340):on,quiet,update,pointer,projectPointer)
 dirty=false
}
await Promise.all(['19px Mincho','17px PressJP','24px Headline','48px Speed','18px Strong','18px Grotesk','14px Typewriter'].map(f=>document.fonts.load(f)))
await Promise.all([document.fonts.load('24px Jersey'),document.fonts.load('14px Mono')])
resize()
addEventListener('resize',scheduleResize);handheld.addEventListener('change',scheduleResize)
window.visualViewport?.addEventListener('resize',scheduleResize)
addEventListener('scroll',track,{passive:true})
addEventListener('wheel',e=>{
 if(desk.galleryWheel&&!booting&&!power&&(e.target===canvas||e.target===desk.surface)&&
  (e.shiftKey&&e.deltaY!==0||Math.abs(e.deltaX)>Math.abs(e.deltaY))){
  const r=desk.surface.getBoundingClientRect()
  const p=renderer?renderer.pick(e.clientX,e.clientY):{
   x:(e.clientX-r.left)*desk.surface.width/r.width,
   y:(e.clientY-r.top)*desk.surface.height/r.height
  }
  if(desk.galleryWheel(p.x??-1,p.y??-1,e)){e.preventDefault();dirty=true;return}
 }
 if(scrollY<=0&&e.deltaY<0&&zoom&&!desk.inBook()&&!desk.locked())magnify(false)
},{passive:false})
scrollTo(0,0);desk.draw(0);desk.accessible(false)
try{
 const {model}=await import('./crt.js')
 renderer=model(canvas,shapes,desk.surface);renderer.resize();begin();draw(performance.now());document.body.dataset.ready='3d'
}catch(error){
 console.error(error);renderer=null;canvas.hidden=true;document.body.append(desk.surface);begin();draw(performance.now());document.body.dataset.ready='flat'
}
