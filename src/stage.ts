import {connectTools} from './links'
import { createLetterPortal } from './stage-glyph'

export function mountStage(){
 const pages=Array.from(document.querySelectorAll<HTMLElement>('.voyage,.identity,#about,#experience,#stack,#notes,#projects,#contact'))
 const root=document.documentElement
 const header=document.querySelector<HTMLElement>('.masthead')
 const nav=document.querySelector<HTMLElement>('#railnav')
 const stage=document.querySelector<HTMLElement>('.quiet-site')
 if(pages.length!==8||!header||!nav||!stage)return
 const menu=header,rail=nav,canvas=stage
 const portal=createLetterPortal(canvas)
 const controller=new AbortController()
 const {signal}=controller
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const ids=['top','intro','about','experience','stack','notes','projects','contact']
 let current=-1, target=0, shown=0, camera=0, guide=0, raf=0, last=0
 const ease=(v:number)=>v*v*(3-2*v)
 const clamp=(v:number)=>Math.max(0,Math.min(1,v))
 function pageFor(hash:string){
  const name=hash.slice(1).toLowerCase()
  if(!name||name==='hero-top')return 0
  if(/^projects?-|^file-tab-/.test(name))return 6
  return ids.indexOf(name)
 }
 const foreground=[
  '.nameplate h1',
  '',
  '.autograph',
  '.qe-press-grid > article > h3',
  '[data-layer-current] .qe-tool-trigger > :is(svg,.qe-tool-badge)',
  '.story .story-arrow',
  '.folio[data-open=true] .folio-page:not([hidden]) .spread figure, .folio[data-open=false] .jacket',
 ]
 const letters:Record<number,string>={2:'.qe-bio-copy a',4:'.qe-stack-row[data-layer-current] .qe-tool-trigger:has(use[href$="#postgresql"])',6:'.folio[data-open=false] .foil-main span,.folio[data-open=true] [data-raised] .folio-text h3'}
 let transfer:ReturnType<typeof connectTools>|undefined
 let reel:HTMLElement|null=null,rx=0,ry=0
 const ink=[
  '.film',
  '.role,.intro',
  '.qe-mast,.qe-bio-copy,.autograph',
  '.qe-mast,.qe-press-grid > article > *,.qe-press-grid > aside',
  '.qe-mast,.qe-stack-row > button,.qe-tool-trigger',
  '.section-rule,.story-meta,.story strong,.story-arrow,details,.more',
  '.folio-title,.file-more,.leaf,.folio-text,.folio-label',
  '.contact-copy > p,.contact-links,.colophon',
 ]
 let touch=false
 let edge=-1, object:HTMLElement|SVGElement|null=null, lettersOpen=false
 let objectX=0,objectY=0,objectRange=1
 const textLayers:Element[]=[]
 function markInk(page:HTMLElement,index:number,keep?:Element|null){
  for(const node of page.querySelectorAll(ink[index])){
   if(keep&&(node===keep||node.contains(keep)))continue
   node.setAttribute('data-stage-ink','')
   textLayers.push(node)
  }
 }
 const intrinsic=new WeakMap<HTMLElement,number>()
 const naturalOverflow=(page:HTMLElement)=>Math.max(0,page.scrollHeight-page.clientHeight)
 const scrollExtent=(page:HTMLElement)=>intrinsic.get(page)??naturalOverflow(page)
 function clear(){
  if(edge<0)return
  portal.clear()
  transfer?.clear();transfer=undefined
  if(reel){reel.style.removeProperty('transform');reel=null}
  pages[2].style.removeProperty('--loop')
  for(const key of ['--slide','--paper','--heading','--tabs'])canvas.style.removeProperty(key)
  canvas.removeAttribute('data-filing')
  pages[1].style.removeProperty('--thread')
  lettersOpen=false
  for(const el of pages.slice(edge,edge+2)){
   el.removeAttribute('data-peer')
   el.removeAttribute('data-depth')
   el.removeAttribute('data-ink-muted')
   intrinsic.delete(el)
   for(const prop of ['--density','--field','--stage-ink'])el.style.removeProperty(prop)
   el.dataset.travel='0'
  }
  for(const text of textLayers)text.removeAttribute('data-stage-ink')
  textLayers.length=0
  object?.removeAttribute('data-approach')
  object?.style.removeProperty('--approach')
  object?.style.removeProperty('--object-x')
  object?.style.removeProperty('--object-y')
  object=null
  rail.style.removeProperty("opacity")
  pages[7].style.removeProperty("--drift")
  canvas.style.removeProperty('--stage-underlay')
  edge=-1
 }
 function render(){
  const i=Math.floor(shown), t=shown-i
  const active=i+Number(t>=(letters[i] ? .83 : .695))
  root.dataset.position=shown.toFixed(6)
  if(edge!==i||!t||reduce.matches)clear()
  if(current!==active)activate(active,true)
  if(!t||reduce.matches){
   rail.hidden=current<2||current>4
   pages[current].dataset.travel='0'
   window.dispatchEvent(new Event('flight'));return
  }
  const a=pages[i],b=pages[i+1]
  if(edge<0){
   edge=i
   const other=current===i?b:a
   other.setAttribute('data-peer','')
   intrinsic.set(a,naturalOverflow(a));intrinsic.set(b,naturalOverflow(b))
   other.scrollTop=current===i?0:scrollExtent(other)
   for(const el of [a,b]){
    let base:HTMLElement|null=el
    while(base&&getComputedStyle(base).backgroundColor==='rgba(0, 0, 0, 0)')base=base.parentElement
    el.style.setProperty('--field',base?getComputedStyle(base).backgroundColor:'#f2eee4')
   }
   canvas.style.setProperty('--stage-underlay',i===0?b.style.getPropertyValue('--field'):getComputedStyle(root).backgroundColor)
   a.dataset.depth='front';b.dataset.depth='back'
   if(i===3||i===4)transfer=connectTools(canvas,a,b)
   if(i===1){
    reel=a.querySelector('.reel')
    const r=reel?.getBoundingClientRect(),q=b.querySelector('.eight')?.getBoundingClientRect()
    if(r&&q){rx=q.left+q.width/2-r.left-r.width/2;ry=q.top+q.height/2-r.top-r.height/2}
   }
   const word=!transfer&&letters[i]?(a.querySelector<HTMLElement>(letters[i])||(i===4?a.querySelector<HTMLElement>('.qe-mast h2'):null)):null
   lettersOpen=!!word&&portal.start(a,word)
   if(i!==5&&!lettersOpen&&!transfer&&foreground[i])object=a.querySelector<HTMLElement|SVGElement>(foreground[i])
   if(object){
    const bounds=object.getBoundingClientRect()
    objectX=i===0?0:innerWidth/2-bounds.left-bounds.width/2
    objectY=i===0?0:innerHeight/2-bounds.top-bounds.height/2
    objectRange=i===4?Math.max(3,Math.min(7.5,Math.min(innerWidth,innerHeight)*.28/Math.max(1,bounds.width,bounds.height))):i===6?2.85:4.39
    object.setAttribute('data-approach','')
   }
   markInk(a,i,object);markInk(b,i+1)
  }
  const move=ease(t)
  a.dataset.travel=String(i?move:t)
  const letterTime=t
  transfer?.paint(t)
  if(i===5){
   const slide=.33*t+.67*ease(t)
   canvas.toggleAttribute('data-filing',true)
   canvas.style.setProperty('--slide',String(slide))
   canvas.style.setProperty('--paper',String(ease(clamp((t-.28)/.53))))
   canvas.style.setProperty('--tabs',String(1-ease(clamp((t-.33)/.65))))
   canvas.style.setProperty('--heading',String(ease(clamp((t-.65)/.34))))
  }
  if(i===0)b.style.setProperty('--thread',String(1-ease(clamp((t-.69)/.26))))
  if(i===1){
   const q=ease(clamp(t/.72))
   if(reel)reel.style.transform='translate('+rx*q+'px,'+ry*q+'px) rotate('+(-22*q)+'deg) scale('+(1+.22*Math.sin(q*Math.PI)-.34*q)+')'
   b.style.setProperty('--loop',String(1-ease(clamp((t-.46)/.44))))
  }
  if(lettersOpen)portal.draw(letterTime)
  if(object){
   const approach=i?Math.exp(Math.log(objectRange)*move*move+.11*t):1+1.25*move
   const translation=ease(clamp((t-.04)/.62))
   object.style.setProperty('--approach',String(approach))
   object.style.setProperty('--object-x',objectX*translation+'px')
   object.style.setProperty('--object-y',objectY*translation+'px')
  }
  const mix=i===3||i===5?0:i===0?ease(clamp((t-.798)/.16)):i===1?ease(clamp((t-.44)/.31)):lettersOpen?ease(clamp((t-.65)/.32)):ease(clamp((t-.51)/.37))
  const handoff=.64
  const outgoingInk=i===3||i===5?1:i===1?1-ease(clamp((t-.08)/.25)):lettersOpen?1:1-ease(clamp((t-.41)/(handoff-.41)))
  const incomingInk=i===3||i===5?1:i===0?ease(clamp((t-.815)/.175)):i===1?ease(clamp((t-.65)/.3)):lettersOpen?1:ease(clamp((t-handoff)/(.79-handoff)))
  a.style.setProperty('--stage-ink',String(outgoingInk))
  b.style.setProperty('--stage-ink',String(incomingInk))
  a.toggleAttribute('data-ink-muted',t>=(i===5?.695:handoff))
  b.toggleAttribute('data-ink-muted',t<=handoff)
  a.style.setProperty('--density',String(1-(lettersOpen?ease(clamp((letterTime-.18)/.095)):mix)))
  b.style.setProperty('--density','1')
  if(i===1||i===4){
   rail.hidden=false
   rail.style.opacity=String(i===1?mix:1-mix)
  }
  if(i===6)b.style.setProperty('--drift',String(1-ease(clamp((t-.50)/.50))))
  window.dispatchEvent(new Event('flight'))
 }
 function show(i:number,save=false){
  if(i<0||i>7)return
  clear()
  cancelAnimationFrame(raf);raf=0;shown=target=i
  camera=guide=distance(i)
  activate(i,save)
  pages[i].scrollTo({top:0,left:0,behavior:'instant'})
  render()
 }
 function activate(i:number,save:boolean){
  current=i;root.dataset.scene=ids[i]
  pages.forEach((p,j)=>{
   p.inert=i!==j
   p.toggleAttribute('data-peer',edge>=0&&(j===edge||j===edge+1)&&i!==j)
   p.toggleAttribute('data-live',i===j)
  })
  rail.hidden=i<2||i>4
  menu.classList.toggle('on-film',i===0)
  menu.toggleAttribute('data-over-cover',i===0)
  document.querySelectorAll('#railnav a,#site-nav a,.mobile-menu-link').forEach(el=>{
   if(el.getAttribute('href')==='#'+ids[i])el.setAttribute('aria-current','location')
   else el.removeAttribute('aria-current')
  })
  if(save)history.replaceState(null,'','#'+ids[i])
 }
 const coverTail=.25, coverJoin=1-coverTail, coverExtra=.8/(1-coverTail/2)
 function distance(p:number){
  if(p>=1)return p+.8
  if(p<=coverJoin)return p*(1+coverExtra)
  const t=(p-coverJoin)/coverTail
  return p+coverExtra*(coverJoin+coverTail*(t-t*t*t*(1-t/2)))
 }
 function position(d:number){
  if(d>=1.8)return d-.8
  if(d<=distance(coverJoin))return d/(1+coverExtra)
  let low=coverJoin,high=1
  for(let n=0;n<21;n++){
   const middle=(low+high)/2
   if(distance(middle)<d)low=middle
   else high=middle
  }
  return (low+high)/2
 }
 function wheelPeriod(travel:number){
  const p=position(travel)%1
  const mix=clamp((p-.51)/.37)
  const zoomSpeed=16.44*ease(p)*p*(1-p)*(1-ease(mix))
  const contrastSpeed=4*mix*(1-mix)
  const demand=1-Math.exp(-.4*zoomSpeed)*(1-.67*contrastSpeed)
  return 760+450*demand
 }
 function animate(now:number){
  raf=0
  if(blocked()){target=shown;guide=camera;return}
  const easedWheel=!touch&&!reduce.matches
  let elapsed=Math.max(0,Math.min(easedWheel?33:56,now-last));last=now
  const destination=distance(target)
  const limit=.01875*Math.min(1,elapsed*60/1000)
  const low=distance(Math.max(0,shown-limit)), high=distance(Math.min(7,shown+limit))
  const room=destination<camera?camera-low:high-camera
  const framePeriod=easedWheel?elapsed/Math.max(.001,room):0
  const follow=touch?17:(shown>=5&&shown<6?74:45)
  while(elapsed>0){
   const dt=Math.min(8,elapsed)
   const previous=guide
   const opposing=(camera-guide)*Math.sign(destination-camera)
   const brake=ease(clamp(opposing/.024))
   const drive=(touch?24:57)/(1+.72*brake)
   const extra=reduce.matches?0:1050*(1-ease(clamp((shown-.62)/.24)))+330*ease(clamp((shown-4.9)/.3))*(1-ease(clamp((shown-5.8)/.3)))
   const period=easedWheel?Math.max(framePeriod,wheelPeriod(camera)+extra):touch?520+extra:550
   const range=drive*(1+2.8*brake)/period
   const gap=(destination-guide)/range
   guide=destination-range*Math.asinh(Math.sinh(gap)*Math.exp(-dt/drive))
   const rate=(guide-previous)/dt
   const decay=Math.exp(-dt/follow)
   camera=guide-rate*follow+(camera-previous+rate*follow)*decay
   elapsed-=dt
  }
  if(easedWheel){
   const bounded=Math.min(high,Math.max(low,camera))
   guide+=bounded-camera
   camera=bounded
  }
  if(Math.max(Math.abs(destination-camera),Math.abs(destination-guide))<.00002){
   camera=guide=destination
   shown=target
  }else shown=position(camera)
  render()
  if(shown!==target)raf=requestAnimationFrame(animate)
 }
 function move(delta:number,direction=delta){
  const reversed=(target-shown)*direction<0
  if(!delta&&!reversed)return
  const width=Math.max(620,Math.min(1060,innerHeight*.93))
  const from=reversed?shown:target
  let d=distance(from)+delta/(4*width)
  if(!touch&&!reduce.matches){
   const lead=1.48
   d=Math.min(distance(Math.min(7,shown+lead)),Math.max(distance(Math.max(0,shown-lead)),d))
  }
  target=d<=0?0:d>=7.8?7:position(d)
  if(!raf){last=performance.now();raf=requestAnimationFrame(animate)}
 }
 function blocked(){return !!document.querySelector('dialog[open],.masthead[data-menu-open]')}
 function internal(d:number){
  const el=pages[current]
  const extent=scrollExtent(el)
  return Math.abs(shown-current)<.09&&extent>3&&(d>0?el.scrollTop<extent-2:el.scrollTop>1)
 }
 function consumeInnerScroll(delta:number){
  if(!internal(delta))return delta
  const page=pages[current]
  const extent=scrollExtent(page)
  const top=Math.min(extent,Math.max(0,page.scrollTop))
  const next=Math.max(0,Math.min(extent,top+delta))
  page.scrollTo({top:next,behavior:'instant'})
  return delta-(next-top)
 }
 window.addEventListener('wheel',e=>{
  if(e.defaultPrevented||!e.cancelable||blocked()||e.ctrlKey||e.metaKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return
  const d=e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?innerHeight:1)
  e.preventDefault()
  touch=false
  move(consumeInnerScroll(d),d)
 },{passive:false,signal})
 let y=0,x=0,swipe=false
 window.addEventListener('touchstart',e=>{
  swipe=e.touches.length===1&&!blocked()&&!(e.target instanceof Element&&e.target.closest('input,textarea,select'))
  if(swipe){y=e.touches[0].clientY;x=e.touches[0].clientX}
 },{passive:true,signal})
 window.addEventListener('touchmove',e=>{
  if(!swipe||e.touches.length!==1||blocked())return
  const pt=e.touches[0],dy=y-pt.clientY,dx=x-pt.clientX
  y=pt.clientY;x=pt.clientX
  if(!e.cancelable||Math.abs(dx)>Math.abs(dy))return
  e.preventDefault()
  touch=true;move(consumeInnerScroll(dy)*2.45,dy)
 },{passive:false,signal})
 window.addEventListener('keydown',e=>{
  const origin=e.target instanceof Element?e.target:null
  if(e.defaultPrevented||blocked()||e.metaKey||e.ctrlKey||e.altKey||origin?.closest('input,textarea,select,[contenteditable=true]'))return
  if(e.key==='Escape'){target=current;if(!raf){last=performance.now();raf=requestAnimationFrame(animate)}return}
  const next=['ArrowDown','ArrowRight','PageDown',' '].includes(e.key)
  const prev=['ArrowUp','ArrowLeft','PageUp'].includes(e.key)
  if(!next&&!prev&&!['End','Home'].includes(e.key))return
  if(origin?.closest('button,a,summary')&&e.key===' ')return
  if((next||prev)&&internal(next?1:-1)&&!['Home','End','ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  show(e.key==='End'?7:e.key==='Home'?0:current+(next?1:-1),true)
 },{signal})
 document.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
  const a=e.target instanceof Element?e.target.closest('a[href^="#"]'):null
  if(!a)return
  const hash=a.getAttribute('href')!,i=pageFor(hash)
  if(i<0)return
  if(!hash.startsWith('#project-')){
    e.preventDefault()
    if(location.hash!==hash)history.pushState(null,'',hash)
  }
  show(i)
  if(a.matches('.skip-link,.rail-skip')){
   pages[i].tabIndex=-1
   pages[i].focus({preventScroll:true})
  }
 },{capture:true,signal})
 window.addEventListener('hashchange',()=>show(pageFor(location.hash)),{signal})
 window.addEventListener('resize',()=>{clear();render()},{passive:true,signal})
 reduce.addEventListener('change',render,{signal})
 show(Math.max(0,pageFor(location.hash)))
 return ()=>{
  controller.abort()
  cancelAnimationFrame(raf)
  clear()
  portal.destroy()
 }
}
