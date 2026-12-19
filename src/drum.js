import { trainFrames } from './assets/quiet'

const tau = 2 * Math.PI
const { sin, cos } = Math
const clamp = x => Math.max(0, Math.min(1, x))

function observe(element, Observer, callback, signal) {
  const observer = new Observer(callback)
  observer.observe(element)
  signal.addEventListener('abort', () => observer.disconnect(), { once: true })
}

function rendererFor(T, signal) {
  const canvas = document.createElement('canvas')
  const options = { alpha: true, antialias: true, powerPreference: 'low-power' }
  const context = canvas.getContext('webgl2', options)
  if (!context) return null
  const renderer = new T.WebGLRenderer({ canvas, context, ...options })
  canvas.setAttribute('aria-hidden', 'true')
  signal.addEventListener('abort', () => {
    canvas.remove()
    renderer.dispose()
    renderer.forceContextLoss()
  }, { once: true })
  return renderer
}

function disposeScene(scene) {
  const materials = new Set()
  scene.traverse(object => {
    object.geometry?.dispose()
    const value = object.material
    if (value) for (const material of Array.isArray(value) ? value : [value]) materials.add(material)
  })
  for (const material of materials) material.dispose()
}

let knotStart=null
function mountTitle(stage, signal) {
  const cover=stage.querySelector('.cover'), title=cover?.querySelector('h1')
  if(!title)return
  const node=document.createElement('canvas'), stamp=document.createElement('canvas')
  const g=node.getContext('2d'), ink=stamp.getContext('2d')
  if(!g||!ink)return
  node.className='flight';node.setAttribute('aria-hidden','true')
  title.after(node)
  const film=cover.querySelector('.film'), art=cover.querySelector('.cover-art')
  const ease=x=>clamp(x)**2*(3-2*clamp(x))
  let last=-1,frame=0,w=0,h=0,ratio=1
  function draw(){
    frame=0
    const t=clamp(Number(stage.dataset.travel||0))
    if(t===last||!w||!h||document.hidden)return
    last=t
    g.setTransform(ratio,0,0,ratio,0,0)
    g.clearRect(0,0,w,h)

    const stretch=ease(t/.299)
    const bend=ease((t-.105)/.238)
    const restWidth=w*(w<800?.89:.74)
    const width=restWidth+(w*.942-restWidth)*stretch
    const step=1/ratio


    const lift=ease((t-.378)/.208)
    const pull=ease((t-.538)/.20)
    const center=w*(.5-(w<800?.32:.225)*pull)
    const startHeight=Math.min(restWidth*.337,h*.53)
    const half=startHeight*.5*(1-stretch)+h*.64*stretch
    const descent=.37*clamp(t/.39)+.63*ease(t/.39)
    const mid=h*(.5-.18*descent-1.10*lift)
    const focus=.5+.16*descent
    const depth=.225
    const map=r=>(1-bend)*(.5+.5*r)+bend*(focus+depth*r/Math.sqrt(Math.max(.0001,1-r*r)))
    const z=(1-focus)/depth
    const foot=mid+half*z/Math.sqrt(1+z*z)

    const thread=ease((t-.325)/.135)
    const exit=ease((t-.418)/.145)
    if(art)art.style.transform='translateY('+(8-17*(.42*clamp(t/.51)+.58*ease(t/.51)))+'%) scale(1.23)'
    const band=Math.min(w*.104,h*.115)
    const join=ease((t-.24)/.145)
    const length=Math.min(h*.175,w*.21)*join
    const end=foot+length
    const start=foot-.062*h
    const rootWidth=band*.93
    const source=v=>{
      const u=clamp((v-start)/(end-start))
      return (v-length*u*(.78+.22*u)-mid)/half
    }
    const lipLeft=[],lipRight=[]
    const bottom=bend<1?mid+half+length:end
    const finalRow=Math.round(bottom*ratio)
    for(let row=Math.max(0,Math.ceil((mid-half)*ratio));row<Math.min(node.height,finalRow);row++){
      const v=row/ratio
      const u=clamp((v-start)/(end-start))
      const r=source(v)
      const a=u>.88?Math.min(1,map(r)):map(r)
      if(a<0||a>1)continue
      const curve=Math.sqrt(Math.max(0,1-r*r))
      const neck=ease(a/.145)*ease((1-a)/.10)
      const span=(1-bend)+bend*curve*(.012+.988*neck)
      const base=width*span*(1-.46*pull)
      const taper=join*ease(u)
      const ww=Math.max(.4,base*(1-taper)+rootWidth*taper)
      const sy=(.035*bend+a*(1-.07*bend))*stamp.height
      const sh=Math.max(.6,(map(source(v+step))-a)*(1-.07*bend)*stamp.height)
      const solid=join*ease((u-.56)/.44)
      const alpha=(1-exit)*(1-.24*bend*(1-curve))
      g.globalAlpha=alpha*(1-solid)
      g.drawImage(stamp,0,sy,stamp.width,sh,center-ww/2,v,ww,step)
      if(u>.54&&thread>0){
        lipLeft.push([center-ww*.5,v])
        lipRight.push([center+ww*.5,v])
      }
    }
    if(thread>0){
      const merge=ease((t-.552)/.112)
      const X=knotStart?.x??w*.68,Y=knotStart?.y??h*.57
      const x=center+(X-center+(knotStart?.tx??1)*1.1)*merge
      const y=h*1.14+(Y-h*1.14+(knotStart?.ty??0)*1.1)*merge
      const tail=ease((t-.686)/.132)
      const widthIn=Math.max(9,Math.min(w,h)*.068)
      const root=Math.max(-h*.17,finalRow/ratio)
      const reach=(y-root)/3
      const bx=center, by=root+reach*(1-merge)+(h-root)*.68*merge
      const handle=Math.min(w*.16,h*.23)
      const cx=x-handle*(knotStart?.tx??1)*merge
      const cy=y-reach*(1-merge)-handle*(knotStart?.ty??0)*merge
      const flip=(knotStart?.ny??1)<0?-1:1
      const left=lipLeft.slice(),right=lipRight.slice()
      for(let j=0;j<=96;j++){
        const s=tail+(1-tail)*j/96,u=1-s
        const px=u**3*center+3*u*u*s*bx+3*u*s*s*cx+s**3*x
        const py=u**3*root+3*u*u*s*by+3*u*s*s*cy+s**3*y
        const dx=u*u*(bx-center)+2*u*s*(cx-bx)+s*s*(x-cx)
        const sy=u*u*(by-root)+2*u*s*(cy-by)+s*s*(y-cy)
        const taper=ease(s)*(1-merge)+s*merge
        const radius=(rootWidth+(widthIn-rootWidth)*taper)*.5/Math.max(.001,Math.hypot(dx,sy))
        const weight=knotStart?merge*ease((s-.55)/.45):0
        const nx=-radius*sy*(1-weight)+weight*flip*(knotStart?.nx??0)
        const ny=radius*dx*(1-weight)+weight*flip*(knotStart?.ny??0)
        left.push([px+nx,py+ny]);right.push([px-nx,py-ny])
      }
      g.globalAlpha=thread*(1-ease((t-.755)/.065))
      const brighten=ease((t-.55)/.114)
      let wash=g.createLinearGradient(0,root,0,root+h*.58)
      const startAlpha=.68+.32*brighten
      if(lipLeft.length && root>0){
        const d=(end-start)*.44
        const base=root-d
        wash=g.createLinearGradient(0,base,0,root+h*.58)
        for(let i=0;i<10;i++){
          wash.addColorStop(i*.1*d/(d+h*.58),'rgba(251,248,237,'+startAlpha*ease(i*.1)+')')
        }
        wash.addColorStop(d/(d+h*.58),'rgba(251,248,237,'+startAlpha+')')
      }else wash.addColorStop(0,'rgba(251,248,237,'+startAlpha+')')
      wash.addColorStop(.51,'rgba(251,248,237,'+(.78+.22*brighten)+')')
      wash.addColorStop(1,'rgba(251,248,237,'+(.82+.18*brighten)+')')
      g.fillStyle=wash;g.beginPath()
      for(const pt of left.concat(right.reverse()))g.lineTo(...pt)
      g.closePath();g.fill()
    }
    cover.style.setProperty('--sail',String(t))
    if(film){
      film.style.setProperty('opacity',String(1-ease(t/.045)),'important')
      film.style.visibility=t>=.045?'hidden':''
    }
    title.style.opacity='0'
  }
  const wake=()=>{if(!frame)frame=requestAnimationFrame(draw)}
  function resize(){
    w=cover.clientWidth;h=cover.clientHeight
    if(!w||!h)return
    ratio=Math.min(1.7,devicePixelRatio,2400/w)
    node.width=Math.round(w*ratio);node.height=Math.round(h*ratio)
    stamp.width=Math.ceil(w*ratio);stamp.height=Math.ceil(Math.min(w*.5,h)*ratio)
    ink.font='700 340px "Nimbus Sans Narrow", "Barlow Condensed", sans-serif'
    ink.letterSpacing='-14px'
    const m=ink.measureText('OUDEN')
    ink.scale(stamp.width/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight+4),stamp.height/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent+4))
    ink.fillStyle='#fbf8ed';ink.fillText('OUDEN',m.actualBoundingBoxLeft+2,m.actualBoundingBoxAscent+2)
    last=-1;wake()
  }
  stage.classList.add('sailing')
  observe(cover,ResizeObserver,resize,signal)
  window.addEventListener('flight',wake,{signal})
  window.addEventListener('knot-start',()=>{last=-1;cancelAnimationFrame(frame);draw()},{signal})
  document.addEventListener('visibilitychange',wake,{signal})
  signal.addEventListener('abort',()=>{
    cancelAnimationFrame(frame)
    node.remove()
    stage.classList.remove('sailing')
    cover.style.removeProperty('--sail')
    art?.style.removeProperty('transform')
    film?.style.removeProperty('opacity')
    film?.style.removeProperty('visibility')
    title.style.removeProperty('opacity')
  },{once:true})
  document.fonts.ready.then(()=>{if(!signal.aborted)resize()})
  resize()
}

