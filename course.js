const first = {
  title: 'Probability',
  intro: 'How often does price hit your target before your stop? Test a liquidity sweep and fair value gap setup.',
  steps: [
    ['Define a win before you look', 'Imagine a stock trades below yesterday’s low of $100, then closes back above it. You recognize a liquidity sweep. What would count as a successful trade? A bounce of one cent? A new high? Different definitions give different answers.\n\nFor this simulation, call it a win if price reaches $103 before $99 after entry at $101. A stop first counts as a loss. Record unresolved trades separately. If one candle touches both levels, use finer data or mark the order unknown.'],
    ['Decide which trades count', 'Use five-minute candles. After the sweep, wait for a candle to close above a previously marked swing high. Look for a bullish fair value gap where candle three’s low exceeds candle one’s high.\n\nSuppose candle one reaches $101 and candle three bottoms at $101.40. Mark that gap only after the third candle closes. Count the first later return to $101 that session as your simulated entry. Skip untouched gaps and record them as no fills.'],
    ['Count outcomes', 'Probability is a number from 0 to 1. An observed win rate estimates it by dividing wins by all qualifying trades with known outcomes.\n\nIn this invented sample, 12 trades reached the target first and 8 reached the stop first. That gives 12 ÷ (12 + 8) = 0.60, or 60%. Move the slider to see what changes when more trades win.'],
    ['Ask “given what?”', 'Suppose you watched 50 sweeps. Only 20 met your full entry rules, and 12 of those won. Given a filled setup, the win rate was 12/20 = 60%. Given any sweep, the chance of seeing both a fill and a win in this sample was 12/50 = 24%.\n\nBoth answers are correct. The question determines which group belongs in the denominator. To test whether the gap helps, you would also need outcomes from a comparable entry rule without that filter.'],
    ['Put a losing streak in context', 'Assume for a moment that trades are independent and each has a fixed 40% chance of losing. The chance of losing the next three is 0.4 × 0.4 × 0.4 = 6.4%. After two losses the third still has a 40% chance of losing under those assumptions.\n\nReal setups can cluster during the same market conditions. The 60% estimate from twenty trades is uncertain. Check fresh dates with the same rules, and compare average gains, losses and costs before judging profitability.'],
    ['Check the base rate', 'Suppose you try 100 variations of a sweep strategy. In this thought experiment, only 10 have a genuine advantage after costs. Your backtest flags 8 of those 10. It also flags 9 of the other 90 just by chance.\n\nOut of 17 passing strategies, only 8 have a real advantage. That is 8 ÷ 17, or about 47%. This is Bayes’ rule in counts. We started with a 10% base rate and updated it using the test result.\n\nIn practice, you rarely know those probabilities. Write down each variation you try, choose your rules, then test them on dates you kept aside.']
  ],
  homework: [
    'Write your own rule for a sweep, structure shift, gap, entry, stop and target. Choose one instrument, session and timeframe.',
    'Replay ten consecutive qualifying setups with future candles hidden. Log target first, stop first or unresolved for each. Record no fills separately. For an offline drill, use T S T T S S T S T T (T = target, S = stop).',
    'Calculate wins ÷ resolved trades. Write the numerator, denominator and percentage. Explain one reason your next ten could differ.'
  ],
  quiz: [
    ['Of 30 sweeps, 15 filled and 9 hit target first. What was the win rate among fills if the other 6 stopped out?', ['30%', '60%', '50%'], 1, 'Divide 9 winners by 15 filled trades. Dividing by 30 answers a different question.'],
    ['When can you first confirm the three-candle gap in this exercise?', ['After candle three closes', 'At the first wick', 'When the target hits'], 0, 'The low of candle three can change until it closes.'],
    ['Two losses just occurred. Assume independent trades with a fixed 40% loss probability. What is the chance the next loses?', ['6.4%', 'Less than 40%', '40%'], 2, 'Independence means the previous outcomes do not change the next probability.'],
    ['One bar hits both stop and target. What should you do?', ['Count a win', 'Check finer data or flag it as ambiguous', 'Delete the trade'], 1, 'The bar alone cannot tell you which level came first.'],
    ['What can you conclude from 12 wins in 20 trades?', ['This sample won 60% of the time', 'The next 20 will include 12 wins', 'The setup is profitable'], 0, 'A sample describes past outcomes. Profit also depends on payoff sizes and costs.']
  ]
}
const days = [first, ...(window.later || [])]
const $ = selector => document.querySelector(selector)
const dialog = $('dialog')
const article = $('article')
const pad = n => String(n).padStart(2, '0')
const key = 'edgework-v1'
let data = {day:0, records:{}}
try { data = JSON.parse(localStorage.getItem(key)) || data } catch {}
let day, record
function save() {
  try { localStorage.setItem(key, JSON.stringify(data)) }
  catch {
    const warning = 'Storage unavailable. Keep this tab open.'
    $('footer span').textContent = warning
    if (article.querySelector('textarea')) $('.hint').textContent = warning
  }
}
function group(i) {
  return ['Trading mathematics','Backtesting','Technical analysis','Trading systems'][Math.min(3, Math.floor(i/7))]
}
const icons = [
  '<path d="M3 19V5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1ZM12 6v14"/>',
  '<path d="M13 5H5q-2 0-2 2v12q0 2 2 2h12q2 0 2-2v-7M9 15l1-4 9-9 3 3-9 9Z"/>',
  '<path d="M6 3h12q2 0 2 2v15H4V5q0-2 2-2ZM8 11l3 3 5-6"/>'
]
function icon(i) {
  return '<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65" aria-hidden="true">'+icons[i]+'</svg>'
}
function complete(r) { return !!(r?.read && r?.submitted && r?.score != null) }
function render() {
  const i = data.day
  day = days[i]
  record = data.records[i] ||= {notes:[], step:0, answers:[]}
  const count = Object.values(data.records).filter(complete).length
  $('#count').textContent = count+' / 30 days complete'
  $('#day').textContent = 'Day '+pad(i+1)
  $('#unit').textContent = group(i)
  $('#topic').textContent=day.title
  const chapters=$('#chapters')
  if(chapters.dataset.lesson!==String(i)){
    chapters.dataset.lesson=i
    chapters.replaceChildren(...day.steps.map(([title],j)=>{
      const step=document.createElement('button')
      step.textContent=title
      step.onclick=()=>{record.step=j;learn()}
      return step
    }))
  }
  Array.from(chapters.children).forEach((step,j)=>step.classList.toggle('here',j===record.step))
  $('#intro').textContent = day.intro
  $('[data-action=prev]').disabled = i===0
  $('[data-action=next]').disabled = i===days.length-1
  $('.primary').textContent = record.read?'Review lesson':record.started?'Continue lesson':'Start lesson'
  $('.watch').lastChild.textContent = 'Watch video'
  const flags = [record.read, record.submitted, record.score!=null]
  $('#status').textContent = flags.filter(Boolean).length+' of 3 complete'
  const details = [day.steps.length+' steps',day.homework.length+' exercises',day.quiz.length+' questions']
  if(record.score!=null) details[2]=record.score+' / '+day.quiz.length+' correct'
  if(record.started&&!record.read) details[0]='Step '+(record.step+1)+' of '+day.steps.length
  $('#tasks').innerHTML = ['Lesson','Homework','Quiz'].map((name,j)=>`<button data-action="${['learn','work','quiz'][j]}">${icon(j)}<span>${name}<small>${details[j]}</small></span><b>${flags[j]?'✓':'↗'}</b></button>`).join('')
  $('.study button').textContent=(record.solved?'✓ Practice again':'Practice')+' — '+drills[i][0]
  $('.study button:last-child').textContent='Review mistakes ('+missed().length+')'
  save()
}
function show(title, html, label = 'Day '+pad(data.day+1)+' / '+day.title) {
  $('#label').textContent = label
  article.innerHTML = '<h2 id="heading" tabindex="-1">'+title+'</h2>'+html
  if(!dialog.open) dialog.showModal()
  $('#heading').focus({preventScroll:true})
  dialog.scrollTop = 0
}
function button(action,title,css='primary') {
  return `<button class="${css}" data-action="${action}">${title}</button>`
}
function replay() {
  // Five-minute bars in open, high, low, close order. The gap forms on bars 4–6.
  const bars = [
    [101.2,101.5,100.4,100.6], [100.6,100.8,100.1,100.2],
    [100.2,100.5,99.5,100.3], [100.3,101,100.2,100.8],
    [100.8,102,100.7,101.8], [101.8,102.3,101.4,102.1],
    [102.1,102.2,101.6,101.7], [101.7,101.8,100.9,101.3],
    [101.3,102.5,101.2,102.3], [102.3,103.2,102,103]
  ]
  const y = price => 22+(103-price)*44
  const candles = bars.map(([open,high,low,close],i)=>{
    const x=28+i*36
    return `<g class="${close>open?'up':'down'}"><path d="M${x} ${y(high)}V${y(low)}"/>
      <rect x="${x-8}" width="16" y="${y(Math.max(open,close))}" height="${44*Math.abs(open-close)}"/></g>`
  })
  const levels = ['Stop $99','Prior low $100','Entry $101','', 'Target $103'].map((label,i)=>
    `<path class="level" d="M6 ${y(99+i)}H365"/><text x="372" y="${y(99+i)+5}">${label}</text>`)
  return `<div class="lab"><svg viewBox="0 0 490 220" role="img" aria-label="Simulated five-minute candles sweep below $100, close above $101.50 and leave a shaded gap from $101 to $101.40.">
    <rect class="zone" x="136" y="${y(101.4)}" width="225" height="17.6"/>
    ${levels.join('')}${candles.slice(0,6).join('')}<g id="future" visibility="hidden">${candles.slice(6).join('')}</g></svg>
    <p class="hint" id="decision" aria-live="polite">The shaded gap is confirmed. Has the $101 retest happened yet?</p>
    <div class="choices">${button('filled','Already filled','quiet')}${button('waiting','Still waiting','quiet')}</div></div>`
}
function learn() {
  record.started = true
  const i = record.step
  const [heading,body] = day.steps[i]
  const lab = data.day===0 && i===2
  show(heading, '<p>'+body+'</p>'+(data.day===0 && i===1?replay():'')+(lab?'<div class="lab"><label for="wins">Wins out of 20</label><output></output><input type="range" min="0" max="20" value="12" id="wins"><div id="winBars"></div></div>':'')+
    '<div class="actions">'+(i?button('back','Back','quiet'):'')+button('forward',i===day.steps.length-1?'Try the challenge':'Next step')+'</div>',day.title+' / Step '+(i+1)+' of '+day.steps.length)
  article.insertAdjacentHTML('afterbegin','<div class="step-track">'+day.steps.map(([title],j)=>`<button data-step="${j}" aria-label="Step ${j+1} — ${title}" title="${title}" aria-current="${i===j}">${j+1}</button>`).join('')+'</div>')
  article.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{record.step=Number(b.dataset.step);learn()})
  const number=data.day+1
  article.insertAdjacentHTML('beforeend',button('chartDrill','Practice on a historical chart →','option'))
  if(i===1 && (chartChecks[number] || [2,3,4,7].includes(number))){
    const exercise=document.createElement('section')
    exercise.className='chart-check'
    article.querySelector('.actions').before(exercise)
    if(chartChecks[number])chartExercise(number,exercise)
    else payoffExercise(exercise)
  }
  if($('#future')) {
    const feedback=['Candle 7 bottoms at $101.60. Your $101 order is still waiting.','Candle 8 reaches $100.90. The simulated order fills at $101. Risk is $2 per share.','Candle 9 reaches $102.50. The target is $103, so the trade is still open.','Candle 10 reaches the target first. $2 gained ÷ $2 planned risk = +1R before costs.']
    let bar=0
    $('.choices').onclick=e=>{
      const choice=e.target.closest('button')
      if(!choice)return
      if(choice.dataset.action==='advance'){
        $('#future').children[bar].setAttribute('visibility','visible')
        $('#decision').textContent=feedback[bar++]
        choice.textContent=bar===4?'Replay again':'Reveal candle '+(7+bar)
        if(bar===4)choice.dataset.action='restart'
      }else if(choice.dataset.action==='restart')learn()
      else{
        $('#decision').textContent=(choice.dataset.action==='waiting'?'Correct. ':'Look again. ')+'The gap has just formed. Only a later return to $101 can fill this order.'
        $('.choices').innerHTML=button('advance','Reveal candle 7','quiet')
      }
    }
  }
  if(lab) {
    const input = $('#wins')
    input.oninput = ()=>{
      article.querySelector('output').textContent = input.value+' / 20 = '+input.value*5+'%'
      $('#winBars').innerHTML = '<i></i>'.repeat(+input.value)+'<i class="loss"></i>'.repeat(20-input.value)
    }
    input.oninput()
  }
  render()
}
function work() {
  show('Homework',day.homework.map((task,i)=>`<label>${i+1}. ${task}<textarea placeholder="Write your answer…" rows="4"></textarea></label>`).join('')+'<p class="hint">Saved in this browser as you type.</p>'+button('submit','Finish homework'))
  article.querySelector('.hint').insertAdjacentHTML('beforebegin','<details class="solution"><summary>Check your reasoning</summary><p>'+drills[data.day][5]+'</p></details>')
  const fields = [...article.querySelectorAll('textarea')]
  function check(){ $('[data-action=submit]').disabled = fields.some(t=>!t.value.trim()) }
  fields.forEach((field,i)=>{
    field.value = record.notes[i]||''
    field.oninput = ()=>{
      record.notes[i]=field.value
      record.submitted=false
      check()
      render()
    }
  })
  check()
  save()
}
function quiz() {
  const n = record.answers.length
  if(record.score!=null) {
    show('You scored '+record.score+' / '+day.quiz.length,day.quiz.map(([q,choices,k,why],i)=>`<p><strong>${record.answers[i]===k?'Correct':'Review'} — ${q}</strong><br>${choices[k]}. ${why}</p>`).join('')+
      '<div class="actions">'+button('retry','Try again','quiet')+(!record.read?button('learn','Go to lesson'):!record.submitted?button('work','Go to homework'):data.day<29?button('next','Next day'):button('map','View progress'))+'</div>')
    return
  }
  const [q,choices,k,why] = day.quiz[n]
  show(q,choices.map((c,i)=>button('pick'+i,c,'option')).join('')+'<div role="status" id="feedback"></div>',day.title+' / Question '+(n+1)+' of '+day.quiz.length)
  article.querySelectorAll('.option').forEach((option,i)=>option.onclick=()=>{
    record.pending=i
    save()
    article.querySelectorAll('.option').forEach((b,j)=>{b.disabled=true;if(j===k)b.classList.add('correct')})
    $('#feedback').innerHTML='<p>'+(k===i?'Correct. ':'The answer is '+choices[k]+'. ')+why+'</p>'+button('confirm',n+1===day.quiz.length?'See results':'Next question')
    $('#feedback button').onclick=()=>{
      window.credit?.("Quiz answer")
      record.answers.push(i)
      delete record.pending
      if(record.answers.length===day.quiz.length) record.score = day.quiz.filter((item,j)=>record.answers[j]===item[2]).length
      render()
      quiz()
    }
    $('#feedback button').focus()
  })
  if(record.pending!=null) article.querySelectorAll('.option')[record.pending].click()
}
function list(journal) {
  let html=''
  days.forEach((d,i)=>{
    const r=data.records[i]
    if(journal&&!r?.notes.some(t=>t?.trim()))return
    if(!journal&&i%7===0&&i<28)html+='<h3>'+group(i)+'</h3>'
    html+=button((journal?'note':'day')+i,pad(i+1)+'　'+d.title+'<b>'+(complete(r)?'✓':journal?'↗':i===data.day?'Current':'')+'</b>','option')
  })
  show(journal?'Homework archive':'Curriculum',html||'<p>Your homework answers will appear here, organized by day.</p>'+button('work','Open homework'),'Edgework / 30 days')
}
function film(i) {
  show(days[i].title,`<video controls playsinline autoplay src="${i?'expectancy':'probability'}.mp4"></video><p class="hint">${i?'40% × 2R − 60% × 1R = +0.2R per trade before costs.':'12 of 20 simulated trades hit the target first. A 60% sample win rate does not predict your next trade.'}</p>`+button('library','All videos','quiet'),'Video library / Day '+pad(i+1))
}
function closePanel() { article.replaceChildren();dialog.close() }
function select(i) {
  closePanel()
  data.day=i
  render()
  window.goPage?.("course")
}
const actions = {
  practice:()=>practice(false), review:()=>review(),
  home:()=>window.goPage("home"), close:closePanel, learn, work, quiz,
  map:()=>list(false), journal:()=>list(true),
  retry:()=>{record.answers=[];record.corrected=[];delete record.score;render();quiz()},
  prev:()=>select(data.day-1),next:()=>select(data.day+1),
  back:()=>{record.step--;learn()},
  forward:()=>{
    if(record.step<day.steps.length-1){record.step++;learn();return}
    window.credit?.("Lesson")
    record.read=true
    record.step=0
    render()
    practice(true)
  },
  submit:()=>{record.submitted=true;render();quiz()},
  library:()=>show('Video library',button('film0','01　Probability','option')+button('film1','02　Expected value','option'),'Edgework / Simulated examples'),
  film0:()=>film(0),film1:()=>film(1),video:()=>data.day<2?film(data.day):actions.library(),
  resources:()=>show('Resources','<p>These exercises adapt RitOnchain’s Awesome Claude Trading course (CC BY 4.0) with original TJR-style examples. All trades are simulated. Progress and answers stay in this browser.</p><a href="https://github.com/RitOnchain/awesome-claude-trading">Original course and license ↗</a><a href="https://github.com/RitOnchain/awesome-claude-trading/blob/main/foundations/probability.md">Probability for traders ↗</a><a href="https://www.youtube.com/watch?v=NPG_BZ_83fo">TJR — How to backtest ↗</a><a href="https://www.youtube.com/watch?v=Bkt8B3kLATQ">ICT — Fair value gaps ↗</a><a href="https://www.cmegroup.com/education/courses/building-a-trade-plan">CME — Building a trade plan ↗</a>','Edgework')
}
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-action]')?.dataset.action
  if(!a)return
  if(actions[a]) actions[a]()
  else if(a.startsWith('day'))select(+a.slice(3))
  else if(a.startsWith('note')){select(+a.slice(4));work()}
})
dialog.oncancel=closePanel
render()

