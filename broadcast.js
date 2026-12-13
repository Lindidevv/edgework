(()=>{
  const key='edgework.broadcast.v1'
  const state=JSON.parse(localStorage.getItem(key)||'{"calls":[],"watched":{},"positions":{}}')
  const store=()=>localStorage.setItem(key,JSON.stringify(state))
  const drillsLog=()=>JSON.parse(localStorage.getItem('edgework.chartLessons')||'{}')
  const px=n=>n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
  const utc=t=>new Date(t*1000).toISOString().slice(0,16).replace('T',' ')
  const deck=window.decisionDeck
  let current,answer
  state.finishes ||= {}
  state.reminders ||= {}
  const weeklyCount=()=>Array.from({length:7},(_,i)=>habit.dates[dateKey(-i)]).filter(Boolean).length
  function welcome(){
    const today=dateKey()
    const last=Object.keys(state.finishes).filter(d=>d<today).sort().at(-1)
    const name=state.name?', '+state.name:''
    const finish=state.finishes[today]
    $('#greeting').textContent=(finish?'Session complete':last||state.calls.some(v=>v.date<today)?'Welcome back':'Your daily practice')+name
    const reminder=last&&state.reminders[last]
    $('#lastVisit').textContent=finish?'You scored '+finish.score+'/100 on '+finish.symbol+'. '+(state.reminders[today]?'Your reminder is saved for next time.':'Leave yourself a tip for next time.'):reminder?'Your last note · “'+reminder+'”':last?'Last session · '+state.finishes[last].symbol+' · '+state.finishes[last].score+'/100. '+state.finishes[last].focus:'One chart, one explanation and a graded setup.'
    $('#preferences').textContent=weeklyCount()+' / '+habit.goal+' days · My routine'
  }
  $('#preferences').onclick=()=>{
    show('My routine',`<form id="routine"><label>What should we call you? <small>(optional)</small><input id="nickname" maxlength="32" autocomplete="given-name" placeholder="First name"></label>
      <label>Weekly practice goal (days) <select id="targetDays">${Array.from({length:7},(_,i)=>'<option>'+(i+1)+'</option>').join('')}</select></label>
      <p>One chart decision, a quiz answer or a completed exercise earns a practice day. Your name and goal stay in this browser.</p>
      <button class="primary">Save routine</button></form>`,'Personal settings')
    $('#nickname').value=state.name||''
    $('#targetDays').value=habit.goal
    $('#routine').onsubmit=e=>{
      e.preventDefault()
      state.name=$('#nickname').value.trim()
      habit.goal=+$('#targetDays').value
      localStorage.setItem('edgework.habit',JSON.stringify(habit))
      store();welcome();closePanel()
    }
  }
  function openPractice(){
    closePanel()
    window.challengeIndex=current.caseId
    goPage('drill')
  }
  function explained(){return answer&&(answer.read||state.reviews?.['play-'+state.index])}
  function graded(){return answer&&drillsLog()[current.caseId]?.graded&&state.finishes[dateKey()]?.index===state.index}
  function sessionSteps(){
    const track=$('#lessonRun')
    const labels=['Make a call','Watch or read','Mark the setup']
    const done=[!!answer,!!explained(),!!graded()]
    track.innerHTML=labels.map((label,i)=>'<button '+(i===done.indexOf(false)?'aria-current="step" ':'')+(i&&!done[i-1]?'disabled ':'')+'class="'+(done[i]?'checked':'')+'"><b>'+(done[i]?'✓':i+1)+'</b>'+label+'</button>').join('')
    track.children[0].onclick=()=>{if(answer)$('#readCall').click();else $('[data-pick]').focus()}
    track.children[1].onclick=()=>watch(answer.topic,true)
    track.children[2].onclick=openPractice
    $('#nextCall').hidden=!answer
    welcome()
  }
  function rememberResult({idx,score,misses}){
    if(!answer||current?.caseId!==idx||state.date!==dateKey())return
    state.finishes[dateKey()]={index:state.index,symbol:current.symbol,score,focus:misses.length?'Next focus · '+misses[0]:'All seven checks passed.'}
    store()
  }
  addEventListener('setupgraded',e=>rememberResult(e.detail))
  window.finishPractice=idx=>{
    const result=drillsLog()[idx]
    const today=dateKey()
    state.finishes[today]={index:answer&&current?.caseId===idx?state.index:null,symbol:chartData[idx].symbol,score:result.score,focus:result.attempts?.at(-1)?.misses[0]?'Next focus · '+result.attempts.at(-1).misses[0]:'Chart reviewed.'}
    store()
    writeNote()
  }
  function writeNote(){
    const today=dateKey(),finish=state.finishes[today]
    show('Session complete',`<p>You scored <b>${finish.score}/100</b> on ${finish.symbol}. ${finish.focus}</p>
      <form id="noteForm"><label>What do you want to remember tomorrow?
      <textarea rows="3" maxlength="160" id="carry" placeholder="Wait for the candle to close before I decide."></textarea></label>
      <p class="hint">This private note will appear on Today when you return.</p>
      <div class="strip"><button class="primary">Save and finish</button><button type="button" id="skipNote">Finish without editing</button></div></form>`,'Today / '+today)
    $('#carry').value=state.reminders[today]||''
    const leave=()=>{closePanel();goPage('home')}
    $('#skipNote').onclick=leave
    $('#noteForm').onsubmit=e=>{e.preventDefault();state.reminders[today]=$('#carry').value.trim();store();leave()}
  }
  function launch(){
    const today=dateKey()
    if(state.date!==today){
      state.date=today
      const previous=state.index
      state.index=(previous==null?0:previous+1)%deck.length
      const book=drillsLog()
      for(let n=0;n<deck.length;n++){
        const index=(state.index+n)%deck.length
        if(!book[deck[index].caseId]?.graded&&deck[index].caseId!==deck[previous]?.caseId){state.index=index;break}
      }
      state.answer=null
      store()
    }
    current=deck[state.index]
    answer=state.answer
    const {symbol,t,bars}=current
    $('#marketName').textContent=symbol+'  /  5 MIN'
    $('#provider').textContent=(symbol.includes('USD')?'Coinbase':'Yahoo Finance')+' · '+utc(t)+' UTC'
    $('#onAir').setAttribute('aria-label',symbol+' historical candles. Last candle high '+px(bars.at(-1)[2])+', low '+px(bars.at(-1)[3])+', close '+px(current.c)+'. Use arrow keys to inspect.')
    showCall()
    plot()
  }
  function showCall(){
    const {level,upper,breakout,c}=current
    const point=upper?'high':'low'
    const desk=$('#decisionDesk')
    if(!answer){
      desk.innerHTML=`<p>The dashed line marks the ${point} of the previous 10 candles at <b>$${px(level)}</b>. Where did the last candle close?</p>
        <div class="choices-air"><button data-pick="0">Sweep<small>Back inside</small></button><button data-pick="1">Breakout<small>Beyond the line</small></button></div>
        <button id="explain">How to read this chart</button>`
      $('#explain').onclick=()=>show('Look for the close','<p>The dashed line marks the highest high or lowest low of the ten candles before the last one. The thin wick shows the full range. The thicker body connects the open and close.</p><p>Lime candles close at the top of the body. White candles close at the bottom. For this exercise, a move through the line that closes back inside is a sweep. A close beyond the line is a breakout. Neither predicts the next move.</p>'+button('close','Make my call'),'Historical chart / 5 minutes')
      for(const btn of desk.querySelectorAll('[data-pick]'))btn.onclick=()=>{
        if(answer)return
        answer=state.answer={date:dateKey(),index:state.index,correct:Boolean(+btn.dataset.pick)===breakout,topic:breakout?16:15}
        state.retrained ||= {}
        state.retrained[state.index]=answer.correct
        state.calls.push({...answer});store();credit('Chart decision')
        showCall();plot();coach()
        $('#watchCall').focus({preventScroll:true})
      }
    }else{
      const ready=explained()
      const done=graded()
      const partial=drillsLog()[current.caseId]?.dir
      desk.innerHTML=`<p><b>${answer.correct?'Correct.':'Look again.'} It’s a ${breakout?'breakout':'sweep'}.</b> Price closed at $${px(c)}, ${breakout?'outside':'back inside'} the prior range. The wick crossed $${px(level)}.</p>
        <div class="choices-air"><button id="watchCall">${done?'Review my score':ready?(partial?'Resume chart practice':'Mark the setup'):((state.positions['play-'+state.index]?'Resume video ':'Watch breakdown ')+play)}</button></div><button id="readCall">Read the explanation →</button>`
      $('#watchCall').onclick=()=>ready||done?openPractice():watch(answer.topic,true)
      $('#readCall').onclick=()=>debrief()
    }
    sessionSteps()
  }
  function debrief(){
    const {level,upper,breakout,c,bars,symbol}=current
    answer.read=true;store();showCall()
    const wick=bars.at(-1)[upper?2:3]
    show('Follow the closing price',`<p>On this ${symbol} chart, the previous ten candles established a ${upper?'high':'low'} of <b>$${px(level)}</b>. The final wick reached $${px(wick)}. That proves price traded past the level.</p>
    <p>The close was $${px(c)}, <b>$${px(Math.abs(c-level))} ${c>level?'above':'below'} the line</b>. ${breakout?'That meets the closing-break rule. It does not guarantee continuation.':'The level was reclaimed. A sweep alone does not establish a reversal.'}</p>
    <p>Now mark the sweep, gap and order block on a related ${symbol} chart. Choose your prices before grading.</p><button class="primary" id="goDrill">Practice on ${symbol}</button>`,'Decision review / '+utc(current.t)+' UTC')
    $('#goDrill').onclick=openPractice
  }
  const svg=$('#onAir')
  function plot(replay=false){
    if(!current||!svg.clientWidth)return
    const {bars,level,upper,c}=current
    const w=svg.clientWidth,h=svg.clientHeight,right=w<450?68:90
    const W=w-right,H=h-28,dx=W/bars.length
    const max=Math.max(...bars.map(r=>r[2])),min=Math.min(...bars.map(r=>r[3]))
    const y=p=>H*(.13+.74*(max-p)/(max-min)),x=i=>dx*(i+.5)
    const path=(d,color,more='')=>`<path d="${d}" stroke="${color}" fill="none" ${more}/>`
    const txt=(x,y,v,more='')=>`<text x="${x}" y="${y}" ${more}>${v}</text>`
    let s=''
    const ticks=w<450?4:6
    for(let i=0;i<=ticks;i++){
      const a=H*i/ticks
      s+=path('M0 '+a+'H'+W,'#ffffff34')
      if(Math.abs(a-y(level))>20)s+=txt(W+9,a+4,px(max-(i/ticks-.13)*(max-min)/.74))
    }
    for(let i=0;i<bars.length;i+=Math.ceil(bars.length/(w<460?4:6))){
      s+=path('M'+x(i)+' 0V'+H,'#ffffff24')+txt(x(i)-dx*.45,H+22,utc(bars[i][0]).slice(11))
    }
    s+='<rect x="'+(W-dx)+'" width="'+dx+'" height="'+H+'" fill="#ffffff17"/>'
    bars.forEach(([,o,hi,l,cl],i)=>{
      const a=x(i),color=cl>=o?'#dfff48':'#fff'
      s+=`<g class="${replay?'candle':'printed'}" style="--delay:${i*125}ms">${path('M'+a+' '+y(hi)+'V'+y(l),color,'stroke-width="2"')}<rect x="${a-dx*.28}" y="${y(Math.max(o,cl))}" width="${dx*.56}" height="${Math.max(2,Math.abs(y(o)-y(cl)))}" fill="${color}"/></g>`
    })
    s+=path('M0 '+y(level)+'H'+W,'#ffdf86','stroke-dasharray="6 4" stroke-width="2"')+`<rect x="${W}" y="${y(level)-13}" width="${right}" height="26" rx="3" fill="#ffe095"/>`+txt(W+right/2,y(level)+4,px(level),'class="tag" text-anchor="middle"')
    if(answer){
      const a=x(bars.length-1),b=y(c),dy=c>level?-1:1
      s+='<g class="spot"><circle cx="'+a+'" cy="'+b+'" r="9" stroke="#ffcf70" fill="none" stroke-width="2.5"/>'+path('M'+(a-8)+' '+(b+5*dy)+'l-18 '+(16*dy)+'h-30','#ffcf70','stroke-width="2"')+'</g>'
    }
    svg.innerHTML=s+'<g id="hair"></g>'
    let at=bars.length-1
    function inspect(i,hover=true){
      at=Math.max(0,Math.min(bars.length-1,i))
      const [t,o,hi,l,cl]=bars[at]
      $('#quoteLine').innerHTML=[utc(t).slice(11),'O '+px(o),'H '+px(hi),'L '+px(l),'C '+px(cl)].map(label=>'<span>'+label+'</span>').join('')
      $('#hair').innerHTML=hover?path('M'+x(at)+' 0V'+H+'M0 '+y(cl)+'H'+W,'#fff','stroke-dasharray="3 3"'):''
    }
    inspect(at,false)
    svg.onpointermove=e=>inspect(Math.floor((e.clientX-svg.getBoundingClientRect().left)/dx))
    svg.onpointerleave=svg.onblur=()=>inspect(bars.length-1,false)
    svg.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();inspect(at+(e.key==='ArrowLeft'?-1:1))}}
  }
  $('#reRun').onclick=()=>plot(true)
  $('#nextCall').onclick=()=>{
    state.answer=null;state.date=dateKey();state.index=(state.index+1)%deck.length
    store();launch();coach()
  }
  const play='<svg width="19" height="19" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5 2L18 10L5 18Z"/></svg>'
  function watch(i,call=false){
    const ep=call?commentaryTracks[state.index]:episodes[i]
    const id=call?'play-'+state.index:i
    show(call?ep[0]+' · '+ep[3].split('|')[0]:ep[0],`<video id="film" controls autoplay playsinline preload="metadata" src="films/${call?id:pad(i+1)}.mp4"></video>
    <div class="actions"><button class="primary" id="follow">${call?'Review my chart':'Read the lesson'}</button><button data-action="library">More videos</button></div>
    <div class="strip speed"><label>Speed <select id="rate"><option value="0.75">0.75×</option><option selected value="1">1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option></select></label><button id="restartFilm">Start over</button><small id="seen"></small></div>
    <details class="script"><summary>Read transcript</summary>${ep.slice(1).map(line=>'<p>'+line.split('|')[1]+'</p>').join('')}</details>`,call?'Chart breakdown / '+utc(current.t)+' UTC':'Film room / '+days[i].title+' · Simulated example')
    const video=$('#film')
    const display=()=>$('#seen').textContent=(call?state.reviews?.[id]:state.watched[id])?'Watched':''
    display()
    video.onloadedmetadata=()=>{if(state.positions[id]&&state.positions[id]<video.duration-1)video.currentTime=state.positions[id]}
    video.ontimeupdate=()=>{
      if(video.currentTime>0){state.positions[id]=Math.floor(video.currentTime);store()}
    }
    video.onended=()=>{
      state.reviews ||= {}
      if(call)state.reviews[id]=true
      else state.watched[id]=true
      state.positions[id]=0;store();display();shelf()
      if(call){showCall();$('#follow').textContent='Review and practice'}
    }
    video.onerror=()=>$('#seen').textContent='Playback unavailable. Open the transcript below.'
    $('#restartFilm').onclick=()=>{video.currentTime=0;video.play()}
    $('#rate').onchange=e=>video.playbackRate=+e.target.value
    $('#follow').onclick=()=>{if(call)debrief();else{select(i);learn()}}
  }
  actions.video=()=>watch(data.day)
  actions.library=()=>{closePanel();goPage('films')}
  function poster(i){
    const theme=[0,1,2,3,2,0,3,1,1,3,0,2,3,2,1,0,3,0,2,1,0,2,1,3,2,1,3,0,1,3][i]
    const motifs=[
      Array.from({length:11},(_,k)=>`<ellipse cx="290" cy="108" rx="${18+k*9}" ry="${24+k*11}" transform="rotate(${k*9} 290 108)" stroke-width="4"/>`).join(''),
      Array.from({length:8},(_,k)=>`<path d="M${145+k*28} 240V${128-k*15}h15v140" stroke-width="7"/>`).join(''),
      Array.from({length:9},(_,k)=>`<path d="M140 ${185+k*12}L240 ${68+k*12}l54 37L395 ${-18+k*12}" stroke-width="6"/>`).join(''),
      Array.from({length:14},(_,k)=>`<ellipse cx="${205+k*10}" cy="105" rx="47" ry="123" transform="rotate(30 ${205+k*10} 105)" stroke-width="3"/>`).join('')
    ]
    const bars=chartData[i].rows.slice(-8)
    const lo=Math.min(...bars.map(b=>b[3])),hi=Math.max(...bars.map(b=>b[2]))
    const py=v=>182-156*(v-lo)/(hi-lo)
    const mark=bars.map(([,o,h,l,c],j)=>'<path stroke-width="3" d="M'+(209+23*j)+' '+py(h)+'V'+py(l)+'"/><path stroke-width="14" d="M'+(209+23*j)+' '+py(o)+'V'+py(c)+'"/>').join('')
    const design=[8,14,15,16,17,18,19,22,26,28].includes(i)?mark:'<g transform="rotate('+(i*13%44-14)+' 280 110)">'+motifs[theme]+'</g>'
    return `<button class="cover tone${theme}" data-film="${i}"><span class="artwork"><svg viewBox="0 0 380 210" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="currentColor">${design}</svg><b>${episodes[i][0]}</b><span>${play}</span><small>${state.watched[i]?'Watched':state.positions[i]?'Resume':'EP '+pad(i+1)}</small></span><strong>${days[i].title}</strong></button>`
  }
  function next(){
    const last=localStorage.getItem('edgework.lastChart')
    const draft=drillsLog()[last]
    if(draft?.dir&&!draft.graded)return {i:8,title:'Resume '+chartData[last].symbol,why:'Your chart marks and plan are saved. Pick up where you left off.',run:()=>{window.challengeIndex=+last;goPage('drill')}}
    const priority=window.adaptCourse?.()
    if(priority)return priority
    const recent=Object.entries(drillsLog()).filter(([,v])=>v.attempts?.at(-1).misses.length).sort((a,b)=>b[1].attempts.at(-1).when-a[1].attempts.at(-1).when)[0]
    const map={'Liquidity sweep':15,'Fair value gap':8,'Order block':14,'Direction':16,'Entry':21,'Stop loss':4,'Take profit':2}
    if(recent){
      const error=recent[1].attempts.at(-1).misses[0]
      return {i:map[error]??8,title:'Retry chart '+pad(+recent[0]+1),why:'Your '+error.toLowerCase()+' needs another look. Compare the reference, then try again.',run:()=>{window.challengeIndex=+recent[0];goPage('drill')}}
    }
    if(missed().length){
      const i=missed()[0].i
      return {i,title:'Review '+days[i].title.toLowerCase(),why:'You have '+missed().length+' missed questions or unfinished challenges.',run:review}
    }
    if(answer&&drillsLog()[current.caseId]?.score!==100){
      return {i:answer.topic,title:answer.correct?'Build on that read':'Review the close',why:answer.correct?'Mark the full setup and get feedback on your plan.':'Review the wick and close, then mark the setup yourself.',run:debrief}
    }
    const retry=state.calls.findLast(call=>!call.correct&&!state.retrained?.[call.index]&&call.date!==dateKey())
    if(retry)return {i:retry.topic,title:'Revisit '+deck[retry.index].symbol,why:'You missed this close on '+retry.date+'. Test the rule again.',run:()=>{
      state.index=retry.index;state.answer=null;store();goPage('home')
    }}
    const i=complete(record)?days.findIndex((_,j)=>!complete(data.records[j])):data.day
    return {i:Math.max(0,i),title:i===-1?'Practice a fresh plan':days[i].title,why:i===-1?'All 30 days complete. Try a new chart.':'Day '+pad(i+1)+' / '+group(i)+' · '+(data.records[i]?.started?'Continue your lesson':'Start with a worked example'),run:()=>{if(i===-1)goPage('drill');else{select(i);learn()}}}
  }
  function shelf(){
    const list=[...new Set([next().i,data.day,...[8,4,16,1,2,3,...days.keys()].filter(i=>!state.watched[i]),8,4,16,1,2,3])].slice(0,4)
    $('#shelf').innerHTML=list.map(poster).join('')
    if(document.body.dataset.page==='films')library()
  }
  function library(){
    const list=days.map((d,i)=>i).filter(i=>!$('#searchFilm').value||[episodes[i][0],days[i].title,group(i)].join(' ').toLowerCase().includes($('#searchFilm').value.toLowerCase()))
    $('#library').innerHTML=list.map(poster).join('')||'<p>No matches. Try “risk” or “gap”.</p>'
    $('#totalSeen').textContent=Object.keys(state.watched).length+' of 30 watched'
  }
  $('#films').innerHTML='<div class="desk-title"><h2>Film room</h2><span id="totalSeen"></span></div><input id="searchFilm" type="search" placeholder="Search videos" aria-label="Search videos"><div id="library"></div><div class="strip originals"><strong>Original explainers</strong><button data-action="film0">Probability</button><button data-action="film1">Expected value</button></div>'
  $('#searchFilm').oninput=library
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-film]')
    if(b)watch(+b.dataset.film)
  })
  function coach(){
    let streak=0
    const start=habit.dates[dateKey()]?0:-1
    while(habit.dates[dateKey(start-streak)])streak++
    $('#runDays').textContent=streak?streak+' day streak':'Start a streak'
    const task=next()
    const finished=state.finishes[dateKey()]
    const hasReview=task.title.startsWith('Retry ')||task.title.startsWith('Resume ')||task.title.startsWith('Revisit ')||missed().length
    $('#coach').hidden=!finished&&!hasReview
    $('#coach').innerHTML=`<div><strong>${finished?'Today':'Saved practice'}</strong><b>${task.title}</b></div><span>${task.why}</span><button id="coachGo">Continue →</button>`
    $('#coachGo').onclick=task.run
    if(finished){
      const note=document.createElement('button')
      note.id='noteToday';note.textContent=state.reminders[dateKey()]?'Edit my note':'Note for tomorrow'
      note.onclick=writeNote
      $('#coach').append(note)
    }
    shelf()
  }
  function scores(){
    const all=state.calls
    const right=list=>list.filter(v=>v.correct).length
    const recent=all.slice(-10),prior=all.slice(-20,-10)
    const log=Object.values(drillsLog()).filter(v=>v.attempts?.length)
    const improvement=log.filter(v=>v.score>v.attempts[0].score).length
    const task=next()
    $('#progress').insertAdjacentHTML('afterbegin',`<div class="recap"><h2>Your decisions</h2><p>${recent.length?right(recent)+' of the last '+recent.length+' chart calls correct.':'Make your first chart call on Today.'} ${prior.length?'Previous '+prior.length+' calls · '+right(prior)+' correct.':''}</p>
    <div class="marks-air">${recent.map(v=>'<span class="'+(v.correct?'good':'bad')+'">'+(v.correct?'Correct':'Review')+'</span>').join('')}</div>
    <p>${log.length?'Improved scores on '+improvement+' of '+log.length+' graded '+(log.length===1?'chart':'charts')+'. ':''}${Object.keys(state.watched).length?Object.keys(state.watched).length+' videos watched.':''}</p>
    <button id="coached">${task.title} →</button><div id="recentCalls"></div></div>`)
    if(!all.length&&!log.length&&!missed().length){
      $('#coached').textContent='Try today’s chart →'
      $('#coached').onclick=()=>goPage('home')
    }else $('#coached').onclick=task.run
    const rows=[...recent].reverse()
    if(rows.length){
      $('#recentCalls').innerHTML='<details><summary>Review recent calls</summary>'+rows.map((r,j)=>{
        const {symbol,t,breakout}=deck[r.index]
        return '<button data-revisit="'+j+'">'+symbol+' · '+utc(t)+' UTC · '+(r.correct?'Correct':'Missed')+' '+(breakout?'breakout':'sweep')+' · Retry →</button>'
      }).join('')+'</details>'
      for(const b of document.querySelectorAll('#recentCalls button'))b.onclick=()=>{
        state.index=rows[+b.dataset.revisit].index;state.answer=null;state.date=dateKey();store();goPage('home')
      }
    }
  }
  function refresh(){
    if(document.body.dataset.page==='home'){launch();coach()}
    if(document.body.dataset.page==='films')library()
    if(document.body.dataset.page==='progress')scores()
  }
  window.addEventListener('practicecredit',()=>{coach();if(document.body.dataset.page==='progress')queueMicrotask(()=>{if(!$('.recap'))scores()})})
  addEventListener('pagechange',refresh)
  dialog.addEventListener('close',()=>{coach();if(document.body.dataset.page==='progress')goPage('progress')})
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&state.date!==dateKey())refresh()})
  new ResizeObserver(()=>plot()).observe(svg)
  if(document.body.dataset.page!=='home')launch()
  coach();refresh()
})()