function typeset(c, x) {
  c.save()
  c.font = '700 340px "Nimbus Sans Narrow"'
  const m = c.measureText('OUDEN')
  c.translate(x + 28, 74)
  c.scale(968 / Math.max(1, m.actualBoundingBoxLeft + m.actualBoundingBoxRight), 364 / Math.max(1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent))
  c.fillStyle = x===0?'#f8f5ec':'#12120e'
  c.fillText('OUDEN', m.actualBoundingBoxLeft, m.actualBoundingBoxAscent)
  c.restore()
}

async function makeFilm(T, signal) {
  const positions = [2, 6]
  const photos = await Promise.all(positions.map(async i => {
    const image = new Image()
    image.src = trainFrames[i]
    await image.decode()
    return image
  }))
  await document.fonts.load('700 340px "Nimbus Sans Narrow"')
  if (signal.aborted) return null
  const canvas = document.createElement('canvas')
  canvas.width = 4096; canvas.height = 512
  const c = canvas.getContext('2d')
  if (!c) return null
  c.fillStyle = '#171612'
  c.fillRect(0, 0, 4096, 512)
  for (let i = 0; i < 8; i++) {
    const x = i * 512
    if (i % 4 === 0) {
      c.fillStyle = i ? '#ede7d8' : getComputedStyle(document.documentElement).getPropertyValue('--wine').trim()
      c.fillRect(x, 54, 1024, 404)
      typeset(c, x)
    } else if (i % 4 === 2) {
      c.drawImage(photos[i === 2 ? 0 : 1], x + 6, 54, 1012, 404)
    }
    for (let j = 0; j < 8; j++) for (const y of [14, 471]) c.clearRect(x + 14 + j * 64, y, 34, 25)
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  return map
}

async function mountFilm(T, identity, signal) {
  const host = identity.querySelector('.reel'), button = host?.querySelector('button')
  if (!button) return
  const renderer = rendererFor(T, signal)
  if (!renderer) return
  const map = await makeFilm(T, signal)
  if (!map || signal.aborted) { map?.dispose(); return }
  const segments = 380, scene = new T.Scene(), camera = new T.PerspectiveCamera(36, 1, .1, 100)
  const geometry = new T.PlaneGeometry(1, 1, 1, segments)
  const material = new T.MeshStandardMaterial({ map, side: T.DoubleSide, roughness: .65, alphaTest: .55 })
  const mesh = new T.Mesh(geometry, material)
  mesh.frustumCulled = false
  const light = new T.DirectionalLight(0xfffaf3, 2.4)
  light.position.set(-2, 4, 4)
  scene.add(mesh, light, new T.AmbientLight(0xfffaff, 1.35))
  const node = renderer.domElement
  const p = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), normal = new T.Vector3(), front = new T.Vector3(0, 0, 1)
  const point = (vec, t) => vec.set(sin(t) + 2 * sin(2 * t), cos(t) - 2 * cos(2 * t), -1.22 * sin(3 * t))
  for (let i = 0; i <= segments; i++) {
    const t = tau * (i / segments + .007)
    point(p, t)
    point(a, t + .001).sub(point(b, t - .001)).normalize()
    normal.crossVectors(a, front).normalize().applyAxisAngle(a, .77 * cos(3 * t + .4))
    for (let j = 0; j < 2; j++) {
      b.copy(p).addScaledVector(normal, (j - .5) * 1.21)
      geometry.attributes.position.setXYZ(i * 2 + j, b.x, b.y, b.z)
      geometry.attributes.uv.setXY(i * 2 + j, i / segments * 3, j)
    }
  }
  geometry.computeVertexNormals()
  const original=geometry.attributes.position.array.slice()
  const smooth=v=>clamp(v)**2*(3-2*clamp(v))
  const joint=new T.Vector3()
  let previousWidth=-1
  const head=document.querySelector('.voyage')
  host.append(node); host.classList.add('loaded')
  let frame = 0, active = false, lost = false, drag = false, start = 0, startY = 0, spin = 0, tilt = 0, clock = 0, previous = 0, paused = false
  const render = now => {
    frame = 0
    if (!active || lost || document.hidden) return
    const dt = Math.max(0, Math.min(50, now - previous)); previous = now
    if (!paused && !drag) clock += dt * .001
    const scroll = Number(identity.dataset.travel || 0)
    map.offset.x = -clock * .081 + scroll * .9 + spin * .32
    const approach = scroll * (1.52 - .52 * scroll)
    mesh.position.set(0, .2, 3.8 * approach)
    mesh.rotation.set(.21 + tilt + .12 * scroll, spin + 2.85 * scroll + .28 * sin(clock * .5), .32 + .26 * scroll + .12 * cos(clock * .48))
    mesh.scale.setScalar(Math.min(1, camera.aspect) * .80)
    const joining=identity.dataset.depth==='back'
    const progress=joining?Number(head.dataset.travel||0):1
    const length=smooth((progress-.662)/.198)
    const breadth=smooth((progress-.655)/.211)
    geometry.setDrawRange(0,6*Math.round(length*segments))
    if(previousWidth!==breadth){
      previousWidth=breadth
      const coords=geometry.attributes.position
      for(let j=0;j<=segments;j++){
        const spread=.52+.48*breadth*(.15+.85*smooth(j/42+3*(breadth-.68)))
        for(let k=0;k<3;k++){
          const idx=6*j+k,mid=(original[idx]+original[idx+3])/2
          coords.array[idx]=mid+(original[idx]-mid)*spread
          coords.array[idx+3]=mid+(original[idx+3]-mid)*spread
        }
      }
      coords.needsUpdate=true
      const reveal=smooth((breadth-.38)/.62)
      material.color.setScalar(reveal)
      material.emissive.setRGB(.965*(1-reveal),.94*(1-reveal),.847*(1-reveal))
      material.alphaTest=breadth>.63?.55:0
    }
    renderer.render(scene, camera)
    if(joining && progress>.4 && progress<.83){
      const rect=node.getBoundingClientRect()
      const edge=i=>{
        joint.fromBufferAttribute(geometry.attributes.position,i).applyMatrix4(mesh.matrixWorld).project(camera)
        return {x:rect.left+(joint.x+1)*rect.width/2,y:rect.top+(1-joint.y)*rect.height/2}
      }
      const l=edge(0),r=edge(1),next=edge(2),far=edge(3)
      const x=(l.x+r.x)/2,y=(l.y+r.y)/2
      const dx=(next.x+far.x)/2-x,dy=(next.y+far.y)/2-y
      const norm=Math.max(.001,Math.hypot(dx,dy))
      knotStart={x,y,tx:dx/norm,ty:dy/norm,nx:(l.x-r.x)/2,ny:(l.y-r.y)/2}
      window.dispatchEvent(new Event('knot-start'))
    }
    if (!paused && !drag) wake()
  }
  const wake = () => { if (active && !lost && !document.hidden && !frame) frame = requestAnimationFrame(render) }
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(1.7, devicePixelRatio, 2400 / w))
    renderer.setSize(w, h, false)
    camera.aspect = w / h; camera.position.z = 12; camera.fov = 2 * Math.atan(3.5 / 12) * 180 / Math.PI
    camera.updateProjectionMatrix()
    wake()
  }
  observe(host, ResizeObserver, resize, signal)
  observe(host, IntersectionObserver, ([e]) => { active = e.isIntersecting; wake() }, signal)
  node.addEventListener('pointerdown', e => {
    drag = true; start = e.clientX; startY = e.clientY; node.setPointerCapture(e.pointerId)
  }, { signal })
  node.addEventListener('pointermove', e => {
    if (!drag) return
    spin += (e.clientX - start) * .011
    tilt = Math.min(.85, Math.max(-.85, tilt + (e.clientY - startY) * .009))
    start = e.clientX; startY = e.clientY
    wake()
  }, { signal })
  node.addEventListener('lostpointercapture', () => { drag = false; wake() }, { signal })
  button.addEventListener('click', () => {
    paused = !paused; button.textContent = paused ? 'Play' : 'Pause'; wake()
  }, { signal })
  window.addEventListener('flight', wake, { passive: true, signal })
  document.addEventListener('visibilitychange', wake, { signal })
  node.addEventListener('webglcontextlost', () => { lost = true; host.classList.remove('loaded') }, { signal })
  node.addEventListener('webglcontextrestored', () => { lost = false; host.classList.add('loaded'); resize() }, { signal })
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame); host.classList.remove('loaded'); button.textContent = 'Pause'
    map.dispose(); disposeScene(scene)
  }, { once: true })
  resize()
}

