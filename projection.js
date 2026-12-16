// Low-power alternative for browsers without WebGL. Project the same 3D contours
// onto a 2D canvas and use a prelit face and a small palette of metal edges.
export async function makeCanvas(stage,bytes){
 const load=async src=>{
  const i=new Image();i.src='assets/'+src+'.webp';await i.decode();return i
 }

 const [face,data]=await Promise.all([load('plane'),bytes])
 const out=document.createElement('canvas'),ctx=out.getContext('2d'),edges=[];
 out.className='projection';out.setAttribute('aria-hidden','true')
 stage.append(out)
 // Sixteen material samples encode the reflectance around the edge.
 const bands=['#ffe3a1','#ffa239','#ab330b','#772109','#431205','#401107','#5d1403','#a53804','#ff6209','#c93502','#47100a','#2c0907','#511602','#691100','#ffa646','#fff1c7','#ff7707']
 const palette=Array.from({length:24},(_,j)=>{
  const strip=document.createElement('canvas');strip.width=8;strip.height=128;
  const c=strip.getContext('2d'),g=c.createLinearGradient(0,0,0,128);
  bands.forEach((col,i)=>g.addColorStop(i/(bands.length-1),col));c.fillStyle=g;c.fillRect(0,0,8,128)
  let w=Math.sin(j*.262)
  c.fillStyle=w>0?'rgba(255,242,225,'+(.35*w*w)+')':'rgba(44,5,0,'+(.49*w*w)+')';c.fillRect(0,0,8,128)
  return strip
 })
 const d=new Int16Array(data)
 let k=1
 for(let i=0;i<d[0];i++){
  let count=d[k++],tris=d[k++]
  for(let j=0;j<count;j++){
   const a=k+j*5,b=k+(j+1)%count*5,x=d[a]/4,y=d[a+1]/4,X=d[b]/4,Y=d[b+1]/4
   edges.push({x,y,X,Y,mx:(x+X)/2,my:(y+Y)/2,inv:1/Math.hypot(X-x,Y-y)})
  }
  k+=count*5+tris
 }
 const depth=[]
 function core(R,rise){
  const s=R[8]>0?1:-1,dx=R[6]*73*s,dy=-R[7]*73*s;
  depth.length=0;
  for(const e of edges){
   const nx=(e.y-e.Y)*e.inv,ny=(e.X-e.x)*e.inv
   if(nx*R[2]+ny*R[5]<-.025)continue
   e.z=e.mx*R[2]+e.my*R[5]
   e.i=Math.round(16+5*(nx*R[1]+ny*R[4])+4*(nx*R[0]+ny*R[3]))%24
   depth.push(e)
  }
  depth.sort((a,b)=>a.z-b.z)
  ctx.save();ctx.translate(-dx*.5,-dy*.5-rise)
  const scale=out.width/744
  ctx.fillStyle='#cc420c'
  ctx.save();ctx.transform(R[0],-R[1],-R[3],R[4],0,0);ctx.drawImage(face,-306,-214,612,428);ctx.restore()
  for(const e of depth){
   const ax=R[0]*e.x+R[3]*e.y,ay=-R[1]*e.x-R[4]*e.y,ex=R[0]*e.X+R[3]*e.Y-ax,ey=-R[1]*e.X-R[4]*e.Y-ay
   const f=Math.min(.65,e.inv*.82/scale)
   ctx.setTransform(scale*ex,scale*ey,scale*dx,scale*dy,scale*(372+ax-dx*.5),scale*(310+ay-dy*.5-rise))
   ctx.drawImage(palette[e.i],-f,-.006,1+2*f,1.012)
  }
  ctx.restore()
  ctx.save();ctx.transform(R[0],-R[1],-R[3],R[4],dx*.5,dy*.5-rise)
  ctx.drawImage(face,-306,-214,612,428);ctx.restore()
 }
 let width=0
 return {resize(){
  width=Math.min(navigator.hardwareConcurrency<=4?520:840,Math.ceil(stage.clientWidth*Math.min(1.75,devicePixelRatio||1)))
  out.width=width;out.height=Math.round(width*5/6)
 },draw(items){
  ctx.setTransform(width/744,0,0,width/744,width/2,out.height/2);ctx.clearRect(-372,-311,744,622)
  core(items[0][1],items[0][2][1])
 },remove(){out.remove()}}
}
