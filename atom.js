// ATOMZ mark. The original silhouette is encoded in quarter-pixel contour coordinates.
const PI=Math.PI, sin=Math.sin, cos=Math.cos;
const rotX=a=>[1,0,0,0,cos(a),sin(a),0,-sin(a),cos(a)];
const rotY=a=>[cos(a),0,-sin(a),0,1,0,sin(a),0,cos(a)];
const rotZ=a=>[cos(a),sin(a),0,-sin(a),cos(a),0,0,0,1];
function transform(m,v){
 return [m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]]
}
function product(a,b){return [...transform(a,b.slice(0,3)),...transform(a,b.slice(3,6)),...transform(a,b.slice(6))]}
const orient=(x,y,z)=>product(rotZ(z),product(rotX(x),rotY(y)))
function mark(data) {
 const v=[],f=[];let k=1;
 // Cross section of the polished face, edge bevels and recessed seam.
 const profile=[
  [-.71,30,0,1],[-.29,29.7,.42,.91],[.07,28.9,.81,.59],[.28,27.5,.98,.2],[.29,26,1,0],
  [.29,-26,1,0],[.28,-27.5,.98,-.2],[.07,-28.9,.81,-.59],[-.29,-29.7,.42,-.91],[-.71,-30,0,-1]];
 for(let part=0;part<data[0];part++){
  const n=data[k++],len=data[k++],start=v.length/6,back=start+(profile.length-1)*n;
  for(let j=0;j<profile.length;j++){
   let [p,z,r,d]=profile[j];
   for(let i=0;i<n;i++){
    const a=k+i*5, x=data[a]/4, y=data[a+1]/4, nx=data[a+2]/1024,ny=data[a+3]/1024,w=data[a+4]/256;
    v.push(x+p*nx*w,y+p*ny*w,z*1.22,r*nx,r*ny,d);
    if(j){let s=start+j*n+i,t=s+(i===n-1?1-n:1);f.push(s,s-n,t,t,t-n,s-n)}
   }
  }
  k+=5*n;
  for(let i=0;i<len;i++)f.push(start+data[k+i])
  for(let i=len-1;i>=0;i--)f.push(back+data[k+i])
  k+=len;
 }
 return {v,f}
}
const vertex=`
attribute vec3 point;
attribute vec3 normal;
uniform mat3 rot;
varying vec3 N;
varying vec3 P;
varying vec3 O;
void main(){
  N=rot*normal;
  O=point;
  P=rot*point;
  gl_Position=vec4(P.x/372.,P.y/310.,-P.z/650.,1.-P.z/2100.);
}`
const fragment=`
precision highp float;
varying vec3 N;
varying vec3 P;
varying vec3 O;
uniform sampler2D bevelMap;
uniform mat3 rot;
float band(float q,float t,float s){return 1.-smoothstep(0.,s,abs(q-t));}
vec3 env(vec3 r){
  float t=r.y+.21*r.x-.075*r.z;
  vec3 dark=vec3(.09,.044,.027);
  vec3 warm=vec3(1.,.36,.066);
  vec3 c=mix(dark, vec3(.57,.52,.49),smoothstep(-.05,.73,t));
  c+=vec3(.9,.96,1.)*(band(t,.54,.12)+band(t,.71,.031));
  c+=warm*(.74*band(t,-.46,.39)+band(t,-.2,.05)+band(t,.02,.036));
  c+=vec3(1.,.9,.78)*band(r.x-.22*r.y,.67,.14);
  return c;
}
void main(){
  vec3 n=normalize(N);
  vec3 V=normalize(vec3(-P.xy,2100.-P.z));
  float z=abs(O.z);
  float front=smoothstep(31.4,36.35,z);
  vec2 tx=vec2(.5)+vec2(O.x+.5,.5-O.y)/vec2(612.,428.);
  vec2 u=1./vec2(612.,428.);
  float edge=texture2D(bevelMap,tx).r*42.5-7.;
  vec2 grad=vec2(texture2D(bevelMap,tx+vec2(u.x,0.)).r-texture2D(bevelMap,tx-vec2(u.x,0.)).r,
  texture2D(bevelMap,tx-vec2(0.,u.y)).r-texture2D(bevelMap,tx+vec2(0.,u.y)).r);
  float rim=1.-smoothstep(.0,8.,edge);
  n=normalize(n-rot*vec3(grad,0.)*(2.+8.*rim)*front);
  vec3 r=reflect(-V,n);
  float f=1.-max(0.,dot(n,V));float grazing=f*f;
  float a=P.x*.0017+P.y*.0009+r.x+.18*r.y;
  float t=P.y*.0019+P.x*.00052+r.y;
  vec3 reflection=env(r);
  vec3 c=mix(vec3(.54,.041,.006), vec3(1.,.44,.013), .19+.79*smoothstep(-.22,.65,t-.2*a));
  c+=vec3(.28,.12,.018)*band(a,-.8,.43)+vec3(.36,.126,.04)*band(t,-.19,.21);
  c+=vec3(.48,.46,.41)*band(a+t*.32,-1.,.16)+vec3(.13,.1,.06)*band(a+t*.32,-.79,.055);
  c+=vec3(.35,.21,.12)*band(a+t*.24,.13,.048);
  c+=vec3(.13,.12,.06)*band(t,.4,.12);
  c=mix(c,reflection,clamp(.075+.6*grazing+.52*rim,0.,.98));
  c+=vec3(.82,.64,.39)*band(edge,2.25,1.32);
  c+=vec3(.47,.23,.044)*band(edge,.1,1.3);
  vec3 side=mix(vec3(.11,.03,.008),vec3(.7,.176,.013),smoothstep(-1.,1.,n.y-.4*n.x));
  side+=reflection*.22;
  side*=.63+.26*smoothstep(-.1,26.,z);
  side+=band(z,28.,1.8)*vec3(1.,.57,.18);
  side+=band(z,32.75,2.1)*vec3(.6,.57,.52);
  side+=band(O.z,-4.,3.)*vec3(.99,.33,.047);
  side+=band(z,20.,1.)*vec3(.75,.45,.28);
  side+=grazing*reflection*.78;
  vec3 color=mix(side,c,front)+band(z,35.6,.7)*vec3(.83,.73,.65);
  gl_FragColor=vec4(color,1.);
}`
// Redraw on interaction. One indexed mesh, one pass, no per-frame texture uploads.
function createRenderer(gl,geometry,bevel){
 const program=gl.createProgram()
 for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const item=gl.createShader(kind)
  gl.shaderSource(item,source);gl.compileShader(item);gl.attachShader(program,item);gl.deleteShader(item)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(geometry.v),gl.STATIC_DRAW)
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(geometry.f),gl.STATIC_DRAW)
 for(const [name,offset] of [['point',0],['normal',12]]){
  const at=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(at)
  gl.vertexAttribPointer(at,3,gl.FLOAT,false,24,offset)
 }
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.LINEAR)
 for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bevel)
 gl.clearColor(0,0,0,0)
 gl.enable(gl.DEPTH_TEST)
 const rot=gl.getUniformLocation(program,'rot')
 const count=geometry.f.length
 return m=>{
  gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniformMatrix3fv(rot,false,m)
  gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)
 }
}
const stage=document.querySelector('.object10'),canvas=stage.querySelector('canvas')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const home=document.querySelector('[data-view=home]')
const title=home.querySelector('.headline10'),sky=home.querySelector('.sky10'),hero=home.querySelector('.horizon10')
const compact=navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4||navigator.connection?.saveData
const clamp=(a,b=0,c=1)=>Math.max(b,Math.min(c,a))
let mounted=false,renderer,projection,visible=false,job=0,t0=0,previous=0,spin=0,turn=0,tilt=0,lean=0,targetTilt=0,targetLean=0,drag=null,height=innerHeight
let lastP=-1,pull=0,touchY=null
function measure(){
 if(!home.hidden){
  height=hero.clientHeight||innerHeight
  const w=stage.clientWidth
  if(w>0){
   const px=Math.round(Math.min(compact?640:980,w*Math.min(2,devicePixelRatio||1))/6)*6
   if(canvas.width!==px){canvas.width=px;canvas.height=px*5/6}
   projection?.resize()
  }
  lastP=-1
  request()
 }
}
function request(){
 if(!job&&!document.hidden&&!home.hidden&&visible)job=requestAnimationFrame(draw)
}
function draw(now){
 job=0
 if(!visible||home.hidden||document.hidden)return
 const p=motion.matches?0:clamp(home.scrollTop/height)

 if(p!==lastP){
  lastP=p
  sky.style.transform='translate3d(0,'+(-p*9)+'%,0) scale('+(1+.11*p)+')'
  title.style.transform='translate3d(0,'+(-p*44)+'%,0)'
  title.style.opacity=1-clamp((p-.15)/.4)
  title.inert=p>.5
  stage.style.transform='translate3d(0,'+(-p*14)+'%,0) scale('+(1+Math.sin(p*3.15)*.16)+')'
  stage.style.opacity=1-clamp((p-.53)*3.5)
  document.body.classList.toggle('away',p>.12)
 }
 if(!renderer||p>.83)return
 const dt=clamp(now-previous,8,38);previous=now
 const push=motion.matches?1:1-Math.exp(-dt/(drag?29:88))
 spin+=(turn-spin)*push;tilt+=(targetTilt-tilt)*push;lean+=(targetLean-lean)*push
 const easeIn=t0===0||motion.matches?1:clamp((now-t0)/1170)
 const entry=(1-easeIn)**3
 if(touchY===null&&pull){
  pull*=Math.exp(-dt/95)
  if(pull<.001)pull=0
  else request()
 }
 const sweep=6.28*p
 const y=-.29+spin+lean+sweep-.26*sin(sweep*2)-1.08*entry-pull*2.3
 const x=-.14+tilt+.54*sin(p*4.65)+.34*entry-.43*pull
 const roll=.045-.31*sin(p*PI)+.12*entry
 renderer(orient(x,y,roll))
 stage.classList.add('online')
 if(easeIn<1||Math.abs(turn-spin)+Math.abs(targetTilt-tilt)+Math.abs(targetLean-lean)>.001)request()
}
function release(e){
 if(!drag)return
 const moved=Math.abs(e.clientX-drag.x)
 if(e.type==='pointerup'&&moved<6&&Math.abs(e.clientY-drag.y)<8)turn+=motion.matches?.38:2*PI
 if(!motion.matches)turn=Math.round(turn/(2*PI))*2*PI
 targetLean=targetTilt=0;drag=null;request()
}
stage.onpointerdown=e=>{
 if(!e.isPrimary)return
 stage.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,a:spin,width:stage.clientWidth}
}
stage.onpointermove=e=>{
 if(drag&&e.isPrimary){
  turn=drag.a+(e.clientX-drag.x)*8/drag.width
  targetTilt=clamp((e.clientY-drag.y)*3/drag.width,-1,1);request()
 }else if(e.pointerType==='mouse'&&!motion.matches){
  targetLean=(e.offsetX/stage.clientWidth-.5)*.82;targetTilt=(e.offsetY/stage.clientHeight-.5)*.47;request()
 }
}
stage.onpointerup=stage.onpointercancel=release
stage.onpointerleave=()=>{if(!drag){targetLean=targetTilt=0;request()}}
stage.onkeydown=e=>{
 if(['ArrowRight','ArrowLeft','Enter',' '].includes(e.key)){
  e.preventDefault()
  turn+=e.key==='ArrowRight'?.34:e.key==='ArrowLeft'?-.34:motion.matches?.46:2*PI
  request()
 }
}
// Let Safari own vertical scrolling. Respond to a pull even above the first pixel.
home.addEventListener('touchstart',e=>{
 touchY=!motion.matches&&home.scrollTop<=0&&e.touches.length===1?e.touches[0].clientY:null
},{passive:true})
home.addEventListener('touchmove',e=>{
 if(touchY===null)return
 const distance=e.touches[0].clientY-touchY
 pull=home.scrollTop>0?0:clamp(distance/(height*.44))
 request()
},{passive:true})
for(const event of ['touchend','touchcancel'])home.addEventListener(event,()=>{
 touchY=null;if(pull)request()
},{passive:true})
home.addEventListener('scroll',request,{passive:true})
motion.addEventListener('change',request)
document.addEventListener('visibilitychange',request)
new ResizeObserver(measure).observe(hero)
async function start(){
 if(mounted)return
 mounted=true
 const bytes=fetch('assets/mark.bin').then(r=>r.arrayBuffer())
 async function software(){
  if(projection)return
  try{
   const {makeCanvas}=await import('./projection.js')
   projection=await makeCanvas(stage,bytes)
   canvas.hidden=true
   renderer=m=>projection.draw([[0,m,[0,0,0]]]);measure()
  }catch{stage.classList.remove('online')}
 }
 const map=new Image();map.src='assets/bevel.png'
 try{
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power',depth:true,stencil:false})
  if(!gl)throw Error('No GPU context')
  const [data]=await Promise.all([bytes,map.decode()])
  renderer=createRenderer(gl,mark(new Int16Array(data)),map)
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stage.classList.remove('online');renderer=null;software()})
 }catch{await software()}
 if(home.scrollTop===0)t0=performance.now()
 measure()
}
new IntersectionObserver(([e])=>{
 visible=e.isIntersecting
 if(visible){start();measure()}else if(job){cancelAnimationFrame(job);job=0}
}).observe(hero)