function practice(fromLesson) {
  const [name,question,format,answer,hint,why]=drills[data.day]
  const numeric=typeof format==='string'
  const controls=numeric
    ? '<form id="attempt"><label>Answer ('+format+')<input type="number" step="any" required autocomplete="off"></label><button class="primary">Check answer</button></form>'
    : format.map((text,i)=>button('attempt'+i,text,'option')).join('')
  show(name,'<p>'+question+'</p>'+controls+
    '<details class="solution"><summary>Give me a hint</summary><p>'+hint+'</p></details>'+
    '<div id="answer" role="status"></div><div class="actions">'+button('learn','Review lesson','quiet')+button('work',fromLesson?'Continue to homework':'Homework')+'</div>'+button('chartDrill','Mark a real chart →','option'),
    'Day '+pad(data.day+1)+' / Practice · Simulated example')
  function check(value) {
    const correct=Math.abs(value-answer)<0.000001
    if(correct)window.credit?.("Practice")
    record.solved=correct
    record.attempted=true
    render()
    $('#answer').innerHTML='<strong>'+(correct?'Correct':'Try once more')+'</strong><p>'+(correct?why:hint)+'</p>'+
      (correct?'':'<details class="solution"><summary>Show worked answer</summary><p>'+why+'</p></details>')
    if(!numeric)article.querySelectorAll('.option').forEach((option,i)=>{
      option.classList.toggle('correct',value===i&&correct)
      option.classList.toggle('incorrect',value===i&&!correct)
    })
  }
  if(numeric)$('#attempt').onsubmit=e=>{
    e.preventDefault()
    check($('#attempt input').valueAsNumber)
  }
  else article.querySelectorAll('.option').forEach((option,i)=>option.onclick=()=>check(i))
}

