import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

export function buildRoom(r,cam,surface,soft,X,H,Y,position){
 const s=new T.Scene(),pi=Math.PI
 s.background=new T.Color(0x070810)
 const mat=(color,specular=0x252326,shininess=26)=>new T.MeshPhongMaterial({color,specular,shininess})
 const flat=(color,config={})=>new T.MeshBasicMaterial({color,...config})
 const bone=mat(0xd0c6a9),light=mat(0xe4ddca),mid=mat(0x938a76),dark=mat(0x373432),black=mat(0x13121a,0x080808),front=mat(0xc3b99f)
 const cube=new T.BoxGeometry(),quad=new T.PlaneGeometry()
 function add(g,m,x=0,y=0,z=0,p=s){let o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o}
 function box(w,h,d,m,x,y,z,rad=0,p=s){const o=add(rad?new RoundedBoxGeometry(w,h,d,w<.4?1:3,rad):cube,m,x,y,z,p);if(!rad)o.scale.set(w,h,d);return o}
 function plane(w,h,m,x,y,z,p=s){let o=add(quad,m,x,y,z,p);o.scale.set(w,h,1);return o}
 function cyl(rt,rb,h,m,x,y,z,p=s){return add(new T.CylinderGeometry(rt,rb,h,48),m,x,y,z,p)}
 function group(x,y,z){let a=new T.Group();a.position.set(x,y,z);s.add(a);return a}
 function texture(W,H,fn){let a=document.createElement('canvas');a.width=W;a.height=H;fn(a.getContext('2d'),W,H);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 let seed=127
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const shadowMap=texture(256,256,c=>{let g=c.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'white');g.addColorStop(.33,'#ffffffcd');g.addColorStop(.7,'#ffffff42');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,256,256)})
 function shadow(w,h,x,z,alpha=.84,y=.004){const a=plane(w,h,flat(0x0e080a,{map:shadowMap,transparent:true,opacity:alpha,depthWrite:false}),x,y,z);a.rotation.x=-pi/2;return a}
 const noise=texture(512,512,c=>{let b=c.createImageData(512,512);for(let i=0;i<b.data.length;i+=4){b.data[i]=b.data[i+1]=b.data[i+2]=185+rnd()*70;b.data[i+3]=255}c.putImageData(b,0,0)})
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.repeat.set(3,3)
 for(let m of [front,bone,mid,light]){
  m.shininess=32;m.specular.setHex(0x3e3739)
  m.onBeforeCompile=shader=>{
   shader.uniforms.grainMap={value:noise}
   shader.vertexShader='varying vec3 localPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n localPos=position;')
   shader.fragmentShader='uniform sampler2D grainMap;varying vec3 localPos;\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
     vec2 st=localPos.xy+localPos.z*vec2(.31,.67);
     float grain=texture2D(grainMap,st*.098).r-.71;
     float patina=texture2D(grainMap,st*.014).r-.71;
     float inset=1.-smoothstep(.085,.254,localPos.z);
     float occlusion=1.-.44*inset*step(.22,localPos.y);
     diffuseColor.rgb*=occlusion*(1.+grain*.33+patina*.115);
    `)
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     normal=normalize(normal+.067*vec3(grain,patina,0.));
    `)
  }
 }
 box(5.53,4.52,1.29,bone,0,2.597,-.798,.235)
 box(5.41,4.42,.09,dark,0,2.6,-1.39,.03)
 box(5.44,4.45,1.39,front,0,2.59,-2.116,.245)
 box(4.83,4.13,1.64,mid,0,2.65,-3.38,.36)
 box(5.32,4.29,.34,bone,0,2.59,-.186,.15)
 box(4.31,.27,2.76,dark,0,.255,-1.48,.1)
 box(4.55,.21,2.95,mid,0,.12,-1.45,.085)
 shadow(9,5.4,0,-1.27);shadow(6,2.5,0,-.17)
 for(let i=0;i<18;i++){
  for(let k of [-1,1])box(.012,1.61,.043,dark,k*2.723,3.55,-1.68-i*.05)
 }
 for(let i=-21;i<=21;i++)box(.046,.016,.69,dark,i*.106,4.819,-2.13)
 const roomColor=s.background
 const curtain=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  transparent:true,depthTest:false,depthWrite:false,uniforms:{amount:{value:0}},
  vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'uniform float amount; void main(){gl_FragColor=vec4(0.,0.,0.,amount);}'
 }))
 curtain.frustumCulled=false;curtain.renderOrder=200;s.add(curtain)
 function border(sx,sy,dz,round,offset=0){
  let points=[]
  for(let i=0;i<280;i++){
   let edge=Math.floor(i/70),q=(i%70)/35-1,u=[q,1,-q,-1][edge],v=[-1,q,1,-q][edge]
   const [x,y,z]=position(u,v)
   const k=Math.pow(u*v,24)
   points.push([x*round+(1-round)*(X*u-.072*u*k)+sx*u,y*round+(1-round)*(Y+H*v-.072*v*k)+sy*v+offset,z*round+dz])
  }
  return points
 }
 function ring(from,to,m){
  const pos=[],idx=[]
  for(let i=0;i<280;i++){let j=2*i,k=(j+2)%560;pos.push(...from[i],...to[i]);idx.push(j,j+1,k,k,j+1,k+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();add(g,m)
 }
 let edge=border(-.006,-.006,-.012,1)
 for(let [x,y,z,k,m,offset] of [[.028,.028,.008,1,black],[.055,.052,.025,1,dark],[.093,.09,.13,.6,mid],[.154,.154,.244,.17,front],[.175,.175,.260,.14,front],[.19,.19,.269,.09,front],[.215,.215,.274,.07,bone],[.226,.226,.274,.04,bone],[.363,.455,.261,0,bone,-.23],[.385,.479,.252,0,bone,-.23],[.405,.496,.238,0,bone,-.23],[.42,.51,.22,0,bone,-.23],[.433,.524,.19,0,front,-.23],[.44,.531,.146,0,front,-.23],[.453,.54,-.22,0,front,-.23]]){
  let next=border(x,y,z,k,offset);ring(edge,next,m);edge=next
 }

 const label=texture(680,108,(c,w,h)=>{
 c.clearRect(0,0,w,h);c.fillStyle='#322e2b';c.font='bold 86px sans-serif';c.fillText('ouden',124,82)
 const stripes=['#813948','#ba582d','#cb8826','#398581','#394a69']
 stripes.forEach((v,i)=>{c.fillStyle=v;c.fillRect(10,12+i*16,80,16)})
 c.font='36px monospace';c.fillStyle='#494237';c.fillText('CRT–08',435,80)
 })
 plane(1.46,.232,flat(0x99828e,{map:label,transparent:true}),-1.74,.708,.292)
 for(let i=0;i<17;i++){
  const x=-.505+i*.054
  box(.028,.254,.008,mid,x,.713,.278)
  box(.02,.232,.009,black,x,.718,.283)
 }
 box(5.35,.018,.009,dark,0,.365,.162,.003)
 box(1.05,.014,.025,light,-.073,.56,.272,.004)
 box(.65,.009,.025,mid,1.005,.55,.272,.004)
 const led=flat(0x87ff9b)
 box(.18,.076,.026,dark,1.58,.71,.276,.012);box(.145,.044,.017,led,1.58,.71,.294,.006)
 const power=box(.413,.268,.096,light,2.127,.71,.294,.034)
 box(.5,.35,.049,dark,2.127,.71,.272,.024)
 const stamp=texture(160,160,c=>{c.strokeStyle='#4b453a';c.lineWidth=13;c.beginPath();c.arc(80,84,54,-1.03,4.16);c.stroke();c.fillStyle=c.strokeStyle;c.fillRect(73,13,14,68)})
 plane(.15,.15,flat(0x675572,{map:stamp,transparent:true}),2.127,.71,.346)
 const buttons=[power]
 for(let j=0;j<2;j++){
  const x=.784+j*.293
  box(.248,.227,.03,dark,x,.71,.282,.014)
  const b=box(.205,.175,.064,bone,x,.71,.306,.02);buttons.push(b)
  box(.086,.015,.006,dark,x,.71,.341);if(j)box(.015,.087,.006,dark,x,.71,.341)
 }
 const slate=mat(0x414653,0x444555,22)
 slate.bumpMap=noise;slate.bumpScale=.0006
 box(32,.3,6.84,slate,0,-.15,2.58)
 let farStart=s.children.length
 box(32,.3,13,slate,0,-.15,-.5)
 function defocus(){for(const object of s.children.slice(farStart))object.traverse(o=>o.layers.set(2))}
 const windowTex=texture(2048,1024,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h)
  ;['#050913','#151631','#343353','#66314b','#111323'].forEach((col,i)=>grad.addColorStop(i*.25,col))
  c.fillStyle=grad;c.fillRect(0,0,w,h)
  function bloom(x,y,d,color){
   const g=c.createRadialGradient(x,y,0,x,y,d)
   g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
   c.fillStyle=g;c.fillRect(x-d,y-d,2*d,2*d)
  }
  bloom(440,540,505,'#bf534994');bloom(1480,550,450,'#4d74d476')
  const palette=['#ffd596','#ff8566','#b0c7fb','#b4e6ed','#ed965d','#749ed1']
  for(let layer=0;layer<3;layer++){
   for(let x=-90;x<w;){
    const b=38+rnd()*99,y=380+rnd()*295+layer*90
    c.fillStyle=['#202038','#12152a','#090b19'][layer]
    c.fillRect(x,y,b,h-y);c.fillRect(x+b*.25,y-15,b*.44,18)
    if(rnd()>.58){
     c.fillRect(x+22,y-83,3,83);bloom(x+23,y-83,25,'#fe3740aa')
     c.fillStyle='#ff6761';c.fillRect(x+20,y-87,7,7)
    }
    const hue=palette[Math.floor(rnd()*palette.length)]
    for(let i=8;i<b-9;i+=15)for(let q=y+11;q<h;q+=20){
     if(rnd()<.66)continue
     c.globalAlpha=rnd()*.74+.15;c.fillStyle=rnd()>.73?palette[~~(rnd()*6)]:hue
     c.fillRect(x+i,q,9,10)
    }
    c.globalAlpha=1;x+=b+5
   }
  }
  for(let i=0;i<115;i++){
   const x=rnd()*w,y=465+rnd()*398,r=3+rnd()*10,col=palette[~~(rnd()*6)]
   bloom(x,y,r*3.4,col+'66');c.fillStyle=col+'b6';c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()
  }
  const blurred=document.createElement('canvas');blurred.width=w;blurred.height=h
  const b=blurred.getContext('2d');b.filter='blur(6px)';b.drawImage(c.canvas,0,0);c.drawImage(blurred,0,0)
  c.fillStyle='#04071855';c.fillRect(0,0,w,h)
  for(let j=0;j<1750;j++){
   const x=rnd()*w,y=rnd()*h,r=1.2+Math.pow(rnd(),4)*5
   c.fillStyle='#040a183f';c.beginPath();c.ellipse(x,y,r*.68,r,0,0,2*pi);c.fill()
   c.fillStyle='#e2f6ff42';c.fillRect(x-r*.36,y+r*.48,r*.76,Math.max(1,r*.23))
   if(j%19===0){c.fillStyle='#afcafa17';c.fillRect(x-r*.15,y-r*10,r*.29,r*10)}
  }
 })
 plane(24,12,flat(0xb9c2de,{map:windowTex}),0,3,-6.5)
 const steel=mat(0x141521,0x393042,29)
 for(const x of [-7.1,-4.98,1.4,4.36,7.6])box(.13,14,.32,steel,x,3,-5.73,.014)
 box(28,.18,.38,steel,0,1.42,-5.7,.02)
 box(28,.34,.82,steel,0,.62,-5.5,.04)
 for(let j=0;j<14;j++){
  const slat=box(25,.145,.32,steel,0,4.89+j*.245,-5.29,.013)
  slat.rotation.x=-.31
 }
 for(const x of [-6.6,-4.61,4.85]){box(.013,6,.02,dark,x,6.1,-5.06);box(.055,.175,.057,mid,x,3.06,-5.06,.02)}
 defocus()
 const patch=(x,z,a,b,col,alpha)=>{
  const q=plane(a,b,flat(col,{map:shadowMap,transparent:true,opacity:alpha,depthWrite:false,blending:T.AdditiveBlending}),x,.002,z)
  q.rotation.x=-pi/2
 }
 patch(-4.83,0,3.9,8,0xff805a,.115);patch(4.4,0,4.3,8,0x739aff,.16)
 for(let j=0;j<18;j++)patch((j%2?1:-1)*(2.68+rnd()*3),-.84+rnd(),rnd()*.46+.14,4+rnd()*4,j%2?0xaca5fc:0xff9d64,.026)
 const mousePad=mat(0x211e2b,0x1d1b32,10)
 mousePad.bumpMap=noise;mousePad.bumpScale=.0018
 box(1.63,.036,2.08,mousePad,3.33,.019,1.54,.017)

 const keyboard=group(-.09,.137,1.49);keyboard.rotation.x=.098
 const tray=mat(0x19141c,0x15141c,12)
 box(4.79,.138,1.72,mid,0,-.045,0,.057,keyboard)
 box(4.80,.026,1.72,dark,0,.012,0,.011,keyboard)
 box(4.81,.139,1.736,front,0,.07,0,.046,keyboard)
 box(4.51,.055,1.502,tray,0,.129,-.018,.024,keyboard)
 box(4.46,.026,1.47,black,0,.154,-.018,.011,keyboard)
 shadow(6.7,2.7,-.1,1.53)
 shadow(5.4,1.98,-.085,1.57,.96,.01)
 const rows=[
  [['esc',1],...'1234567890-=', ['delete',2]],
  [['tab',1.5],...'QWERTYUIOP[]',['\\',1.5]],
  [['caps',1.75],..."ASDFGHJKL;'",['return',2.25]],
  [['shift',2.25],...'ZXCVBNM,./',['shift',2.75]],
  [['ctrl',1.25],['alt',1.25],['cmd',1.25],[' ',6.25],['cmd',1.25],['alt',1.25],['fn',1.25],['ctrl',1.25]]
 ]
 const plates=[],print=texture(2048,1024,(ctx,w,h)=>{
  ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h)
  ctx.textAlign='center';ctx.textBaseline='middle'
  rows.forEach((row,i)=>row.forEach((item,j)=>{
   const [label,unit]=Array.isArray(item)?item:[item,1]
   const cx=j*128+64,cy=i*192+96
   const patina=ctx.createRadialGradient(cx+10,cy-7,16,cx,cy,81)
   patina.addColorStop(0,'#78431a06');patina.addColorStop(1,'#56300f40')
   ctx.fillStyle=patina;ctx.fillRect(cx-64,cy-95,128,190)
   ctx.fillStyle='#42230942'
   for(let p=0;p<46;p++)ctx.fillRect(cx+rnd()*124-62,cy+rnd()*178-89,1+rnd()*3,1+rnd()*2)
   ctx.font='bold '+(label.length===1?52:32)+'px sans-serif'
   ctx.fillStyle=label==='esc'?'#ffdab1':'#151217'
   ctx.fillText(label,j*128+64,i*192+92,110)
  }))
 })
 const capMaterial=new T.MeshPhongMaterial({map:print,vertexColors:true,specular:0x474044,shininess:39})
 function keycap(unit,i,j,name){
  const pos=[],uv=[],rgb=[],idx=[]
  const base=(unit*.294-.012)/2,depth=.132
  const color=new T.Color(name==='esc'?0xc23a32:name==='return'?0xb5876b:name.length>1?0x998e7c:0xe6d9bb)
  const steps=10,edges=steps*4
  function vertex(x,y,z,shade,face){
   pos.push(x,y,z)
   const k=shade*(.98+rnd()*.02);rgb.push(color.r*k,color.g*k,color.b*k)
   uv.push(face?(j*128+64+x/(base-.03)*61)/2048:.99,face?1-(i*192+96+z*840)/1024:.99)
  }
  function dish(x){return (name===' '?-.008:.008)*(x/(base-.03))**2}
  const wall=[[0,0,.17],[.009,0,.48],[.022,.008,.68],[.098,.023,.8],[.113,.027,1],[.12,.034,1.13],[.121,.04,1]]
  const loops=[]
  for(let n=0;n<wall.length;n++){
   const [lift,cut,shade]=wall[n],r=base-cut,d=depth-cut
   loops.push(pos.length/3)
   for(let f=0;f<4;f++)for(let q=0;q<steps;q++){
    let p=q/steps*2-1,u=[p,1,-p,-1][f],v=[-1,p,1,-p][f]
    let x=u*r,z=v*d
    if(q===0){x-=u*.008;z-=v*.008}
    vertex(x,lift+dish(x)*(lift/.121),z,shade,false)
   }
   if(n)for(let k=0;k<edges;k++){
    const a=loops[n-1]+k,b=loops[n-1]+(k+1)%edges
    idx.push(a,a+edges,b,b,a+edges,b+edges)
   }
  }
  const start=pos.length/3
  for(let k=0;k<=steps;k++)for(let q=0;q<=steps;q++){
   const x=(q/steps*2-1)*(base-.04),z=(k/steps*2-1)*(depth-.04)
   let a=x,b=z
   if((!k||k===steps)&&(!q||q===steps)){a-=Math.sign(x)*.008;b-=Math.sign(z)*.008}
   vertex(a,.121+dish(a),b,1,true)
   if(k&&q){
    const t=start+k*(steps+1)+q
    idx.push(t-steps-2,t-1,t,t-steps-2,t,t-steps-1)
   }
  }
  const g=new T.BufferGeometry()
  for(const [key,data,size] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])g.setAttribute(key,new T.Float32BufferAttribute(data,size))
  g.setIndex(idx);g.computeVertexNormals();return g
 }
 rows.forEach((row,i)=>{
  let left=-2.205
  row.forEach((item,j)=>{
   const [name,unit]=Array.isArray(item)?item:[item,1]
   const key=add(keycap(unit,i,j,name),capMaterial,left+unit*.147,.165+[.04,.019,.008,.01,.019][i],(i-2)*.287-.018,keyboard)
   key.rotation.x=[.17,.105,.032,-.028,-.078][i];key.userData={rest:key.position.y,name:name.toLowerCase(),time:-1}
   plates.push(key);left+=unit*.294
  })
 })
 function depress(name){
  const code=({backspace:'delete',enter:'return',escape:'esc',control:'ctrl',meta:'cmd'})[name.toLowerCase()]||name.toLowerCase()
  const key=plates.find(k=>k.userData.name===code)
  if(key)key.userData.time=performance.now()
 }

 function cord(points){
  const g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),64,.03,8,false)
  add(g,dark)
 }
 const mouse=group(3.00,.044,1.10)
 mouse.rotation.y=.165
 const shellIvory=mat(0xe4dbba,0x443d32,29),keyIvory=mat(0xf6edd8,0x4c4940,24)
 const skirt=mat(0x70695e,0x191615,19)
 const sections=[
  [-.55,.18,.117],[-.538,.24,.14],[-.49,.292,.155],[-.35,.312,.20],[-.19,.314,.248],
  [-.065,.317,.285],[.06,.338,.317],[.20,.339,.33],[.32,.32,.311],[.425,.259,.256],[.493,.165,.184],[.521,.084,.124],[.529,.01,.095]]
 function slice(z){
  let j=1;while(j<sections.length-1&&sections[j][0]<z)j++
  const [p,r,y]=sections[j-1],[q,R,Y]=sections[j],k=(z-p)/(q-p)
  return [r+(R-r)*k,y+(Y-y)*k]
 }
 const wear=texture(512,512,(ctx,w,h)=>{
  ctx.fillStyle='#fffdf6';ctx.fillRect(0,0,w,h)
  for(let n=0;n<160;n++){
   const x=rnd()*w,y=rnd()*h,r=4+rnd()*53,g=ctx.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,'#78451918');g.addColorStop(1,'#623c1200')
   ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
  }
  ctx.fillStyle='#41290e4d'
  for(let n=0;n<900;n++)ctx.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2)
 })
 shellIvory.map=keyIvory.map=wear
 function skin(mat,fn,nu=28,nv=48){
  const vs=[],ix=[],uvWear=[]
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   uvWear.push(i/nu,j/nv);vs.push(...fn(i/nu,j/nv))
   if(i*j){let k=j*(nu+1)+i;ix.push(k-nu-2,k-1,k,k-nu-2,k,k-nu-1)}
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(ix);g.computeVertexNormals()
  g.setAttribute('uv',new T.Float32BufferAttribute(uvWear,2));mat.side=T.DoubleSide
  return add(g,mat,0,0,0,mouse)
 }
 const crown=(z,u)=>.076+(slice(z)[1]-.076)*Math.pow(Math.max(0,1-Math.pow(Math.abs(u),3.7)),.34)
 function top(i,j){const z=-.55+j*1.079,u=i*2-1;return [slice(z)[0]*u,crown(z,u),z]}
 skin(shellIvory,top,48,80)
 for(const side of [-1,1]){
  skin(skirt,(i,j)=>{const z=-.55+j*1.079;return [side*slice(z)[0]*(1-.079*(1-i)),.012+i*.055,z]},3)
  skin(black,(i,j)=>{let z=-.55+j*1.079;return [side*slice(z)[0]*.997,.066+i*.011,z]},2)
 }
 for(const z of [-.55,.529])skin(shellIvory,(i,j)=>[slice(z)[0]*(2*i-1),.018+(crown(z,2*i-1)-.018)*j,z],36,3)
 const caps=[]
 function button(i,j,side,pad){
  const z=-.521+j*.447,u=side*(.022+i*.864)
  const bevel=Math.min(1,Math.min(i,j,1-i,1-j)*23)
  return [slice(z)[0]*u,crown(z,u)+pad+.008*bevel,z]
 }
 skin(black,(i,j)=>{const z=-.529+j*.465,u=(i*2-1)*.92;return [slice(z)[0]*u,crown(z,u)+.004,z]},44)
 for(const side of [-1,1])caps.push(skin(keyIvory,(i,j)=>button(i,j,side,.010)))
 const wheel=mat(0x474440)
 for(let i=0;i<5;i++)box(.072,.002,.006,wheel,0,.331,.172+i*.012,0,mouse)
 const port=cyl(.043,.029,.138,dark,0,.082,-.596,mouse);port.rotation.x=Math.PI/2
 for(let j=0;j<4;j++)cyl(.042,.042,.013,black,0,.082,-.576-j*.022,mouse).rotation.x=Math.PI/2
 cord([[2.89,.126,.46],[2.86,.084,.27],[2.99,.052,.04],[3.73,.038,-.5],[3.77,.046,-1.23],[2,.06,-1.58]])
 shadow(1.34,1.78,3.01,1.12,.96,.042)
 shadow(.84,1.22,3.01,1.13,.97,.043)
 let pressedAt=-1,which=0
 function pressMouse(button){
  pressedAt=performance.now();which=button===2?1:0
 }

 for(let j=0;j<6;j++){
 const disk=group(-3.85+.22*rnd(),.06+j*.104,.24);disk.rotation.y=-.44+rnd()*.82
 box(1.44,.103,1.45,[dark,green(),mid][j%3],0,0,0,.025,disk)
 box(1.13,.009,.68,light,0,.056,.308,0,disk)
 box(.69,.013,.424,mid,.11,.057,-.49,0,disk)
 box(.16,.014,.29,black,.26,.062,-.48,0,disk)
 for(let i=0;i<3;i++)box(.98,.006,.02,dark,0,.063,.17+i*.12,0,disk)
 }
 function green(){return mat(0x2a4e52)}
 shadow(2.4,2.1,-3.81,.33)
 farStart=s.children.length
 for(const sign of [-1,1]){
 const cab=group(3.83*sign,1.07,-1.97);cab.rotation.y=-.29*sign
 box(1.39,2.14,1.39,mid,0,0,0,.095,cab)
 box(1.24,1.67,.08,dark,0,.14,.7,.038,cab)
 for(const [y,R] of [[.615,.21],[-.184,.485]]){
  for(const [a,z,m] of [[1,.754,black],[.86,.774,dark],[.42,.788,black]])cyl(R*a,R*a,.025,m,0,y,z,cab).rotation.x=pi/2
 }
 for(let j=0;j<32;j++)box(.014,1.63,.012,black,-.584+j*.0375,.14,.81,0,cab)
 cyl(.089,.089,.06,black,.38,-.88,.714,cab).rotation.x=pi/2
 shadow(2.7,2.8,3.83*sign,-1.79)
 }
 defocus()
 s.add(new T.HemisphereLight(0xa5afff,0x7164b0,.055))
 const sideLight=new T.DirectionalLight(0x9caaff,.26)
 sideLight.position.set(3.1,3.8,-1.85);s.add(sideLight)
 const lamp=new T.DirectionalLight(0xc8beff,.069);lamp.position.set(-5,5,3);s.add(lamp)
 const rim=new T.PointLight(0x9489ff,4.7,11);rim.position.set(4,4.25,-2.8);s.add(rim)
 const warm=new T.PointLight(0xff9175,1.79,9);warm.position.set(-4.3,4.38,.8);s.add(warm)
 const spill=new T.PointLight(0xcba6ff,.7,5);spill.position.set(0,2.94,1.11);s.add(spill)
 const glow=new T.Sprite(new T.SpriteMaterial({map:shadowMap,color:0xbb8cff,blending:T.AdditiveBlending,opacity:.05,transparent:true,depthTest:false,depthWrite:false}))
 glow.position.set(0,Y,.42);glow.scale.set(8.7,6.8,1);s.add(glow)
 const bounce=new T.PointLight(0xff709f,.84,4.35);bounce.position.set(-.32,1.25,1.48);s.add(bounce)
 const ledGlow=new T.Sprite(new T.SpriteMaterial({map:shadowMap,color:0x52ff95,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
 ledGlow.position.set(1.58,.71,.37);ledGlow.scale.set(.51,.32,1);s.add(ledGlow)
 s.traverse(o=>{if(o.isLight)o.layers.enable(2)})
 const farRT=new T.WebGLRenderTarget(1,1)
 const passRT=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 farRT.texture.colorSpace=passRT.texture.colorSpace=T.SRGBColorSpace
 const lens=new T.Scene(),lensCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const blur=new T.ShaderMaterial({
  uniforms:{source:{value:null},stepUV:{value:new T.Vector2()}},depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy*2.,0.,1.);}',
  fragmentShader:`varying vec2 coord;
   uniform sampler2D source;
   uniform vec2 stepUV;
   void main(){
    vec4 c=texture2D(source,coord)*.19648255;
    for(int i=1;i<=3;i++){
     float d=i==1?1.411765:i==2?3.294118:5.176471;
     float f=i==1?.29690696:i==2?.0944704:.01038136;
     c+=f*(texture2D(source,coord+stepUV*d)+texture2D(source,coord-stepUV*d));
    }
    gl_FragColor=c;
   }`
 })
 const fs=new T.Mesh(quad,blur);fs.frustumCulled=false;lens.add(fs)
 function background(){
  cam.layers.set(2);s.background=roomColor
  r.setRenderTarget(farRT);r.render(s,cam)
  blur.uniforms.source.value=farRT.texture
  blur.uniforms.stepUV.value.set(1.13/farRT.width,0)
  r.setRenderTarget(passRT);r.render(lens,lensCam)
  blur.uniforms.source.value=passRT.texture
  blur.uniforms.stepUV.value.set(0,1.13/farRT.height)
  r.setRenderTarget(farRT);r.render(lens,lensCam)
  r.setRenderTarget(null);s.background=farRT.texture
 }

 let backgroundValid=false,backgroundAt=-Infinity
 function resize(){
  backgroundValid=false
  const density=(soft?220:360)/Math.max(1,innerWidth,innerHeight)
  for(const target of [farRT,passRT])target.setSize(Math.max(1,Math.round(innerWidth*density)),Math.max(1,Math.round(innerHeight*density)))

 }
 function prepare(t,zoom,on,quiet,fade){
  if(zoom<1)for(const [i,cap] of caps.entries()){
   const dt=(performance.now()-pressedAt)/155
   cap.rotation.x=!quiet&&i===which&&pressedAt>0&&dt>=0&&dt<1?-.024*Math.sin(dt*Math.PI):0
  }
  if(zoom<1)for(const key of plates){
   const p=(performance.now()-key.userData.time)/165
   key.position.y=key.userData.rest-(quiet||key.userData.time<0||p>=1?0:.046*Math.sin(p*Math.PI))
  }
  led.color.set(on>.5?0x87ff9b:0x303c33)
  const sunset=surface.dataset.night==="1"?0:Math.max(0,1-scrollY/(innerHeight*.87))
  const dim=1-(quiet?0:.014*Math.sin(t*5))
  const flux=(.52+.48*sunset)*on*dim
  spill.intensity=flux*.81
  bounce.color.setRGB(.42+.57*sunset,.38-.13*sunset,1-.43*sunset)
  bounce.intensity=flux*.93
  ledGlow.material.opacity=.53*on
  glow.material.opacity=.05*flux*(1-zoom)
  curtain.visible=fade>0&&fade<1
  curtain.material.uniforms.amount.value=fade
  if(!soft||!backgroundValid||t<backgroundAt||t-backgroundAt>=1/24){
   background();backgroundAt=t;backgroundValid=true
  }
  cam.layers.set(0)
 }
 function invalidate(){backgroundValid=false}
 resize()
 return {scene:s,resize,prepare,invalidate,buttons,depress,pressMouse}
}
