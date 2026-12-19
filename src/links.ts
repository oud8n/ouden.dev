import toolLogos from './assets/quiet/tool-logos.svg?no-inline'
const ease=(t:number)=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u)}
const mix=(x:number,y:number,t:number)=>x+(y-x)*t

export function connectTools(stage:HTMLElement,from:HTMLElement,to:HTMLElement){
 if(to.id==='stack'){
   const go=document.createElementNS('http://www.w3.org/2000/svg','svg')
   go.setAttribute('viewBox','0 0 24 24')
   const use=document.createElementNS(go.namespaceURI,'use')
   use.setAttribute('href',toolLogos+'#go')
   go.append(use)
   const size=Math.min(innerWidth*.23,Math.max(92,Math.min(innerWidth*.13,240)))
   const color=getComputedStyle(to).color
   const tipHeight=51
   const panel=from.getBoundingClientRect()
   const tipY=panel.top+panel.height*tipHeight/100
   go.style.cssText='position:fixed;top:'+tipY+'px;left:0;width:'+size+'px;height:auto;fill:'+color+';pointer-events:none;z-index:18'
   stage.append(go)
   return {
     paint(t:number){
       const x=(102+size/innerWidth*161)*(.73*t+.27*ease(t))-1
       const tip=x*innerWidth/100
       to.style.setProperty('--erase',String(tip-size*1.14)+'px')
       const edge=x-9
       from.style.clipPath='polygon('+edge+'% 0,100% 0,100% 100%,'+edge+'% 100%,'+x+'% '+tipHeight+'%)'
       go.style.transform='translate3d('+(tip-size*.64)+'px,0,0) translate(-50%,-50%)'
     },
     clear(){to.style.removeProperty('--erase');from.style.removeProperty('clip-path');go.remove()}
   }
 }
 const reading=to.id==='notes'
 const stack=reading?from:to
 const layer=document.createElement('div')
 layer.className=reading?'matrix to-print':'matrix'
 layer.setAttribute('aria-hidden','true')
 stage.append(layer)
 const w=innerWidth,h=innerHeight
 const cols=w<720?3:4
 const side=Math.min(w*.79/cols,h*.167)
 const all=[...stack.querySelectorAll<HTMLElement>('.qe-tool-trigger')]
 const visible=all.filter(el=>el.clientWidth>0)
 const icons=[...visible,...all.filter(el=>!visible.includes(el))].slice(0,cols*3)
 const articles=[...to.querySelectorAll('.story')].map(e=>e.getBoundingClientRect())
 const sources=[...from.querySelectorAll('.qe-product small,.qe-press-grid article p')].map(e=>e.getBoundingClientRect())
 const cells=icons.map((tool,i)=>{
   const icon=tool.querySelector('svg,.qe-tool-badge')!
   const item=document.createElement('div')
   const clone=icon.cloneNode(true) as HTMLElement
   item.append(clone)
   layer.append(item)
   const rect=icon.getBoundingClientRect()
   const row=Math.floor(i/cols),col=i%cols
   const x=w*.5+(col-(cols-1)/2)*side,y=h*.535+(row-1)*side
   const a=rect.width?rect:stack.querySelectorAll('.qe-stack-row>button')[row].getBoundingClientRect()
   const ax=a.left+a.width/2,ay=a.top+a.height/2
   const b=reading?articles[row]:sources[row]
   const bx=b.left+b.width*(col+.5)/cols,by=reading?b.bottom:b.top+b.height*.5
   const destX=reading?bx:x,destY=reading?by-side*.28:y
   const startX=reading?ax:bx,startY=reading?ay:by
   const endX=reading?bx:ax,endY=reading?by:ay
   const lag=(row*.026+col*.013)
   const stripe=reading?b.width/cols:side
   return (t:number)=>{
     const entry=ease((t-.05-lag)/.32),exit=ease((t-.52-lag)/.32)
     const cx=mix(mix(startX,destX,entry),endX,exit)
     const cy=mix(mix(startY,destY,entry),endY,exit)
     const width=mix(mix(4,reading?stripe:side,entry),reading?stripe+1:8,exit)
     const height=mix(mix(3,reading?side*.56:side,entry),reading?2:8,exit)
     item.style.width=width+'px';item.style.height=height+'px'
     item.style.transform='translate3d('+cx+'px,'+cy+'px,0) translate(-50%,-50%)'
     item.style.opacity=String(entry*(1-ease((t-.74-lag)/.16)))
     clone.style.transform='scale('+(.53+.47*entry-.8*exit)+') rotate('+((1-entry)*-14+exit*12)+'deg)'
     clone.style.opacity=String(1-ease(exit*1.35))
     if(reading)item.style.borderBottom='2px solid currentColor'
   }
 })
 return {
  paint(t:number){
    const u=ease((t-.17)/.54)
    layer.style.backgroundColor=reading?'#f4f1e8':'#171716'
    layer.style.opacity=String(ease((t-.035)/.26)*(1-ease((t-.69)/.29)))
    layer.style.setProperty('--tilt',((reading?-1:1)*(.5-u)*6)+'deg')
    layer.style.color=reading?'#191816':'#f6f1e6'
    for(const draw of cells)draw(t)
    if(reading)to.style.setProperty('--print',String(ease((t-.67)/.33)))
  },
  clear(){layer.remove();to.style.removeProperty('--print')}
 }
}
