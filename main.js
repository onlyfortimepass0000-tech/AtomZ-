'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const icon=(id,style='')=>'<svg aria-hidden="true" class="ico '+style+'"><use href="#'+id+'"/></svg>';
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'').replaceAll('&','and')
const wa=s=>'https://wa.me/919099939034?text='+encodeURIComponent(s)
const contact=subject=>'<a class="pill black" target="_blank" rel="noopener" href="'+wa('Hi ATOMZ, I saw '+subject+' on your site. Could we discuss something like this for my business?')+'">'+icon('wa')+'Discuss a project</a>'
const picture=(i,cls='')=>'<img class="'+cls+'" src="img/'+i+'.webp" width="756" height="500" alt="" loading="lazy" decoding="async">'
const services=['Websites, apps & 3D','Email automation','Footfall campaigns','Inventory software','Attendance software','Win-back calls'].map(name=>[name])
const detail=$('#detail'),zen=$('#zen')
const brief={chosen:new Set(),when:'2–4 weeks',goal:'More sales or bookings',stage:'Established business',note:''}
function updateBrief(step){
 let el=$('#builder')
 if(step===1){
  el.innerHTML='<h2 id="zen-title">Build your package<em>.</em></h2><p>Choose one or more services. We’ll turn your selections into a brief you can review.</p><div class="choices">'+services.map(([n],i)=>'<button class="choice" aria-pressed="'+brief.chosen.has(i)+'" data-choose="'+i+'">'+esc(n)+'</button>').join('')+'</div><div class="actions"><button class="pill black" id="next" '+(!brief.chosen.size?'disabled':'')+'>Add details</button></div>'
  el.querySelectorAll('.choice').forEach(button=>button.onclick=()=>{
   const k=+button.dataset.choose;
   brief.chosen.has(k)?brief.chosen.delete(k):brief.chosen.add(k)
   button.setAttribute('aria-pressed',String(brief.chosen.has(k)));$('#next').disabled=!brief.chosen.size
  });$('#next').onclick=()=>updateBrief(2)
 }else if(step===2){
  const field=(n,k,list)=>'<label>'+n+'<select data-field="'+k+'">'+list.map(x=>'<option '+(x===brief[k]?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>'
  el.innerHTML='<h2 id="zen-title">Tell us what matters<em>.</em></h2>'+field('Business stage','stage',['Launching','Established business','Multiple locations'])+field('Primary goal','goal',['More sales or bookings','Less manual work','Reach new customers','Bring past customers back'])+field('Preferred timeline','when',['Within two weeks','2–4 weeks','Flexible'])+'<label>What keeps getting in the way? (optional)<textarea data-field="note" maxlength="480" placeholder="Our café is quiet after lunch.">'+esc(brief.note)+'</textarea></label><div class="actions"><button id="back">Edit services</button><button class="pill black" id="next">Review brief</button></div>'
  el.querySelectorAll('[data-field]').forEach(x=>x.oninput=()=>brief[x.dataset.field]=x.value)
  $('#back').onclick=()=>updateBrief(1);$('#next').onclick=()=>updateBrief(3)
 }else{
  const msg=['Hi ATOMZ, I’d like to discuss a project.',...Array.from(brief.chosen,i=>'• '+services[i][0]),'',brief.stage,'Goal — '+brief.goal,'Timing — '+brief.when,brief.note.trim()].join('\n').trim()
  el.innerHTML='<h2 id="zen-title">Your brief<em>.</em></h2><div class="brief">'+esc(msg)+'</div><p>WhatsApp opens with your draft. You decide when to send it.</p><div class="actions"><button id="back">Edit details</button><a class="pill black" target="_blank" rel="noopener" href="'+wa(msg)+'">'+icon('wa')+'Open WhatsApp</a></div>'
  $('#back').onclick=()=>updateBrief(2)
 }
 zen.scrollTop=0
}
const tabs=['home','suite','projects','studio'],screens=$$('.screen'),dock=$$('.track a'),home=screens[0],suite=screens[1]
const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
let active='',lastURL=''
const alias={services:'suite',products:'suite',premium:'zen',configure:'zen',archive:'projects',work:'projects',tools:'suite',stories:'projects'}
function route(){
 if(lastURL===location.href)return
 lastURL=location.href
 let [key,id]=location.hash.slice(1).split('/')
 if(Object.hasOwn(alias,key))key=alias[key]
 const part=['woko','beacon','zen'].includes(key)
 let layer=null,view=tabs.includes(key)?key:part?'suite':'home'
 if(key==='project'&&Object.hasOwn(projects,id)){
  view='projects';layer=detail
  const p=projects[id]
  $('#case').innerHTML='<div class="live8"></div><div class="articlecopy"><p class="label"><b></b>'+esc(p.sub)+'</p><h2 id="detail-title">'+esc(p.name)+'<em>.</em></h2><p>'+esc(p.line)+'</p>'+contact(p.name)+'</div>'
  mountPreview($('.live8'),id)
 }
 if(key==='build'){layer=zen;view='suite';updateBrief(1)}
 if(key==='contact')layer=$('#contact')
 if(layer&&tabs.includes(history.state?.from))view=history.state.from
 $$('dialog[open]').forEach(d=>{if(d!==layer)d.close()})
 const n=tabs.indexOf(view),screen=screens[n],change=view!==active
 screens.forEach(s=>s.hidden=s!==screen)
 $('body').dataset.screen=view
 $('.track').style.setProperty('--pos',n)
 dock.forEach((a,j)=>j===n?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
 if(change&&active&&!quiet())screen.animate([{opacity:.76},{opacity:1}],{duration:190,easing:'ease-out'})
 const returning=!!$('body').dataset.layer
 $('body').dataset.layer=layer?'yes':''
 if(!layer&&!returning){
  let y=0
  if(part){
   const order=['woko','beacon','zen'].indexOf(key)
   const rack=$('.rackstack')
   y=rack.offsetTop-$('header').offsetHeight-order*parseFloat(getComputedStyle(suite).getPropertyValue('--lip'))
   for(let i=0;i<order;i++)y+=rack.children[i].offsetHeight
  }
  screen.scrollTo({top:y,behavior:change||quiet()?'instant':'smooth'})
 }
 active=view

 document.dispatchEvent(new Event('viewchange'))
 if(layer){if(!layer.open)layer.showModal();layer.scrollTop=0}

}
function go(key){
 if(location.hash!=='#'+key)history.pushState({from:active},'','#'+key)
 lastURL='';route()
}
function close7(){
 if(history.state?.from)history.back()
 else{history.replaceState({},'','#'+active);route()}
}
for(const d of $$('dialog')){
 d.oncancel=e=>{e.preventDefault();close7()}
 d.onclick=e=>{if(e.target.closest('.close'))close7()
 else if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close7()}}
}
document.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
 const a=e.target.closest('a[href^="#"]')
 if(a){e.preventDefault();go(a.hash.slice(1));return}
 const d=e.target.closest('button')?.dataset
 if(!d)return
 if('build' in d){if(d.build!=='')brief.chosen.add(+d.build);go('build')}
 if('case' in d)go('project/'+d.case)
 if('open' in d){
  for(const a of $$('#contact .founders a.pill')){
   const url=new URL(a.href)
   url.searchParams.set('text','Hi '+(a.getAttribute('aria-label').split(' ')[1])+', I’d like to discuss '+(d.topic||'a project')+' with ATOMZ.')
   a.href=url
  }
  go(d.open)
 }
})
let press
$('main').addEventListener('touchstart',e=>{
 const t=e.touches[0]
 press=e.touches.length!==1||t.clientX<26||t.clientX>innerWidth-26||e.target.closest('input,select,textarea,.object10,.carousel10')?null:[t.clientX,t.clientY]
},{passive:true})
$('main').addEventListener('touchend',e=>{
 if(!press)return
 const t=e.changedTouches[0],dx=press[0]-t.clientX,dy=press[1]-t.clientY
 press=null
 const to=tabs[tabs.indexOf(active)+Math.sign(dx)]
 if(to&&Math.abs(dx)>70&&Math.abs(dx)>2*Math.abs(dy))go(to)
},{passive:true})
window.addEventListener('popstate',route)
window.addEventListener('hashchange',route)

