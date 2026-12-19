const motionOK=matchMedia('(prefers-reduced-motion:no-preference) and (hover:hover) and (pointer:fine)')
let target=0,frame=0,last=0,pos=0
function stopCoast(){cancelAnimationFrame(frame);frame=0}
function glide(now:number){
 const dt=Math.max(1,Math.min(40,now-last));last=now
 pos+=(target-pos)*(1-Math.exp(-dt/69))
 if(Math.abs(target-pos)<.55){pos=target;frame=0}
 else frame=requestAnimationFrame(glide)
 window.scrollTo({top:pos,behavior:'instant'})
}
window.addEventListener('wheel',e=>{
 const magnitude=Math.abs(e.deltaY)
 if(!motionOK.matches||e.defaultPrevented||!e.cancelable||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||e.deltaX||!magnitude||(!e.deltaMode&&![100,120,200,240,300,360].includes(magnitude))||document.querySelector('dialog[open]')){stopCoast();return}
 for(let el=e.target as HTMLElement|null;el&&el!==document.body;el=el.parentElement){
 if(el.scrollHeight>el.clientHeight&&/auto|scroll/.test(getComputedStyle(el).overflowY)){stopCoast();return}
 }
 const delta=e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?innerHeight:1)
 if(!frame||Math.sign(target-pos)!==Math.sign(delta))pos=target=scrollY
 target=Math.min(document.documentElement.scrollHeight-innerHeight,Math.max(0,target+delta))
 if(target===pos)return
 e.preventDefault()
 if(!frame){last=performance.now();frame=requestAnimationFrame(glide)}
},{passive:false})
for(const type of ['touchstart','pointerdown','keydown','hashchange','popstate','resize'])window.addEventListener(type,stopCoast,{passive:true})
motionOK.addEventListener('change',stopCoast)
export {}
