'use strict';
// Spins the planet's surface in the home picture. Sky and horizon glow stay still.
(()=>{
const img=document.querySelector('.sky10 img')
if(!img||matchMedia('(prefers-reduced-motion: reduce)').matches)return
const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl',{alpha:false})
if(!gl)return
const vs='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x+1.,1.-p.y)*.5;gl_Position=vec4(p,0,1);}'
const fs=`precision mediump float;varying vec2 v;uniform sampler2D tex;uniform float t,posx;uniform vec2 box,pic;
float edge(float x){return (810.-473.*x+206.*x*x)/900.;}
void main(){
 float s=max(box.x/pic.x,box.y/pic.y);vec2 size=pic*s;
 vec2 uv=(v*box-(box-size)*vec2(posx,.5))/size;
 float d=uv.y-edge(uv.x),land=smoothstep(.008,.07,d);
 vec4 still=texture2D(tex,uv);
 if(land<=0.){gl_FragColor=still;return;}
 float amp=.05+.45*d,a=fract(t/9.),b=fract(a+.5);
 float x1=uv.x+(a-.5)*amp,x2=uv.x+(b-.5)*amp;
 vec4 one=texture2D(tex,vec2(x1,edge(x1)+d)),two=texture2D(tex,vec2(x2,edge(x2)+d));
 gl_FragColor=mix(still,mix(two,one,1.-abs(2.*a-1.)),land);
}`
const make=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s}
const prog=gl.createProgram()
gl.attachShader(prog,make(gl.VERTEX_SHADER,vs));gl.attachShader(prog,make(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog)
if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return
const u=n=>gl.getUniformLocation(prog,n)
const start=()=>{
 gl.useProgram(prog)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 for(const [k,val] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,val)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img)
 gl.uniform2f(u('pic'),img.naturalWidth,img.naturalHeight)
 img.after(canvas)
 let seen=true,raf=0
 const frame=ms=>{
  raf=0
  const w=img.offsetWidth,h=img.offsetHeight,d=Math.min(1.5,devicePixelRatio||1)
  if(w&&h){
   if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);gl.viewport(0,0,canvas.width,canvas.height)}
   canvas.style.width=w+'px';canvas.style.height=h+'px'
   gl.uniform2f(u('box'),w,h)
   gl.uniform1f(u('posx'),parseFloat(getComputedStyle(img).objectPosition)/100)
   gl.uniform1f(u('t'),ms/1000)
   gl.drawArrays(gl.TRIANGLES,0,3)
   img.style.opacity=0
  }
  if(seen)raf=requestAnimationFrame(frame)
 }
 new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen&&!raf)raf=requestAnimationFrame(frame)}).observe(img.parentElement)
}
img.complete&&img.naturalWidth?start():img.addEventListener('load',start,{once:true})
})()