const reduce = matchMedia('(prefers-reduced-motion: reduce)')
let owner
function start() {
  owner?.abort()
  if (reduce.matches) return
  owner = new AbortController()
  const { signal } = owner
  const enhance = (el, mount) => {
    if (!el) return
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting || signal.aborted) return
      observer.disconnect()
      try {
        const T = await import('./drum-three.js')
        if (!signal.aborted) await mount(T, el, signal)
      } catch {
        el.classList.remove('sailing', 'loaded')
      }
    })
    observer.observe(el)
    signal.addEventListener('abort', () => observer.disconnect(), { once: true })
  }
  const first=document.querySelector('.voyage')
  if(first)mountTitle(first,signal)
  enhance(document.querySelector('.identity'), mountFilm)
  const archive = document.querySelector('.file-scene')
  if (archive) {
    const unfold = () => {
      const v = clamp((archive.getBoundingClientRect().top / innerHeight - .18) / .8)
      archive.style.setProperty('--tilt', (-42 * v) + 'deg')
      archive.style.setProperty('--fan', (v * 2.7) + 'deg')
    }
    window.addEventListener('scroll', unfold, { passive: true, signal }); unfold()
    archive.addEventListener('pointermove', event => archive.style.setProperty('--shine', (event.clientX / innerWidth * 100) + '%'), { signal })
  }
  const stack = document.querySelector('#stack .qe-cutaway')
  stack?.addEventListener('pointermove', event => {
    const rect = stack.getBoundingClientRect()
    if (rect.width) stack.style.setProperty('--look', ((event.clientX - rect.left) / rect.width - .5) * 68 + 'deg')
  }, { signal })
}
start()
reduce.addEventListener('change', start)
if (import.meta.hot) import.meta.hot.dispose(() => { owner?.abort(); reduce.removeEventListener('change', start) })
