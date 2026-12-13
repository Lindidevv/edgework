const storeKeys=['edgework.trades.v1','edgework.manual-backtest.v1','edgework.sessions']
const hosted=location.protocol!=='file:'
const auth=!hosted&&location.hash.match(/^#connect=([a-f0-9]{64})$/)
if(auth){
  localStorage.setItem('edgework.connector',auth[1])
  history.replaceState(null,'','#home')
}
async function bridge(route,body){
  if(hosted){
    if(!route.startsWith('candles?'))throw Error('This feature requires Start Edgework.cmd on your computer.')
    const response=await fetch('/api/'+route,{signal:AbortSignal.timeout(20000)})
    const value=await response.json()
    if(!response.ok)throw Error(value.error||'Market unavailable')
    return value
  }
  const token=localStorage.getItem('edgework.connector')
  if(!token)throw Error('Open Start Edgework.cmd for market data and Obsidian sync.')
  const response=await fetch('http://127.0.0.1:47832/'+route,{
    method:body?'POST':'GET',headers:{'X-Edgework':token,'Content-Type':'application/json'},
    body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(["tutor","python"].includes(route)?155000:18000)
  }).catch(()=>{throw Error('Local connector offline. Open Start Edgework.cmd.')})
  const value=await response.json()
  if(!response.ok)throw Error(value.error||'Connector unavailable')
  return value
}
const pending=new Set(JSON.parse(localStorage.getItem('edgework.pending')||'[]'))
let sending=false
function queueNote(kind){
  if(hosted)return
  pending.add(kind)
  localStorage.setItem('edgework.pending',JSON.stringify([...pending]))
  flush()
}
async function flush(){
  if(hosted){$('#sync').textContent='Saved in this browser · Obsidian sync is available on desktop.';return}
  if(sending)return
  sending=true
  const label=$('#sync')
  try{
    while(pending.size){
      const kind=[...pending][0]
      const source=localStorage.getItem(storeKeys[kind])
      label.textContent='Saving to Obsidian…'
      if(source)await bridge('sync',{kind,state:JSON.parse(source)})
      if(localStorage.getItem(storeKeys[kind])===source)pending.delete(kind)
      localStorage.setItem('edgework.pending',JSON.stringify([...pending]))
    }
    await bridge('ping')
    label.textContent='Obsidian connected · Edgework · Write personal notes in Practice review'
  }catch(e){label.textContent=(pending.size?'Saved locally · Sync pending. ':'')+e.message}
  finally{
    sending=false
    if(pending.size&&label.textContent.startsWith('Obsidian connected'))flush()
  }
}
for(const [i,key] of storeKeys.entries())if(localStorage.getItem(key))pending.add(i)
flush()
setInterval(()=>{if(pending.size)flush()},30000)

const routes=[
  ['drill','Chart challenge','Mark a sweep, gap and order block. Get your plan graded.'],
  ['replay','Market replay','Reveal real candles, mark zones and practice entries.'],
  ['risk','Position sizing','Set a loss limit and work out share quantity.'],
  ['backtest','Strategy tests','Log results in R and stress-test your rules.'],
  ['expectancy','Expected value','See how payoff and fees change your average.'],
  ['journal','Trade journal','Review closed trades and grade your execution.']
]
$('#lab').innerHTML='<h2>Practice</h2><p>Choose a guided challenge for feedback or use replay to test your own ideas.</p>'+['Chart practice','Planning and analysis'].map((title,i)=>'<h3>'+title+'</h3><div class="routes">'+routes.slice(i?2:0,i?5:2).map(([id,title,info])=>`<a href="#${id}">${title} ↗<small>${info}</small></a>`).join('')+'</div>').join('')
for(const lead of document.querySelectorAll('.tool .lead')){
  if(!lead.closest('#journal'))lead.insertAdjacentHTML('afterbegin','<a href="#lab">← Practice</a>')
}
$('#backtest .lead').insertAdjacentHTML('beforeend','<p><a href="#replay">Open candle replay →</a></p>')
const habit=JSON.parse(localStorage.getItem('edgework.habit')||'{"dates":{},"goal":4}')
function dateKey(offset=0){
  const now=new Date()
  return new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()+offset)).toISOString().slice(0,10)
}
function credit(activity){
  const today=habit.dates[dateKey()] ||= []
  if(!today.includes(activity))today.push(activity)
  localStorage.setItem('edgework.habit',JSON.stringify(habit))
  window.dispatchEvent(new Event('practicecredit'))
  if(document.body.dataset.page==='progress')progressPage()
}
function progressPage(){
  let streak=0
  const start=habit.dates[dateKey()]?0:-1
  while(habit.dates[dateKey(start-streak)])streak++
  const week=Array.from({length:7},(_,i)=>dateKey(i-6))
  const active=week.filter(d=>habit.dates[d]).length
  const sessions=JSON.parse(localStorage.getItem('edgework.sessions')||'[]')
  const predictions=sessions.reduce((sum,s)=>sum+s.total,0)
  const hits=sessions.reduce((sum,s)=>sum+s.right,0)
  const trades=JSON.parse(localStorage.getItem(storeKeys[0])||'[]')
  const unrated=trades.filter(t=>!t.execution||t.execution==='Unrated').length
  const records=Object.values(data.records)
  const answered=records.reduce((sum,r)=>sum+r.answers.length,0)
  const right=Object.entries(data.records).reduce((sum,[i,r])=>sum+r.answers.filter((a,j)=>a===days[i].quiz[j][2]).length,0)
  $('#progress').innerHTML=`<h2>Your routine</h2><p>A chart decision, a quiz answer or a completed exercise earns a practice day.</p>
  <div class="sheet"><h3>${streak?streak+' day streak':'Start with one chart'}</h3>
  <div class="week">${week.map(d=>'<span class="'+(habit.dates[d]?'earned':'')+'">'+d.slice(5)+(habit.dates[d]?' ✓':'')+'</span>').join('')}</div>
  <label>Weekly practice goal <select id="goal">${week.map((_,i)=>'<option>'+(i+1)+'</option>').join('')}</select></label>
  <p>${active} of ${habit.goal} days · ${active>=habit.goal?'Goal reached':(habit.goal-active)+' more to reach your goal'}</p>
  <p>${records.filter(complete).length} / 30 course days complete${answered?' · '+right+' / '+answered+' quiz answers correct':''}</p>
  ${missed().length?'<button class="transfer" data-action="review">Review mistakes ('+missed().length+')</button>':'<a href="#course">Open course →</a>'}
  </div><div class="sheet"><h3>Market practice</h3>
  <p>${predictions?hits+' of '+predictions+' predictions correct, excluding ties · ':''}${trades.length} journal entries</p>
  <p>${unrated?unrated+' trades still need a grade. Open Edit in your journal and mark whether you followed your plan.':'Predict the next candle, then compare your reading with the result. Direction accuracy alone does not measure profitability.'}</p>
  <div class="strip"><a href="#replay">Start a market test →</a><a href="#journal">Grade execution →</a></div></div>`
  $('#goal').value=habit.goal
  $('#goal').onchange=e=>{
    habit.goal=Number(e.target.value)
    localStorage.setItem('edgework.habit',JSON.stringify(habit))
    goPage('progress')
  }
}
const studioPages=['tutor','builder','analytics','python','library']
function goPage(id){
  if(!['home','course','quant','films','lab','progress',...studioPages,...routes.map(r=>r[0])].includes(id))id='home'
  if(location.hash!=='#'+id) history.pushState(null,'','#'+id)
  document.body.dataset.page=id
  for(const section of document.querySelectorAll('main>section')){
    const page=section.matches('#syllabus,.agenda')?'course':section.classList.contains('dailySteps')?'home':section.id||'home'
    section.hidden=section.id==='research'?!studioPages.includes(id):section.id==='tracks'?!['course','quant'].includes(id):page!==id
  }
  if(id==='course'||id==='quant')localStorage.setItem('edgework.track',id)
  for(const link of document.querySelectorAll('nav a')){
    const top=studioPages.includes(id)?'tutor':['risk','expectancy','backtest','drill','replay'].includes(id)?'lab':id==='quant'?'course':id
    if(link.hash==='#'+top)link.setAttribute('aria-current','page')
    else link.removeAttribute('aria-current')
  }
  if(id==='progress')progressPage()
  window.scrollTo({top:0,behavior:'instant'})
  window.dispatchEvent(new Event('pagechange'))
}
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]')
  if(!link||e.ctrlKey||e.metaKey)return
  e.preventDefault()
  goPage(link.matches('nav a[href="#course"]')?(localStorage.getItem('edgework.track')||'quant'):link.hash.slice(1))
})
window.addEventListener('popstate',()=>goPage(location.hash.slice(1)))
goPage(location.hash.slice(1))

