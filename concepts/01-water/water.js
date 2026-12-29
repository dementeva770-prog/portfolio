const $=s=>document.querySelector(s)
const phone=$('#phone'), screenArea=$('main'), sheet=$('dialog'), tabs=$('#tabs')
const icons={
 home:'<path d="M3 9 12 2l9 7v11q0 2-2 2H5q-2 0-2-2ZM9 22V12h6v10"/>',
 history:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
 add:'<path d="M6 12h12M12 6v12"/>',
 stats:'<rect x="3" y="13" width="3" height="7" rx=".7"/><rect x="10" y="8" width="3" height="12" rx=".7"/><rect x="17" y="4" width="3" height="16" rx=".7"/>',
 profile:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2q0-5 8-5t8 5v2"/>',
 avatar:'<circle fill="currentColor" stroke="none" cx="12" cy="9" r="4.6"/><path fill="currentColor" stroke="none" d="M4 20a11 11 0 0 0 16 0q-8-7-16 0"/>',
 bell:'<path stroke-width="2.4" d="M3 17q3-3 3-9a6 6 0 0 1 12 0q0 6 3 9ZM10 21q2 2 4 0"/>',
 back:'<path d="m15 6-6 6 6 6"/>',
 drop:'<path stroke="none" fill="currentColor" d="M12 1C9 7 4 10 4 15a8 8 0 0 0 16 0C20 10 15 7 12 1"/><path stroke="white" d="M8 15q0 4 4 4"/>'
}
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${icons[k]}</svg>`
const menu={home:"Главная",history:"История",add:"Добавить",stats:"Статистика",profile:"Профиль"}
const drinks=['Вода','Чай','Кофе','Сок'], presets=[150,250,350,500,750,1000]
const days=['Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье','Понедельник']
const dates=['29 сентября','30 сентября','1 октября','2 октября','3 октября','4 октября','5 октября']
const short=['Вт','Ср','Чт','Пт','Сб','Вс','Пн']
const ml=v=>v.toLocaleString('ru-RU').replace(/^([1-9])(\d{3})$/,'$1 $2')+' мл'
const litre=v=>Number((v/1000).toFixed(2)).toLocaleString('ru-RU')+' л'
const display=v=>v<1000&&v>0?ml(v):litre(v)
const sum=rows=>rows.reduce((n,r)=>n+r[1],0)
const initial=()=>[[0,200,'12:31'],[2,200,'11:20'],[0,250,'10:15'],[0,250,'09:00']]
let logs=initial(), goal=2000, page='home', day=6, selected=6, tip=false
let type=0, size=350, custom=false, alertOn=false, timer, tick
const week=()=>[1800,2100,1500,2200,2000,2700,sum(logs)]
const image=i=>`<img class="${['water','tea','coffee','juice'][i]}" src="assets/${i===1||i===2?'coffee':'glass'}.png" alt="">`
const tile=(name,value,img,cls='')=>`<div class="tile ${cls}">${name}<b>${value}</b><img alt="" src="assets/${img}.png"></div>`
const row=([i,v,t])=>`<div class="log">${image(i)}<span><b>${drinks[i]}</b><small>${t}</small></span><span>${ml(v)}</span></div>`
const header=k=>`<header><button class="back circle" data-go="home" aria-label="На главную">${icon('back')}</button><h1>${menu[k]}</h1></header>`
const period='29 сентября — 5 октября'
const percent=v=>Math.round(v/goal*100)
const streak=()=>{let n=0;for(let i=sum(logs)>=goal?6:5;i>=0&&week()[i]>=goal;i--)n++;return n+' '+(n===1?'день':n>1&&n<5?'дня':'дней')}
function home(old){
 const total=sum(logs),left=Math.max(0,goal-total)
 return `<header><button data-go="profile" class="avatar circle" aria-label="Профиль">${icon('avatar')}</button><div><h2>Привет, Настя</h2><small>Твой водный баланс</small></div>
 <button class="bell circle" data-go="bell" aria-label="Напоминания">${icon('bell')}</button></header>
 <section class="balance"><div class="bigglass"><img src="assets/glass.png" alt="Стакан воды"></div>
 <div class="measure"><strong>Цель: ${ml(goal)}</strong><div class="amount ${total>=1000?'long':''}"><span>${old}</span><em>мл</em></div><small>Выпито сегодня</small><div class="track"><i style="width:${Math.min(100,percent(old))}%"></i></div></div></section>
 <div class="pair">${tile(left?'Осталось':'Цель достигнута',left?display(left):percent(total)+'%','soft')}${tile('Серия',streak(),'mint','mint')}</div>
 <div class="line today"><h2>Напитки сегодня</h2><button data-go="history" class="link">История</button></div>${logs.slice(0,2).map(row).join('')}`
}
function historyPage(){
 return header('history')+`<p class="period">${period}</p><div class="week">${short.map((d,i)=>`<button data-day="${i}" aria-pressed="${day===i}" style="margin-top:${[12,4,0,6,16,10,8][i]}px">${d}<span style="color:${day===i?'white':'var(--blue)'}">${icon('drop')}</span></button>`).join('')}</div>
 <div class="day-content">${dayDetails()}</div>`
}
function dayDetails(){
 const n=logs.length, label=n%10===1&&n%100!==11?'напиток':n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?'напитка':'напитков'
 return `<div class="summary"><b>${days[day]}, ${dates[day]}</b><small>${ml(week()[day])}${day===6?', '+n+' '+label:''}</small></div>
 ${day===6?logs.map(row).join(''):tile('Выпито за день',percent(week()[day])+'% от цели','soft','total')}`
}
function stats(){
 const data=week(),total=data.reduce((a,b)=>a+b),top=Math.max(...data,goal,3000)
 return header('stats')+`<p class="period">Дневная цель: ${ml(goal)}</p><b style="color:var(--muted)">${period}</b>
 <div class="chart" style="--mark:${30+goal/top*148}px" data-goal="${litre(goal)}">${data.map((v,i)=>`<button aria-label="${days[i]}, ${ml(v)}" data-stat="${i}" aria-pressed="${i===selected}" style="--bar:${v/top*148}px">${tip&&i===selected?`<span class="tip">${litre(v)}</span>`:''}<i style="height:var(--bar);animation-delay:${i*.045}s"></i>${short[i]}</button>`).join('')}</div>
 <div class="pair">${tile('В среднем',litre(total/7),'soft')}${tile('Дней с целью',data.filter(v=>v>=goal).length+' из 7','gold','gold')}</div>
 ${tile('Всего за неделю',litre(total),'mint','mint total')}`
}
function profile(){
 return header('profile')+`<div class="profile"><img src="assets/soft.png" alt=""><h2>Настя</h2></div>
 <form id="goal"><label class="field">Дневная цель, мл<input name="goalValue" type="number" inputmode="numeric" min="100" max="9999" required value="${goal}"></label>
 <button class="primary">Сохранить цель</button></form>
 <button class="secondary" data-go="bell">Напоминания</button>
 <button class="link" style="display:block;margin:28px auto" data-go="reset">Сбросить демо</button>`
}
tabs.innerHTML=Object.entries(menu).map(([k,name])=>`<button data-go="${k}" ${k===page?'aria-current="page"':''}>${k==='add'?`<span class="plus">${icon(k)}</span>`:icon(k)}${name}</button>`).join('')
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
function render(next,old=sum(logs)){
 cancelAnimationFrame(tick)
 const previous=screenArea.firstElementChild
 const changing=page!==next
 if(previous&&changing&&!reducedMotion.matches){
  // Keep the outgoing view visible while the next one settles into place.
  const {opacity,transform}=getComputedStyle(previous)
  const from={opacity,transform}
  previous.inert=true
  previous.querySelectorAll('[id]').forEach(node=>node.removeAttribute('id'))
  previous.classList.remove('enter')
  Object.assign(previous.style,{position:'absolute',top:(41-screenArea.scrollTop)+'px',left:'24px',right:'24px',pointerEvents:'none'})
  phone.insertBefore(previous,screenArea)
  const fade=previous.animate([from,{opacity:0,transform:'translateY(-4px)'}],{duration:195,easing:'ease-out',fill:'both'})
  fade.onfinish=()=>previous.remove()
 }
 page=next
 for(const tab of tabs.children){
  if(tab.dataset.go===page)tab.setAttribute('aria-current','page')
  else tab.removeAttribute('aria-current')
 }
 const transition=changing||!previous?'enter':''
 screenArea.innerHTML=`<div class="${transition} ${previous&&old<sum(logs)?'splash':''}">${({home,history:historyPage,stats,profile})[page](old)}</div>`
 screenArea.scrollTop=0
 if(page!=='home')return
 const target=sum(logs),number=screenArea.querySelector('.amount span'),bar=screenArea.querySelector('.track i'),start=performance.now()
 function animate(t){
 const p=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,Math.max(0,(t-start)/640))
 number.textContent=Math.round(target+(old-target)*(1-p)**3)
 bar.style.width=Math.min(100,percent(target))+'%'
 if(p<1)tick=requestAnimationFrame(animate)
 }
 tick=requestAnimationFrame(animate)
}
// Keep the panel inside the phone's fixed layout. Native dialog.show()/close()
// can scroll the clipped phone while focusing the first control in Chrome.
let sheetPhase='closed', sheetFrame=0, sheetCloseTimer=0, sheetReturnFocus=null, sheetScroll=0
function openSheet(title,html){
 if(sheetPhase!=='closed')return
 sheetReturnFocus=document.activeElement
 sheetScroll=screenArea.scrollTop
 sheet.innerHTML=`<div class="line"><h2 id="heading">${title}</h2><button class="link" data-go="cancel">Отмена</button></div>${html}`
 sheetPhase='opening'
 screenArea.inert=true
 $('nav').inert=true
 phone.classList.add('sheet-active')
 sheet.inert=false
 sheet.setAttribute('open','')
 sheet.setAttribute('aria-modal','true')
 sheet.scrollTop=0
 // Commit the initial translated state before transitioning the panel alone.
 const reveal=()=>{
  if(sheetPhase!=='opening')return
  sheetPhase='open'
  sheet.classList.add('is-visible')
  phone.classList.add('sheet-visible')
  sheet.querySelector('[data-go="cancel"]').focus({preventScroll:true})
  screenArea.scrollTop=sheetScroll
 }
 if(reducedMotion.matches)reveal()
 else sheetFrame=requestAnimationFrame(()=>{sheetFrame=requestAnimationFrame(reveal)})
}
function closeSheet(after){
 if(sheetPhase==='closed'||sheetPhase==='closing')return
 const wasOpening=sheetPhase==='opening'
 cancelAnimationFrame(sheetFrame)
 sheetPhase='closing'
 sheet.classList.remove('is-visible')
 phone.classList.remove('sheet-visible')
 sheet.inert=true
 const finish=()=>{
  if(sheetPhase!=='closing')return
  clearTimeout(sheetCloseTimer)
  sheet.removeEventListener('transitionend',onEnd)
  sheet.removeAttribute('open')
  sheet.removeAttribute('aria-modal')
  sheet.inert=false
  phone.classList.remove('sheet-active')
  screenArea.inert=false
  $('nav').inert=false
  screenArea.scrollTop=sheetScroll
  sheetPhase='closed'
  if(sheetReturnFocus?.isConnected)sheetReturnFocus.focus({preventScroll:true})
  sheetReturnFocus=null
  if(typeof after==='function')after()
 }
 const onEnd=e=>{if(e.target===sheet&&e.propertyName==='transform')finish()}
 if(wasOpening||reducedMotion.matches){finish();return}
 sheet.addEventListener('transitionend',onEnd)
 // Fallback when the browser suppresses transitionend (e.g. background tab).
 sheetCloseTimer=setTimeout(finish,420)
}
function add(){
 openSheet('Добавить напиток',`<form id="drink">
 <div class="types">${drinks.map((d,i)=>`<button type="button" aria-pressed="${type===i}" data-type="${i}">${d}</button>`).join('')}</div>
 <div class="line"><small>Нужен другой?</small><button type="button" class="link" data-go="custom">Другой объём</button></div>
 <div class="custom-volume" inert><div><label class="field">Объём, мл<input id="volume" type="number" inputmode="numeric" min="1" max="2000" value="${size}" required disabled></label></div></div>
 <div class="preset">${presets.map(v=>`<button type="button" aria-pressed="${!custom&&size===v}" data-size="${v}">${image(type)}${ml(v)}</button>`).join('')}</div>
 <div class="line"><small>За день станет</small><b id="projection"></b></div>
 <button class="primary" id="save"></button></form>`)
 update()
}
function update(){
 const valid=Number.isInteger(size)&&size>0&&size<=2000
 $('#projection').textContent=valid?ml(sum(logs)+size)+', '+percent(sum(logs)+size)+'%':''
 $('#save').disabled=!valid
 $('#save').textContent=valid?'Добавить '+ml(size):'Введите от 1 до 2 000 мл'
}
function notify(text){
 clearTimeout(timer)
 $('output').textContent=text
 timer=setTimeout(()=>$('output').textContent='',1700)
}
phone.addEventListener('click',e=>{
 if(sheetPhase==='closing')return
 if(sheet.open&&!sheet.contains(e.target)){closeSheet();return}
 const btn=e.target.closest('button')
 if(!btn)return
 const d=btn.dataset
 if('day' in d){
  if(day===+d.day)return
  day=+d.day
  screenArea.querySelectorAll('.week button').forEach(button=>{
   button.setAttribute('aria-pressed',String(button===btn))
   button.querySelector('span').style.color=button===btn?'white':'var(--blue)'
  })
  screenArea.querySelector('.day-content').outerHTML=`<div class="day-content">${dayDetails()}</div>`
  return
 }
 if('stat' in d){
 selected=+d.stat
 screenArea.querySelectorAll('.chart button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
 screenArea.querySelector('.tip')?.remove()
 btn.insertAdjacentHTML('afterbegin',`<span class="tip">${litre(week()[selected])}</span>`)
 return
 }
 if(d.go===page)return
 if('type' in d){
  if(type===+d.type)return
  type=+d.type
  sheet.querySelectorAll('[data-type]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
  sheet.querySelectorAll('.preset img').forEach(img=>img.outerHTML=image(type))
  return
 }
 if('size' in d){
  size=+d.size
  custom=false
  sheet.querySelector('.custom-volume').inert=true
  $('#volume').disabled=true
  sheet.querySelectorAll('[data-size]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
  update()
  return
 }
 switch(d.go){
 case 'custom':{
  const input=$('#volume')
  if(!custom)input.value=size
  custom=true
  sheet.querySelector('.custom-volume').inert=false
  input.disabled=false
  sheet.querySelectorAll('[data-size]').forEach(b=>b.setAttribute('aria-pressed','false'))
  input.focus({preventScroll:true})
  input.select()
  break
 }
 case 'cancel':closeSheet();break
 case 'add':type=0;size=350;custom=false;add();break
 case 'bell':
 openSheet('Напоминания',`<form id="reminder"><label class="field">Напоминать о воде<input type="checkbox" name="on" ${alertOn?'checked':''}></label><button class="primary">Сохранить</button></form>`)
 break
 case 'reset':logs=initial();goal=2000;alertOn=false;render('home');break
 case 'history':day=6;render('history');break
 case 'stats':selected=6;render('stats');break
 case 'profile':case 'home':render(d.go);break
 }
})
phone.addEventListener('input',e=>{if(e.target.id==='volume'){size=e.target.valueAsNumber;update()}})
phone.addEventListener('submit',e=>{
 e.preventDefault()
 const form=e.target
 if((form.id==='drink'||form.id==='reminder')&&sheetPhase!=='open')return
 if(form.id==='drink'){
 const before=sum(logs)
 const time=new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})
 logs.unshift([type,size,time])
 const added=size
 closeSheet(()=>{
  render('home',before)
  if(before<goal&&before+added>=goal)notify('Цель на сегодня достигнута!')
 })
 }else if(form.id==='goal'){
 goal=form.elements.goalValue.valueAsNumber
 render('home')
 notify('Цель сохранена')
 }else if(form.id==='reminder'){
 alertOn=form.elements.on.checked
 closeSheet(()=>notify(alertOn?'Напоминания включены в демо':'Напоминания выключены'))
 }
})
addEventListener('keydown',e=>{
 if(!sheet.open)return
 if(e.key==='Escape'){e.preventDefault();closeSheet();return}
 if(e.key==='Tab'&&sheetPhase==='open'){
  const focusable=[...sheet.querySelectorAll('button:not(:disabled),input:not(:disabled),[tabindex="0"]')].filter(el=>!el.closest('[inert]'))
  const first=focusable[0],last=focusable[focusable.length-1]
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus({preventScroll:true})}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus({preventScroll:true})}
 }
})
function fit(){
 const narrow=innerWidth<510
 const reserve=narrow&&self!==top?54:0
 const scale=Math.min(innerWidth/390,(innerHeight-reserve)/844,1)
 phone.style.setProperty('--scale',scale)
 phone.style.top=`calc(50% + ${reserve/2}px)`
}
addEventListener('resize',fit)
fit()
render('home',0)

