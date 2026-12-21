import * as T from 'three'
import {buildRoom} from './room.js'
export function model(canvas,shapes,surface){
 const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 const gl=r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 const soft=!!ext&&/swiftshader|llvmpipe|softpipe|software rasterizer/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
 const screen=new T.Scene(),cam=new T.PerspectiveCamera(33,1,.05,60),ray=new T.Raycaster(),v=new T.Vector2()
 const Y=2.84
 const X=2.295,H=1.69
 function position(u,v){
  let corner=.042*Math.pow(u*v,20)
  return [X*u*(1-.038*v*v-corner),Y+H*v*(1-.043*u*u-corner),.364-.173*u*u-.135*v*v]
 }
 const mesh=new T.PlaneGeometry(1,1,soft?40:80,soft?30:60),attr=mesh.attributes.position
 for(let i=0;i<attr.count;i++)attr.setXYZ(i,...position(attr.getX(i)*2,attr.getY(i)*2))
 mesh.computeVertexNormals()
 const tex=new T.CanvasTexture(surface);tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.flipY=true
 const sprites=shapes.map(({node})=>{
  const map=new T.CanvasTexture(node)
  map.flipY=false;map.premultiplyAlpha=true
  return map
 })
 const tip=new T.Vector2(-999,-999),shape=new T.Vector4()
 const tube=new T.ShaderMaterial({defines:soft?{CRT_SOFTWARE:1}:{},uniforms:{pointerMap:{value:sprites[0]},tip:{value:tip},shape:{value:shape},pic:{value:tex},time:{value:0},effect:{value:1},power:{value:1},res:{value:new T.Vector2()},glint:{value:0}},vertexShader:`
 varying vec2 v;
 void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec2 v;
 uniform sampler2D pic;
 uniform float time,effect,power,glint;
 uniform vec2 res,tip;
 uniform vec4 shape;
 uniform sampler2D pointerMap;
 vec3 phosphor(vec2 uv){
  vec3 base=texture2D(pic,uv).rgb;
  vec2 d=(uv*res-tip)*vec2(1.,-1.);
  if(max(abs(d.x),abs(d.y))>31.) return base;
  vec2 a=tip/res*2.-1.;
  float r=length(a);
  float edge=smoothstep(.55,1.22,r);
  vec2 n=a*vec2(1.,-1.)/max(.001,r);
  d+=n*dot(d,n)*edge*.26;
  vec2 pixel=d*1.72+shape.zw;
  vec2 st=pixel/shape.xy;
  if(min(st.x,st.y)<0.||max(st.x,st.y)>1.) return base;
  vec4 stamp=textureLod(pointerMap,st,.46+edge*1.04);
  return base*(1.-stamp.a)+stamp.rgb;
 }
 float hash(vec2 p){return fract(sin(dot(p,vec2(34.56,65.11)))*34567.303);}
 void main(){
 vec2 a=(v-.5)*2.,u=v;
 float drift=fract(time*.127);
 float kick=effect*smoothstep(.86,.95,drift)*(1.-smoothstep(.95,.995,drift));
 u.x+=.0013*kick*sin(a.y*51.+time*64.);
 float mask=smoothstep(.03,.07,power-abs(a.y)*.87);
 float gap=1./res.x;
 vec3 col=phosphor(u).rgb;
 #ifdef CRT_SOFTWARE
 vec3 left=texture2D(pic,u-vec2(gap,0.)).rgb;
 vec3 right=texture2D(pic,u+vec2(gap,0.)).rgb;
 vec3 glow=(left+right)*.5;
 col=mix(col,vec3(right.r,col.g,left.b),.29)*.97+glow*.13;
 col+=max(glow-.4,0.)*.095;
 #else
 col.r=phosphor(u+vec2(.65*gap,0.)).r;
 col.b=phosphor(u-vec2(.65*gap,0.)).b;
 vec3 glow=(phosphor(u+vec2(gap*2.,0.)).rgb+phosphor(u-vec2(gap*2.,0.)).rgb+phosphor(u+vec2(0.,gap*2.)).rgb+phosphor(u-vec2(0.,gap*2.)).rgb)*.25;
 vec3 bloom=vec3(0.);
 for(int i=0;i<6;i++){
   float phi=float(i)*1.04719755;
   vec2 offset=vec2(cos(phi),sin(phi))*6./res;
   vec3 smp=phosphor(u+offset).rgb;
   bloom+=smp*smp*.1667;
 }
 col=col*.97+glow*.098+bloom*.116;
 col+=max(glow-.4,0.)*.095;
 #endif
 float lines=cos(v.y*res.y*3.14159265);
 float scan=1.-.17*(1.-smoothstep(.45,1.38,fwidth(v.y)*res.y))*(.5+.5*lines);
 vec3 triad=.952+.048*cos(vec3(0.,2.0944,4.1888)+gl_FragCoord.x*2.0944);
 float band=fract(time*.22)*1.6-.3-v.y;
 col*=triad*scan*(1.+effect*(.061*exp(-band*band*145.)-.096*kick*(.7+.3*sin(time*80.))));
 float border=1.-smoothstep(.91,1.025,max(abs(a.x),abs(a.y)));
 col*=.84+.16*border;
 col*=1.075-.128*dot(a,a);
 col+=.027*(hash(floor(gl_FragCoord.xy)+floor(time*13.))-.5);
 col=mix(vec3(.021,.022,.03),col,mask);
 vec2 p=a+vec2(.82+.055*glint,-.79);
 float lens=exp(-6.*dot(p,p))*.08;
 float stripe=abs(p.x+.24*p.y+.24*p.y*p.y);
 lens+=.052*exp(-9.*abs(p.y))*(1.-smoothstep(.065,.11,stripe));
 lens+=.047*exp(-60.*abs(stripe-.145)-7.*abs(p.y));
 col+=vec3(.86,.93,1.)*lens+vec3(.08,.069,.061)*smoothstep(.83,1.,abs(a.y));
 float fres=pow(max(abs(a.x),abs(a.y)),9.);
 vec2 q=a+vec2(.12*glint,-.03*glint);
 float rimLight=exp(-92.*abs(q.y-.906+.084*q.x*q.x))*.095;
 float edgeLight=exp(-65.*abs(q.x+.929-.069*q.y*q.y))*.135;
 float softbox=exp(-9.*dot(q+vec2(.71,-.81),q+vec2(.71,-.81)));
 col+=vec3(.75,.82,1.)*(rimLight+edgeLight)*softbox;
 col+=vec3(.08,.11,.21)*fres*softbox;
 col*=1.-.18*fres;
 float rim=max(abs(a.x),abs(a.y));
 col*=1.-smoothstep(.967,1.,rim);
 gl_FragColor=vec4(col,1.);
 }`})
 const glass=new T.Mesh(mesh,tube)
 screen.add(glass)
 let room=null
 screen.background=new T.Color(0)
 glass.layers.enable(1);glass.renderOrder=201;tube.transparent=true;tube.depthTest=false

 function resize(){
  room?.resize()
  const width=innerWidth,height=innerHeight
  cam.aspect=width/height;cam.updateProjectionMatrix()
  const density=Math.min(2,devicePixelRatio,(soft?720:2250)/Math.max(width,height))
  if(canvas.width!==Math.floor(width*density)||canvas.height!==Math.floor(height*density))r.setDrawingBufferSize(width,height,density)
  const size=tube.uniforms.res.value
  if(size.x!==surface.width||size.y!==surface.height){
   tex.dispose();tex.needsUpdate=true
  }
  size.set(surface.width,surface.height)
 }
 function render(t,x,y,zoom,on,quiet,update,pointer,projectPointer){
  const a=cam.aspect,phone=a<.84
  const elong=phone?Math.min(2.12,1.08/a):1
  const fit=Math.max(10.03*elong,10.25/a)
  const k=Math.tan(cam.fov*Math.PI/360)
  const close=H/k+.229-.046
  const widthAtGlass=(close-.191)*k*a/X*1.008
  const mix=T.MathUtils.lerp
  const tilt=(1-zoom)*(1-zoom)*(phone?.52:1)
  const dist=1/mix(1/fit,1/close,zoom)
  const sy=mix(elong,1,(fit-dist)/(fit-close))
  const scaleX=mix(Math.max(1,Math.min(1.12,a*.75)),widthAtGlass,(fit-dist)/(fit-close))

  cam.position.set((1.45+x*.92)*tilt,Y+(1.67-y*.51)*tilt,dist)
  cam.lookAt(0,Y-.608*tilt*sy,-.02)
  tube.uniforms.time.value=t;tube.uniforms.glint.value=x+1.9*Math.sin(zoom*Math.PI)
  tube.uniforms.effect.value=quiet?0:1
  tube.uniforms.power.value=on
  const fade=T.MathUtils.smoothstep(zoom,.54,.97)
  if(fade<1&&!room)room=buildRoom(r,cam,surface,soft,X,H,Y,position)
  const view=fade===1?screen:room.scene
  if(glass.parent!==view){view.add(glass);room?.invalidate()}
  view.scale.set(scaleX,sy,1);view.position.y=Y*(1-sy)
  if(view===screen)cam.layers.set(1)
  else room.prepare(t,zoom,on,quiet,fade)
  tip.set(-999,-999)
  if(pointer){
   cam.updateMatrixWorld();glass.updateWorldMatrix(true,false)
   const p=pick(pointer.x,pointer.y),kind=projectPointer(p)
   if(kind>=0){
    const {node,sx,sy}=shapes[kind]
    tube.uniforms.pointerMap.value=sprites[kind]
    tip.set(p.x,surface.height-p.y)
    shape.set(node.width,node.height,sx,sy)
   }
  }
  if(update)tex.needsUpdate=true
  r.render(view,cam)
 }
 function pick(x,y){
  const bounds=canvas.getBoundingClientRect()
  ray.setFromCamera(v.set(2*(x-bounds.left)/bounds.width-1,1-2*(y-bounds.top)/bounds.height),cam)
  const buttons=glass.parent===screen?[]:room?.buttons??[]
  const h=ray.intersectObjects([glass,...buttons],false)[0]
  if(!h)return {}
  if(h.object===glass)return {x:h.uv.x*surface.width,y:(1-h.uv.y)*surface.height}
  return {button:buttons.indexOf(h.object)}
 }
 return {resize,render,pick,soft,depress:key=>room?.depress(key),pressMouse:button=>room?.pressMouse(button)}
}