function missed(){
  const queue=[]
  days.forEach((lesson,i)=>{
    const r=data.records[i]
    if(!r)return
    if(r.attempted&&!r.solved)queue.push({i,practice:true})
    r.answers.forEach((answer,j)=>{
      if(answer!==lesson.quiz[j][2]&&!r.corrected?.includes(j))queue.push({i,j})
    })
  })
  return queue
}

function review(){
  const queue=missed()
  if(!queue.length){
    show('Review mistakes','<p>You’re caught up. Missed quiz questions and unfinished practice attempts will appear here.</p>'+button('practice','Practice today’s topic'),'All 30 days')
    return
  }
  const {i,j,practice:isDrill}=queue[0]
  const title='Day '+pad(i+1)+' / '+days[i].title+' · '+queue.length+' left'
  if(isDrill){
    show(drills[i][0],'<p>Retry the practice challenge from this lesson.</p>'+button('retryDrill','Open challenge'),title)
    article.querySelector('button').onclick=()=>{select(i);practice(false)}
    return
  }
  const [question,options,correct,why]=days[i].quiz[j]
  show(question,options.map((choice,n)=>button('again'+n,choice,'option')).join('')+'<div id="answer" role="status"></div>',title)
  article.querySelectorAll('.option').forEach((option,n)=>option.onclick=()=>{
    if(n!==correct){
      $('#answer').textContent='Try again. '+why
      option.disabled=true
      return
    }
    const r=data.records[i]
    r.corrected ||= []
    r.corrected.push(j)
    article.querySelectorAll('.option').forEach(b=>b.disabled=true)
    option.classList.add('correct')
    $('#answer').innerHTML='<p>'+why+'</p>'+button('review','Continue review')
    render()
  })
}
