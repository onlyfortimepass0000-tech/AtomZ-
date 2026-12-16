'use strict';
const $=s=>document.querySelector(s)
const head=$('header'),line=$('.progress')
function progress(){
 const ratio=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)
 head.classList.toggle('scrolled',scrollY>24)
 line.style.transform='scaleX('+Math.min(1,Math.max(0,ratio))+')'
}
addEventListener('scroll',progress,{passive:true})
addEventListener('resize',progress);progress()
const choices=[...document.querySelectorAll('[data-tab]')],views=[...document.querySelectorAll('.pane')]
choices.forEach((b,i)=>b.addEventListener('click',()=>{
 choices.forEach((c,k)=>{c.setAttribute('aria-pressed',String(i===k));views[k].hidden=i!==k})
}))
const slider=$('#amount')
if(slider){
 const campaign=$('.calc').dataset.model==='sales-booster'
 function example(){
  const n=Number(slider.value)
  $('#current').textContent=n
  const result=campaign?120*n-300:Math.max(0,15-n)
  $('output').textContent=campaign?(result<0?'−':'')+'₹'+Math.abs(result).toLocaleString('en-IN'):result
  $('.formula').textContent=campaign?n+' × ₹120 − ₹300':n<15?'15 needed − '+n+' on hand':n===15?'Right at target. No order needed.':(n-15)+' above target. No order needed.'
 }
 slider.addEventListener('input',example);example()
}
