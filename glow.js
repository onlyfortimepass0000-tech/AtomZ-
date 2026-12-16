'use strict';
// Product lights are made from a copy of each logo, so they line up with it exactly.
// Laptop: shown on hover (CSS). Touch screens: while the logo is mid-screen or held.
(()=>{
const cards=document.querySelectorAll('.card10, .unit10')
cards.forEach(card=>{
 const logo=card.querySelector('.gem10 .sig10'),copy=logo.cloneNode()
 copy.classList.add('x-light')
 copy.setAttribute('aria-hidden','true')
 logo.before(copy)
})
if(matchMedia('(hover: hover)').matches)return
const view=new IntersectionObserver(es=>es.forEach(e=>e.target.closest('.card10, .unit10').classList.toggle('x-lit',e.isIntersecting)),{rootMargin:'-32% -30% -32% -30%'})
cards.forEach(card=>{
 view.observe(card.querySelector('.gem10'))
 card.addEventListener('touchstart',()=>card.classList.add('x-held'),{passive:true})
 for(const end of ['touchend','touchcancel'])card.addEventListener(end,()=>card.classList.remove('x-held'),{passive:true})
})
})()
