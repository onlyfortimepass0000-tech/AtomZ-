'use strict';
(()=>{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
const inr=n=>'₹'+n.toLocaleString('en-IN')

// canvas helper: sizes for the screen and only animates while visible
function scene(canvas,draw){
 const c=canvas.getContext('2d');let w=0,h=0,seen=false,raf=0
 const paint=t=>{c.clearRect(0,0,w,h);draw(c,w,h,calm?0:t/1000)}
 const loop=t=>{paint(t);raf=seen&&!calm?requestAnimationFrame(loop):0}
 const size=()=>{const r=canvas.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);w=r.width;h=r.height;canvas.width=w*d;canvas.height=h*d;c.setTransform(d,0,0,d,0,0);paint(performance.now())}
 new ResizeObserver(size).observe(canvas)
 new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen&&!raf)raf=requestAnimationFrame(loop)}).observe(canvas)
 return ()=>paint(performance.now())
}
const dot=(c,x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
const ring=(c,x,y,r,color,line=1)=>{c.strokeStyle=color;c.lineWidth=line;c.beginPath();c.arc(x,y,r,0,7);c.stroke()}
const text=(c,s,x,y,color='#f6f1ea',size=13)=>{c.fillStyle=color;c.font=size+'px system-ui';c.textAlign='center';c.fillText(s,x,y)}

const steps=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('on')}),{threshold:.3})
all('.x-flow li').forEach((li,i)=>{li.style.transitionDelay=(i*90)+'ms';steps.observe(li)})

// WOKO order builder
const cash=$('#x-cash')
if(cash){
 const items=[['Gift boxes',3,15,220],['Candles',9,20,140],['Diyas',2,24,60],['Journals',11,14,180],['Coasters',5,18,90],['Totes',6,10,260]]
 const shelf=$('#x-shelf')
 shelf.innerHTML=items.map(([n])=>'<div class="x-row"><span>'+n+'</span><div class="x-meter"><i></i><b></b></div><span></span></div>').join('')
 const order=()=>{
  let left=+cash.value,spend=0,waiting=0,have=0,need=0
  const buy=items.map(()=>0)
  items.map((x,i)=>i).sort((a,b)=>items[a][1]/items[a][2]-items[b][1]/items[b][2]).forEach(i=>{
   const [,stock,target,price]=items[i],q=Math.min(target-stock,Math.floor(left/price))
   buy[i]=q;left-=q*price;spend+=q*price;waiting+=target-stock-q
  })
  ;[...shelf.children].forEach((row,i)=>{
   const [,stock,target]=items[i];have+=stock+buy[i];need+=target
   row.querySelector('i').style.width=stock/target*100+'%'
   row.querySelector('b').style.width=(stock+buy[i])/target*100+'%'
   row.lastElementChild.textContent=buy[i]?'+'+buy[i]:(stock<target?'waits':'ok')
  })
  $('#x-cashv').textContent=inr(+cash.value);$('#x-spend').textContent=inr(spend)
  $('#x-wait').textContent=waiting?waiting+' units wait for the next order.':'Every shelf reaches target.'
  const pct=Math.round(have/need*100);$('#x-cover').textContent=pct+'%';$('#x-bar').style.width=pct+'%'
 }
 cash.oninput=order;order()
}

// Beacon network
const net=$('#x-net')
if(net){
 const groups=['Office','Gym','College','Club','Studio'];let sent=-9,hour=''
 const redraw=scene(net,(c,w,h,t)=>{
  const cx=w/2,cy=h/2,age=(performance.now()/1000-sent),R=Math.min(w*.4,h*.4)
  groups.forEach((g,i)=>{
   const a=i/groups.length*6.283-1.57,x=cx+Math.cos(a)*R*1.15,y=cy+Math.sin(a)*R
   const lit=hour&&(calm||age>.5+i*.18)
   c.strokeStyle=lit?'#ff7a35':'#33281a';c.lineWidth=1;c.beginPath();c.moveTo(cx,cy);c.lineTo(x,y);c.stroke()
   if(lit){const k=(t*.6+i*.2)%1;dot(c,x+(cx-x)*k,y+(cy-y)*k,3,'#ffd19a')}
   dot(c,x,y,lit?11:7,lit?'#ff7a35':'#4a3823');text(c,g,x,y+27,lit?'#f6f1ea':'#8d8273')
  })
  for(let i=0;i<3;i++){const k=((t*.45+i/3)%1);ring(c,cx,cy,16+k*R,'rgba(255,122,53,'+(hour?.7*(1-k):.2*(1-k))+')',2)}
  dot(c,cx,cy,16,'#ff7a35');text(c,'Café',cx,cy+36)
 })
 const day=$('#x-day')
 ;[['9 am',1],['11 am',0],['1 pm',1],['3 pm',0],['5 pm',0],['7 pm',1]].forEach(([h,busy])=>{
  const b=document.createElement('button');b.type='button';b.textContent=h+(busy?' · busy':' · quiet');b.dataset.busy=busy;b.disabled=!!busy;b.setAttribute('aria-pressed','false')
  b.onclick=()=>{hour=h;sent=performance.now()/1000;[...day.children].forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('#x-note').textContent='Signal sent for '+h+'. Nearby groups can now book that slot.';redraw()}
  day.append(b)
 })
}

