'use strict'
function mountPreview(root,id){
 let step=0
 const row=(a,b)=>'<div class="pair8"><span>'+a+'</span><strong>'+b+'</strong></div>'
 const photo=(n,copy)=>'<div class="frame8" style="background-image:linear-gradient(0deg,#100900b5,transparent),url(img/'+n+'.webp)"><b>'+copy+'</b></div>'
 const stat=(label,val)=>'<div class="metric8"><small>'+label+'</small><strong>'+val+'</strong></div>'
 const bars=(ns)=>'<div class="graphs8" aria-hidden="true">'+ns.map(n=>'<i style="height:'+n+'%"></i>').join('')+'</div>'
 const stamps=n=>'<div class="stamps8">'+Array.from({length:6},(_,j)=>j<n?'<b>✓</b>':'<i>'+String(j+1)+'</i>').join('')+'</div>'
 const views={
 6:()=>[step?'Rewards wallet':'Welcome to the café',photo(6,step?'Connected  ✓':'Free Wi-Fi')+stat(step?'Your balance':'Welcome bonus',step?'20 coins':'20% off')+row('First order · ₹400',step?'Pay ₹320':'Save ₹80'),step?'Back to welcome':'Try Wi-Fi check-in'],
 7:()=>['Moko Club',stat('Your stamp card',step?'4 of 6':'3 of 6')+stamps(step?4:3)+row('This visit',step?'Stamp collected':'Ready to stamp')+row('Reward limit','20% of bill'),step?'Reset card':'Stamp this visit'],
 14:()=>[step?'Kitchen queue':'Table 06',step?stat('New ticket · #028','Table 06'):stat('Today’s menu','Lunch'),step?'Back to menu':'Send order to kitchen'],
 15:()=>[step?'The menu':'Basil House',photo(15,step?'Lunch':'The garden bistro')+(step?row('Pesto linguine','₹420')+row('Tomato bruschetta','₹260'):row('Lunch','12 pm – 4 pm')+row('Dinner','7 pm – 11 pm')),step?'View hours':'Open menu'],
 17:()=>[step?'Bill #108':'Table 04',stat(step?'Amount due':'Open order','₹540')+row('2 × Cold coffee','₹360')+row('1 × Grilled sandwich','₹180')+row('Status',step?'Awaiting payment':'Served'),step?'Return to till':'Generate bill'],
 18:()=>[step?'Training log':'Strength · Day 2','<div class="weight9">KILO</div>'+stat('Sets completed',step?'3 / 3':'2 / 3')+row('Row · 12 reps','24 kg'),step?'Undo last set':'Log final set'],
 19:()=>[step?'Staff on duty':'Member profile',stat(step?'On shift':'Current plan',step?'3 coaches':'Quarterly')+(step?row('Floor','Diya · Sahil')+row('Desk','Ira'):row('Member','Ira S.')+row('Membership','Active')),step?'View membership':'See who’s on shift'],
 20:()=>[step?'Pay summary':'Attendance register',stat(step?'Projected salary':'Days worked',step?'₹17,100':'19 / 20')+(step?row('Base salary','₹18,000')+row('Unpaid leave','− ₹900'):bars([100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,4,100,100,100,100])+row('Unpaid leave','1 day')),step?'View attendance':'Calculate pay'],
 21:()=>[step?'Inventory':'Shop overview',step?stat('Reorder list','2 items')+row('Brown rice','1.2 kg left')+row('Olive oil','600 ml left'):stat('Sales today','₹12,480')+bars([26,58,38,71,93,64,79])+row('Staff clocked in','5 of 6'),step?'Back to overview':'Check low stock']
 }
 function drawPreview(){
  let [heading,content,action]=views[id]()
  if(id==='14')content+=row('1 × Iced latte','₹220')+row('1 × Toastie','₹180')+row(step?'Status':'Total',step?'Received':'₹400')
  root.innerHTML='<div class="mock8 theme'+id+'"><div class="kicker8">Interactive preview · Sample data</div><div class="panel8"><div class="bar8"><b>'+heading+'</b><span>•••</span></div><div class="contents8" aria-live="polite">'+content+'</div><button class="do8">'+action+' <span>→</span></button></div></div>'
  const b=root.querySelector('.do8')
  if(step===1&&!quiet())root.querySelector('.contents8').animate([{opacity:.4,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:275})
  b.onclick=()=>{step=1-step;drawPreview();root.querySelector('.do8').focus({preventScroll:true})}
 }
 drawPreview()
}

document.addEventListener('DOMContentLoaded',()=>mountPreview($('.example8'),'14'))
