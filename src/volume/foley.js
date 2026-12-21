const enabled={mouse:true,keys:true}
for(const k in enabled)try{enabled[k]=localStorage.getItem('ouden-sfx-'+k)!=='0'}catch{}
export function active(k){return enabled[k]}
export function flip(k){
 enabled[k]=!enabled[k]
 try{localStorage.setItem('ouden-sfx-'+k,enabled[k]?'1':'0')}catch{}
 if(enabled[k])sound(k)
}
const keys=['w','e','r','dot','i','k']
const clips=new Map()
let ac,prior=0
function load(){
 if(!window.AudioContext||ac)return
 try{ac=new AudioContext()}catch{return}
 for(const name of [...keys,'enter','click','down','up']){
  clips.set(name,fetch('sounds/'+name+'.wav').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).catch(()=>null))
 }
}
load()
export async function sound(k,synthetic=false,key=''){
 if(!enabled[k]||document.hidden)return
 load()
 if(!ac)return
 if(ac.state==='suspended'){
  if(synthetic)return
  ac.resume().catch(()=>{})
 }
 const mouse=k==='mouse'
 if(!mouse)prior=(prior+1+Math.floor(Math.random()*(keys.length-1)))%keys.length
 const name=mouse?(key||'click'):(key==='Enter'?'enter':keys[prior])
 const buffer=await clips.get(name)
 if(!buffer||!enabled[k]||document.hidden)return
 const voice=ac.createBufferSource(),gain=ac.createGain()
 voice.buffer=buffer
 gain.gain.value=mouse?.32:key==='Enter'?.36:.245
 voice.connect(gain);gain.connect(ac.destination);voice.start()
}