route()

const $carousel=$('.carousel10'),shelf=$('.riser10'),cards=$$('.card10'),meter=$('.meter10 i')
$('[data-shelf]').onclick=()=>home.scrollTo({top:shelf.offsetTop-$('header').offsetHeight,behavior:quiet()?'instant':'smooth'})
let spacing=0,shelfFrame=0
function shelfMove(){
 shelfFrame=0
 if(!spacing||home.hidden)return
 const pos=Math.max(0,Math.min(2,$carousel.scrollLeft/spacing))
 meter.style.transform='translateX('+(pos*100)+'%)'
 cards.forEach((item,i)=>{
  const distance=Math.min(1,Math.max(-1,i-pos))
  item.firstElementChild.nextElementSibling.style.transform=quiet()||innerWidth>760?'none':'perspective(580px) translateY('+Math.abs(distance)*12+'px) rotateY('+(-distance*44)+'deg) scale('+(1-.23*Math.abs(distance))+')'
 })
 $$('[data-shift]').forEach((b,i)=>b.disabled=i?pos>1.98:pos<.02)
}
function updateShelf(){
 spacing=cards[1].offsetLeft-cards[0].offsetLeft
 shelfMove()
}
new ResizeObserver(updateShelf).observe($carousel)
$carousel.addEventListener('scroll',()=>{if(!shelfFrame)shelfFrame=requestAnimationFrame(shelfMove)},{passive:true})
$$('[data-shift]').forEach(b=>b.onclick=()=>{
 const next=Math.round($carousel.scrollLeft/spacing)+Number(b.dataset.shift)
 $carousel.scrollTo({left:next*spacing,behavior:quiet()?'instant':'smooth'})
})
const reveal=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(isIntersecting)target.classList.add('arrive')
  else target.classList.remove('arrive')
 }
},{threshold:.07})
$$('.riser10,.module10,.reveal,.ending,.work9,.studioimage10').forEach(item=>reveal.observe(item))