// Sales Booster beacon blast
const blast=$('#x-blast')
if(blast){
 const people=Array.from({length:90},(_,i)=>({a:i*2.39996,r:.18+.82*((i*i*37+i*11)%97)/97,s:2+(i%4)}))
 let fired=performance.now()/1000+.6
 const redraw=scene(blast,(c,w,h,t)=>{
  const now=performance.now()/1000,age=calm?1.1:now-fired,cx=w/2,cy=h*.46,R=Math.hypot(w,h)*.55
  if(!calm&&age>7)fired=now
  const charge=age<0?1+age/.6:0,flash=age>=0&&age<.5?1-age/.5:0
  c.save()
  if(!calm&&age>=0&&age<.45)c.translate(Math.sin(age*90)*9*(1-age/.45),Math.cos(age*70)*7*(1-age/.45))
  c.globalCompositeOperation='lighter'
  // light beams
  for(let i=0;i<14;i++){
   const a=i/14*6.283+t*.35,wide=.05+flash*.09
   const g=c.createRadialGradient(cx,cy,0,cx,cy,R);g.addColorStop(0,'rgba(255,150,60,'+(.22+flash*.6)+')');g.addColorStop(1,'rgba(255,90,20,0)')
   c.fillStyle=g;c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,R,a-wide,a+wide);c.fill()
  }
  // shockwaves
  for(let k=0;k<4;k++){const q=(age-k*.28)/1.9;if(q>0&&q<1){const e=1-Math.pow(1-q,3);ring(c,cx,cy,e*R,'rgba(255,170,90,'+(1-q)+')',18*(1-q)+1)}}
  // customers light up as the wave passes
  const front=(1-Math.pow(1-Math.min(1,Math.max(0,age/1.9)),3))*R
  people.forEach((p,i)=>{
   const d=p.r*Math.min(w,h)*.62,x=cx+Math.cos(p.a)*d*(w>h?1.5:.85),y=cy+Math.sin(p.a)*d
   const hit=age>0&&front>Math.hypot(x-cx,y-cy)
   if(hit&&i%3===0&&age>.8){const k=(age*.5+i*.07)%1;dot(c,x+(cx-x)*k,y+(cy-y)*k,2.5,'#fff0d8')}
   dot(c,x,y,hit?p.s+1:p.s*.7,hit?'#ffb066':'#3d2c1b')
  })
  const core=c.createRadialGradient(cx,cy,0,cx,cy,70+flash*260+charge*60)
  core.addColorStop(0,'#fff6e8');core.addColorStop(.18,'rgba(255,160,70,.95)');core.addColorStop(1,'rgba(255,90,20,0)')
  dot(c,cx,cy,70+flash*260+charge*60,core)
  c.restore()
 })
 $('#x-fire').onclick=()=>{fired=performance.now()/1000+.6;redraw()}
}

// Web and 3D: rotating point sphere, draggable
const globe=$('#x-globe')
if(globe){
 let px=0,py=0
 globe.onpointermove=e=>{const r=globe.getBoundingClientRect();px=(e.clientX-r.left)/r.width-.5;py=(e.clientY-r.top)/r.height-.5}
 const pts=Array.from({length:520},(_,i)=>{const y=1-i/519*2,r=Math.sqrt(1-y*y),a=i*2.39996;return [Math.cos(a)*r,y,Math.sin(a)*r]})
 scene(globe,(c,w,h,t)=>{
  const R=Math.min(w,h)*.36,ry=t*.35+px*3,rx=.35+py*2
  pts.forEach(([x,y,z],i)=>{
   const wave=1+.12*Math.sin(t*2+y*6)
   const X=(x*Math.cos(ry)+z*Math.sin(ry))*wave,Z=(-x*Math.sin(ry)+z*Math.cos(ry))*wave
   const Y=y*wave*Math.cos(rx)-Z*Math.sin(rx),D=y*wave*Math.sin(rx)+Z*Math.cos(rx),s=2.6/(2.6-D)
   dot(c,w/2+X*R*s,h/2+Y*R*s,Math.max(.6,1.6*s+D),'rgba(255,'+(140+i%80)+',70,'+(.35+.6*(D+1)/2)+')')
  })
 })
 all('.x-tilt').forEach(card=>{
  card.onpointermove=e=>{if(calm)return;const r=card.getBoundingClientRect();card.style.transform='perspective(700px) rotateY('+((e.clientX-r.left)/r.width-.5)*14+'deg) rotateX('+-((e.clientY-r.top)/r.height-.5)*14+'deg)'}
  card.onpointerleave=()=>card.style.transform=''
 })
}

// Atom Zen: chosen parts orbit the business
const orbit=$('#x-orbit')
if(orbit){
 const chosen=new Set()
 const redraw=scene(orbit,(c,w,h,t)=>{
  const cx=w/2,cy=h/2,rx=w*.36,ry=h*.34,list=[...chosen]
  c.strokeStyle='#3a2d1c';c.lineWidth=1;c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,7);c.stroke()
  list.forEach((name,i)=>{
   const a=i/list.length*6.283+t*.25,x=cx+Math.cos(a)*rx,y=cy+Math.sin(a)*ry
   c.strokeStyle='#ff7a35';c.beginPath();c.moveTo(cx,cy);c.lineTo(x,y);c.stroke()
   const k=(t*.7+i*.17)%1;dot(c,cx+(x-cx)*k,cy+(y-cy)*k,3,'#ffd19a')
   dot(c,x,y,10,'#ff7a35');text(c,name,x,y+27)
  })
  dot(c,cx,cy,34,'#ff7a35');text(c,'You',cx,cy+5,'#140a03',14)
 })
 all('#x-parts button').forEach(b=>{b.setAttribute('aria-pressed','false');b.onclick=()=>{
  const n=b.textContent;chosen.has(n)?chosen.delete(n):chosen.add(n);b.setAttribute('aria-pressed',String(chosen.has(n)))
  $('#x-zennote').textContent=chosen.size?'Your system: '+[...chosen].join(' + '):'Nothing selected yet.';redraw()
 }})
}
})()
