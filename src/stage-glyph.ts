const ease=(n:number)=>{
 const x=Math.min(1,Math.max(0,n))
 return x*x*(3-2*x)
}
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t

function landing(font:string,tracking:string,label:string,width:number){
 const tile=document.createElement('canvas')
 tile.width=Math.ceil(width)+80;tile.height=190
 const g=tile.getContext('2d',{willReadFrequently:true})!
 g.font=font;g.letterSpacing=tracking
 g.fillText(label,40,130)
 const w=tile.width,h=tile.height
 const pixels=g.getImageData(0,0,w,h).data
 const depth=new Uint16Array(w*h)
 let best=0,px=w/2,py=90
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const n=y*w+x
  if(pixels[4*n+3]>220)depth[n]=1+Math.min(depth[n-1],depth[n-w],depth[n-w-1],depth[n-w+1])
 }
 for(let y=h-2;y>0;y--)for(let x=w-2;x>0;x--){
  const n=y*w+x
  if(!depth[n])continue
  depth[n]=Math.min(depth[n],1+Math.min(depth[n+1],depth[n+w],depth[n+w+1],depth[n+w-1]))
  const score=depth[n]/(1+12*((x-w/2)/w)**2+.0002*(y-98)**2)
  if(score>best){best=score;px=x;py=y}
 }
 return {x:px-40+.5,y:py-130+.5,r:Math.max(1,depth[py*w+px]-1)}
}

export function createLetterPortal(stage:HTMLElement){
 const surface=document.createElement('canvas')
 surface.dataset.stagePortal=''
 surface.setAttribute('aria-hidden','true')
 surface.hidden=true
 stage.append(surface)
 const ctx=surface.getContext('2d')
 let paint:((t:number)=>void)|undefined
 let source:HTMLElement|undefined
 function clear(){
  surface.hidden=true
  source?.removeAttribute('data-letter-source')
  source?.style.removeProperty('--letter-source')
  source=undefined;paint=undefined
 }
 function start(scene:HTMLElement,word:HTMLElement){
  clear()
  if(!ctx)return false
  const g=ctx, css=getComputedStyle(word)
  const raw=word.innerText.trim().replace(/\s+/g,' ')
  const label=css.textTransform==='uppercase'?raw.toUpperCase():raw
  const bounds=scene.getBoundingClientRect()
  const range=document.createRange()
  range.selectNodeContents(word)
  const box=range.getBoundingClientRect()
  if(!label||!box.width||!bounds.width||box.bottom<bounds.top||box.top>bounds.bottom)return false
  const w=bounds.width,h=bounds.height
  const ratio=Math.min(devicePixelRatio,2,2400/w)
  surface.width=Math.round(w*ratio);surface.height=Math.round(h*ratio)
  Object.assign(surface.style,{left:bounds.left+'px',top:bounds.top+'px',width:w+'px',height:h+'px'})
  const size=parseFloat(css.fontSize)
  const font=css.fontStyle+' '+css.fontWeight+' 100px '+css.fontFamily
  const tracking=Math.max(-1.5,(parseFloat(css.letterSpacing)||0)*100/size)+'px'
  g.font=font;g.letterSpacing=tracking
  const metrics=g.measureText(label)
  const left=-metrics.actualBoundingBoxLeft,right=metrics.actualBoundingBoxRight
  const top=-metrics.actualBoundingBoxAscent,bottom=metrics.actualBoundingBoxDescent
  const cx=(left+right)/2,cy=(top+bottom)/2
  const anchor=landing(font,tracking,label,metrics.width)
  const fit=Math.min(w*.90/(right-left),h*.55/(bottom-top))
  const initial=Math.min(size/100,box.width/metrics.width)
  const sx=box.left-bounds.left+box.width/2,sy=box.top-bounds.top+box.height/2
  const background=getComputedStyle(scene).backgroundColor
  const ink=scene.id==='projects'?getComputedStyle(scene).color:css.color
  const finalScale=Math.max(fit*2,Math.max(w,h)*.63/anchor.r)
  source=word
  word.setAttribute('data-letter-source','')
  paint=(t:number)=>{
   const appear=ease((t-.05)/.11)
   const travel=ease((t-.13)/.37)
   const opening=ease((t-.28)/.16)
   const flight=ease((t-.52)/.46)
   const magnify=lerp(initial,fit,travel)*Math.pow(finalScale/fit,flight)
   const x=lerp(sx,w/2,travel),y=lerp(sy,h/2,travel)
   const pivot=ease((t-.48)/.285)
   const ax=lerp(cx,anchor.x,pivot),ay=lerp(cy,anchor.y,pivot)
   word.style.setProperty('--letter-source',String(1-appear))
   surface.hidden=t<=.05||t>=.98
   if(surface.hidden)return
   g.setTransform(ratio,0,0,ratio,0,0)
   g.clearRect(0,0,w,h)
   g.fillStyle=background
   g.globalAlpha=ease((t-.045)/.23)
   g.fillRect(0,0,w,h)
   g.save()
   g.translate(x,y);g.scale(magnify,magnify)
   const border=ease((t-.19)/.135)
   if(border){
    g.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--wine').trim()
    g.globalAlpha=border
    const radius=(w<700?1.35:2.1)/magnify
    for(let i=0;i<8;i++){
     const angle=i*Math.PI/4
     g.fillText(label,-ax+radius*Math.cos(angle),-ay+radius*Math.sin(angle))
    }
   }
   g.globalAlpha=appear
   g.fillStyle=ink
   if(opening<1)g.fillText(label,-ax,-ay)
   if(opening){
    g.globalCompositeOperation='destination-out'
    g.globalAlpha=opening
    g.fillText(label,-ax,-ay)
   }
   g.restore()
  }
  return true
 }
 return {start,clear,draw(t:number){paint?.(t)},destroy(){clear();surface.remove()}}
}
