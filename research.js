(()=>{
  const root=document.querySelector('#research'), q=s=>root.querySelector(s)
  const {stats,journal,csv,simulate}=Analysis
  const get=(k,f)=>JSON.parse(localStorage.getItem('edgework.'+k)||'null')??f
  const put=(k,v)=>localStorage.setItem('edgework.'+k,JSON.stringify(v))
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const fmt=x=>x==null?'—':x.toFixed(2)
  const names=Object.keys(readings), scripts=names.filter(n=>n.startsWith('code/strategies/')&&n.endsWith('.py'))
  const ledger=()=>journal(get('trades.v1',[]))
  const group=(rows,key)=>Object.entries(Object.groupBy(rows,t=>t[key]||'Unrated')).sort((a,b)=>b[1].length-a[1].length)
  const summary=rows=>{
    const {curve,...numbers}=stats(rows)
    return JSON.parse(JSON.stringify(numbers,(k,v)=>typeof v==='number'?+v.toFixed(3):v))
  }
  const book=()=>get('manual-backtest.v1',{sets:[]}).sets.filter(s=>!s.demo&&s.trades.length)
  const source=(n,label=n)=>'<button class="link" data-source="'+esc(n)+'">'+esc(label)+'</button>'
  let doc=get('reading','learning-map/README.md'), search='',question='',extra=null,runResult,pythonResult,thread=get('chat',[]),waiting=false
  const titles={tutor:'Your coach',analytics:'Trade review',library:'Course library',python:'Python lab',builder:'Strategy builder'}
  function render(){
    const id=document.body.dataset.page
    if(!Object.hasOwn(titles,id))return
    root.innerHTML='<div class="tabs">'+studioPages.map(k=>'<a '+(id===k?'aria-current="page"':'')+' href="#'+k+'">'+titles[k]+'</a>').join('')+'</div><h2>'+titles[id]+'</h2><div id="workspace"></div>'
    ;({library,tutor,analytics,python,builder})[id]()
    if(hosted&&['python','tutor'].includes(id)){
      const action=q(id==='python'?'#execute':'#send')
      action.disabled=true
      action.textContent='Desktop only'
      action.insertAdjacentHTML('afterend','<p>For Python and Codex, <a href="https://github.com/Lindidevv/edgework#get-started" target="_blank" rel="noopener">set up Edgework on your computer ↗</a>. Online progress stays in this browser.</p>')
    }
  }
  function layout(a,b,wide=false){
    q('#workspace').innerHTML='<div class="grid '+(wide?'wide':'')+'"><div>'+a+'</div><div>'+b+'</div></div>'
  }
  function ask(prompt,context){
    question=prompt;extra=context;goPage('tutor')
  }
  document.addEventListener('click',e=>{
    const button=e.target.closest('[data-source]')
    if(!button)return
    const path=button.dataset.source.split('#')[0]
    if(Object.hasOwn(readings,path)){doc=path;put('reading',doc);goPage('library')}
  })
  function library(){
    const body=readings[doc]
    layout(`<aside><h3>${names.length} files</h3><p>RitOnchain · ${names.filter(n=>n.endsWith('.md')).length} readings</p>
      <input id="searchFiles" type="search" placeholder="Search all files" aria-label="Search full text" value="${esc(search)}">
      <select id="folder" aria-label="Topic"><option value="">All collections</option>${[...new Set(names.filter(n=>n.includes('/')).map(n=>n.split('/')[0]))].map(n=>'<option>'+n+'</option>').join('')}</select>
      <div id="results"></div></aside>`,`<article><strong>${esc(doc)}</strong>
      <div class="actions"><button id="explain">Ask about this</button>${scripts.includes(doc)?'<button id="launch">Run in Python lab</button>':''}<a target="_blank" rel="noreferrer" href="${RitCourse.base+esc(doc)}">Original ↗</a></div>
      <div id="reading"></div><p>Based on awesome-claude-trading by RitOnchain · ${source('LICENSE','Credits and licenses')}</p></article>`,true)
    function filter(){
      search=q('#searchFiles').value
      const word=search.toLowerCase(),prefix=q('#folder').value
      const hits=names.filter(n=>(!prefix||n.startsWith(prefix+'/'))&&(n.toLowerCase().includes(word)||readings[n]?.toLowerCase().includes(word)))
      hits.sort((a,b)=>Number(b.toLowerCase().includes(word))-Number(a.toLowerCase().includes(word)))
      q('#results').innerHTML=hits.map(n=>source(n)).join('')||'No matches'
    }
    q('#searchFiles').oninput=q('#folder').onchange=filter;filter()
    const page=q('#reading')
    const resolve=href=>{
      const url=new URL(href,'https://local.invalid/'+doc)
      const path=decodeURIComponent(url.pathname.slice(1))
      return url.hostname==='local.invalid'?(path.endsWith('/')?path+'README.md':path):null
    }
    if(body===null)page.innerHTML='<img alt="Course banner" src="vendor/awesome-claude-trading/'+esc(doc)+'">'
    else if(doc.endsWith('.md')){
      page.innerHTML=DOMPurify.sanitize(marked.parse(body.replace(/<img[^>]*>/gi,'').replace(/!\[([^\]]*)\]\([^)]+\)/g,'$1')),{ALLOWED_TAGS:'a p h1 h2 h3 h4 h5 h6 pre code ul ol li strong em table thead tbody tr th td hr br blockquote details summary del'.split(' '),ALLOWED_ATTR:['href']})
      for(const a of page.querySelectorAll('a[href]')){
        const href=a.getAttribute('href'),path=resolve(href)
        if(href.startsWith('#')){
          a.onclick=e=>{e.preventDefault();e.stopPropagation();[...page.querySelectorAll('h1,h2,h3,h4')].find(h=>h.textContent.toLowerCase().replace(/[^\p{L}\d ]/gu,'').trim().replaceAll(' ','-')===decodeURIComponent(href.slice(1)))?.scrollIntoView()}
        }else if(path&&Object.hasOwn(readings,path))a.replaceWith(Object.assign(document.createElement('button'),{className:'link',textContent:a.textContent||path,onclick:()=>{doc=path;put('reading',doc);render();window.scrollTo(0,0)}}))
        else if(path||/^https?:/i.test(href)){if(path)a.href=RitCourse.base+path;a.target='_blank';a.rel='noreferrer'}
        else a.removeAttribute('href')
      }
    }else page.innerHTML='<pre>'+esc(body)+'</pre>'
    q('#explain').onclick=()=>ask('Explain this reading in plain language and quiz me on its main idea.',{reading:doc,excerpt:body?.slice(0,2300)})
    if(q('#launch'))q('#launch').onclick=()=>{put('script',doc);goPage('python')}
  }
  function weaknesses(){
    const items=[]
    const map={'Liquidity sweep':15,'Fair value gap':8,'Order block':14,'Direction':16,'Entry':21,'Stop loss':4,'Take profit':2}
    const attempts=Object.entries(get('chartLessons',{})).flatMap(([id,x])=>(x.attempts||[]).map(t=>({...t,id}))).sort((a,b)=>b.when-a.when).slice(0,12)
    for(const [label,i] of Object.entries(map)){
      const failures=attempts.filter(a=>a.misses.includes(label))
      const weight=attempts.reduce((v,a,j)=>v+(a.misses.includes(label)?3:-1)*.78**j,0)
      if(weight>0&&attempts.slice(0,2).some(a=>a.misses.includes(label)))items.push({label,i,weight,why:failures.length+(failures.length===1?' miss in ':' misses in ')+attempts.length+' recent chart grades.',run:()=>{window.challengeIndex=+failures[0].id;goPage('drill')}})
    }
    for(const {i} of missed())if(!items.some(a=>a.label===days[i].title))items.push({label:days[i].title,i,weight:2,why:'Unresolved chart course question or exercise.',run:()=>select(i)})
    for(const [i,d] of Object.entries(get('quant.v1',{}).days||{}))if(d.missed&&!d.correct)items.push({label:'Quant day '+(+i+1),i:0,weight:2.5,why:'Retry the checkpoint you missed.',run:()=>{goPage('quant');quantLesson(+i)}})
    const recentTrades=ledger().slice(-10)
    const flags=recentTrades.filter(t=>t.execution==='Rule violation').length
    if(flags>=2)items.push({label:'Execution review',i:4,weight:flags,why:flags+' rule violations in your last '+recentTrades.length+' trades.',run:()=>goPage('analytics')})
    const calls=get('broadcast.v1',{}).calls||[]
    for(const i of [15,16]){
      const recent=calls.filter(c=>c.topic===i).slice(-5),errors=recent.filter(c=>!c.correct).length
      if(errors>=2&&recent.at(-1).correct===false)items.push({label:days[i].title,i,weight:errors,why:errors+' recent missed chart calls.',run:()=>select(i)})
    }
    return items.sort((a,b)=>b.weight-a.weight)
  }
  window.adaptCourse=()=>{
    const task=weaknesses()[0]
    if(task)return {...task,title:'Revisit '+task.label.toLowerCase()}
  }
  function plan(){
    const list=weaknesses().slice(0,3)
    if(!list.length)list.push({label:'Chart challenge',why:'Mark a setup to calibrate your plan.',run:()=>goPage('drill')})
    return list
  }
  function retrieve(text){
    const terms=[...new Set(text.toLowerCase().match(/[a-z]{4,}|[\u3000-\u9fff]+/g)||[])].filter(w=>!['that','with','what','this','from','have','should','explain','about','learn','does','which','trading'].includes(w))
    const candidates=[]
    for(const n of names){
      if(!readings[n]||!terms.some(w=>/[\u3000-\u9fff]/.test(w))&&/^(ja\/|zh-CN\/|README\.(ja|zh))/.test(n))continue
      const lower=readings[n].toLowerCase()
      let best=0,offset=0
      for(let i=0;i<lower.length;i+=850){
        const part=lower.slice(i,i+1000)
        const score=terms.reduce((v,w)=>v+3*Number(n.toLowerCase().includes(w))+Number(part.includes(w)),0)
        if(score>best){best=score;offset=i}
      }
      if(best)candidates.push({score:best,file:n,text:readings[n].slice(offset,offset+1000)})
    }
    return candidates.sort((a,b)=>b.score-a.score).slice(0,3)
  }
  function tutor(){
    const tasks=plan(),rows=ledger(),quant=get('quant.v1',{})
    const focus=tasks[0].i??data.day
    const progress={lesson:days[focus].title,lessonNotes:days[focus].steps.map(x=>x.join(' ')).join(' ').slice(0,1600),unresolved:missed().slice(0,6).map(({i,j})=>({topic:days[i].title,question:days[i].quiz[j]?.[0]||'Practice exercise',choice:days[i].quiz[j]?.[1]?.[data.records[i]?.answers[j]]})),chartDay:days[data.day].title,completed:Object.values(data.records).filter(complete).length,quantDay:(quant.day||0)+1,quantDone:Object.values(quant.days||{}).filter(x=>x.done).length,priorities:tasks.map(({label,why})=>({label,why})),recentGrades:Object.values(get('chartLessons',{})).flatMap(x=>x.attempts||[]).sort((a,b)=>b.when-a.when).slice(0,5).map(({score,misses})=>({score,misses}))}
    layout(`<aside><small>Personal curriculum</small><h3>Up next</h3>${tasks.map((task,i)=>'<div class="task"><b>0'+(i+1)+' / '+esc(task.label)+'</b><p>'+esc(task.why)+'</p><button data-practice="'+i+'">Practice →</button> '+(task.weight&&task.why.includes('grades')?'<button class="link" data-lesson="'+task.i+'">Lesson</button>':'')+'</div>').join('')}<p>Updated from recent chart grades, quiz corrections, daily decisions and rule violations.</p></aside>`,
      `<article><small>Codex · Learning only</small><h3>Ask your tutor</h3>
       <div id="conversation">${thread.slice(-3).map(t=>'<b>'+esc(t.question)+'</b><p class="copyText">'+esc(t.answer)+'</p>'+t.refs.map(n=>source(n)).join(' ')).join('<hr>')}</div>
       <div class="suggestions"><button class="link" id="diagnose">Explain my top mistake</button> · <button class="link" id="quizMe">Quiz me</button></div><textarea id="prompt" rows="3" maxlength="1500" placeholder="Why did I miss this sweep?" aria-label="Question">${esc(question)}</textarea>
       <div class="checks">${[['progress','Progress & mistakes',true],['journal','Journal statistics',extra?.review],['notes','Last 5 journal notes',false],['history','Previous turn',thread.length>0&&!extra],['readings','Course excerpts',true],['result','Selected material',!!extra&&!extra.review]].filter(([k])=>k!=='result'||extra&&!extra.review).map(([k,v,on])=>'<label><input type="checkbox" id="share-'+k+'" '+(on?'checked':'')+'>'+v+'</label>').join('')}</div>
       <details><summary>Preview what goes to Codex</summary><pre id="payload"></pre></details>
       <p>Only send material you want processed through your signed-in Codex account. Responses can be wrong. Usage limits apply.</p>
       <button id="send">Ask Codex →</button> <button id="clear" class="link">Clear chat</button><p role="status" id="status"></p></article>`,true)
    root.querySelectorAll('[data-practice]').forEach(b=>b.onclick=()=>tasks[b.dataset.practice].run())
    root.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>select(+b.dataset.lesson))
    function preview(){
      const on=k=>q('#share-'+k)?.checked
      question=q('#prompt').value
      const body={question}
      if(on('progress'))body.progress=progress
      if(on('journal'))body.journal={breakdown:extra?.review?extra.breakdown:undefined,group:extra?.group,overall:summary(rows),execution:group(rows,'execution').map(([label,t])=>[label,summary(t)]),recent:rows.slice(-20).map(t=>[t.direction,t.execution,fmt(t.gross-t.cost)])}
      if(on('notes'))body.notes=rows.slice(-5).map(t=>t.notes?.slice(0,600))
      if(on('history'))body.previous=thread.at(-1)
      if(on('result'))body.selection=extra
      if(on('readings'))body.sources=retrieve(question.replace(/\bfvg\b/ig,'fair value gap imbalance').replace(/\bob\b/ig,'order block')+' '+(on('progress')?tasks[0].label:''))
      q('#payload').textContent=JSON.stringify(body,null,2)
      return body
    }
    preview()
    let pendingSearch
    q('#prompt').oninput=()=>{question=q('#prompt').value;clearTimeout(pendingSearch);pendingSearch=setTimeout(()=>{if(q('#prompt')===input)preview()},220)}
    const input=q('#prompt')
    q('#payload').parentElement.ontoggle=()=>{if(q('#prompt')===input)preview()}
    q('.checks').onchange=preview
    q('#diagnose').onclick=()=>{input.value='What mistake should I work on first, and how can I spot it on a chart?';preview();input.focus()}
    q('#quizMe').onclick=()=>{input.value='Give me one scenario about my next lesson. Wait for my decision before explaining the answer.';preview();input.focus()}
    q('#clear').onclick=()=>{thread=[];put('chat',[]);question='';extra=null;render()}
    q('#send').disabled=q('#clear').disabled=waiting
    if(waiting)q('#status').textContent='Reviewing your selection…'
    q('#send').onclick=async()=>{
      const body=preview()
      if(!question.trim()){q('#prompt').focus();return}
      waiting=true; q('#send').disabled=q('#clear').disabled=true
      q('#status').textContent='Reviewing your selection…'
      let error=''
      try{
        const {answer}=await bridge('tutor',body)
        thread=[...thread,{question:body.question,answer:answer.split('\nContext filled:')[0],refs:(body.sources||[]).map(s=>s.file)}].slice(-8)
        put('chat',thread);question='';extra=null
      }catch(e){error=e.message}
      waiting=false
      if(q('#send')){render();q('#status').textContent=error;q('#conversation').scrollTop=1e6}
    }
    q('#conversation').scrollTop=1e6
  }
  function metrics(rows){
    if(!rows.length)return '<p>No closed trades here yet. <a href="#replay">Practice on replay →</a></p>'
    const {n,wins,mean,dd,total,se,worst,factor,curve}=stats(rows)
    const lo=Math.min(...curve),hi=Math.max(...curve),y=v=>130-120*(v-lo)/(hi-lo||1)
    const points=curve.map((v,i)=>i*600/n+','+y(v)).join(' ')
    return '<div class="metrics">'+[['Trades',n],['Net R',fmt(total)],['Win rate',Math.round(wins/n*100)+'%'],['Avg R',fmt(mean)],['Max DD',fmt(dd)+'R'],['Profit factor',fmt(factor)]].map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')+'</div>'+
      `<svg class="equity" role="img" aria-label="Cumulative net R" viewBox="0 0 600 140"><path d="M0 ${y(0)}H600" stroke="#8296c5" stroke-dasharray="6 6"/><polyline points="${points}" fill="none" stroke="#e1ff55" stroke-width="3"/></svg>
      <p>Cumulative net R · Worst losing streak ${worst} · ${n>=30?'Approx. 95% interval for mean R assuming independent trades '+fmt(mean-1.96*se)+' to '+fmt(mean+1.96*se):'Under 30 trades. Treat this as a small sample.'}</p>`
  }
  function analytics(){
    const sets=book(),rows=ledger()
    layout(`<aside><small>Data source</small><select id="series" aria-label="Dataset"><option>Trading journal</option>${sets.map(s=>'<option>'+esc(s.name)+'</option>').join('')}</select><label>Compare by<select id="compare"><option value="execution">Execution</option><option value="setup">Setup</option><option value="direction">Direction</option><option value="symbol">Symbol</option></select></label><button id="reviewAI">Request AI review →</button><p>Review the selection before sending. Trade notes are optional.</p><a href="#journal">Grade trades →</a></aside>`,'<article id="statistics"></article>',true)
    function update(){
      const set=sets[q('#series').selectedIndex-1],data=set?set.trades:rows
      q('#compare').disabled=!!set
      const groups=group(data,q('#compare').value)
      q('#statistics').innerHTML='<h3>'+esc(set?.name||'Journal performance')+'</h3>'+metrics(data)+(set?'<p>'+esc(set.rules)+'</p>':data.length?'<table><tr><th>Group</th><th>Count</th><th>Mean R</th><th>Net R</th></tr>'+groups.map(([k,v])=>'<tr><td>'+esc(k)+'</td><td>'+v.length+'</td><td>'+fmt(stats(v).mean)+'</td><td>'+fmt(stats(v).total)+'</td></tr>').join('')+'</table><p>'+rows.filter(t=>t.execution==='Rule violation').length+' marked rule violations. Grade execution independently of the result.</p>':'')
      q('#reviewAI').disabled=!data.length
      q('#reviewAI').onclick=()=>ask('Review repeated execution mistakes, separate them from losing trades, and design a measurable drill. State what cannot be inferred.',set?{simulation:summary(data),rules:set.rules.slice(0,1500)}:{review:true,group:q('#compare').value,breakdown:groups.slice(0,12).map(([k,v])=>[k,summary(v)])})
    }
    q('#series').onchange=q('#compare').onchange=update;update()
  }
  function python(){
    layout(`<aside><label>Original strategy<select id="script">${scripts.map(n=>'<option value="'+n+'">'+n.split('/').pop().slice(0,-3).replaceAll('_',' ')+'</option>').join('')}</select></label>
      <label>Price history<select id="mode"><option value="synthetic">Synthetic · offline</option><option value="historical">Yahoo · historical</option></select></label>
      <label>Turnover cost · bps<input id="fees" type="number" value="5" min="0" max="500" step="any"></label>
      <p id="exception"></p><button id="execute">Run Python →</button><p>Open Start Edgework.cmd after running Setup Python.cmd once. Yahoo requests the strategy’s default symbols and dates.</p></aside>`,
      '<article><div id="guide"></div><div id="output" role="status"></div></article>',true)
    q('#script').value=get('script',scripts[0])
    function describe(){
      const file=q('#script').value
      put('script',file)
      const intro=readings[file].split('"""')[1]||'',guide=intro.match(/Guide: (\S+\.md)/)?.[1]
      q('#guide').innerHTML='<h3>'+esc(file.split('/').pop().slice(0,-3).replaceAll('_',' '))+'</h3><p class="copyText">'+esc(intro.split('Guide:')[0].trim())+'</p>'+source(file,'Read Python')+' '+(guide&&readings[guide]?source(guide,'Strategy guide'):'')
      q('#fees').disabled=file.includes('overnight_')
      q('#exception').textContent=q('#fees').disabled?'This script reports gross returns only.':file.includes('crypto_')?'Original script converts 10 bps to 20.':'1 basis point = 0.01%.'
    }
    function output(){
      if(!pythonResult||!q('#output'))return
      q('#output').innerHTML='<h4>'+esc(pythonResult.script+' · '+pythonResult.mode+' · '+pythonResult.cost+' bps requested')+'</h4><pre>'+esc(pythonResult.answer)+'</pre><button id="interpret">Explain results →</button>'
      q('#interpret').onclick=()=>ask('Explain these results, their limitations and one test I should run next.',pythonResult)
    }
    q('#script').onchange=describe;describe();output()
    q('#execute').onclick=async()=>{
      const payload={script:q('#script').value.split('/').pop(),mode:q('#mode').value,cost:q('#fees').valueAsNumber}
      q('#execute').disabled=true;q('#output').textContent='Running '+payload.script+'…'
      try{
        const {answer}=await bridge('python',payload)
        pythonResult={...payload,answer};output();credit('Python lab')
      }catch(e){if(q('#output'))q('#output').textContent=e.message}
      finally{if(q('#execute'))q('#execute').disabled=false}
    }
  }
  function builder(){
    const field=(key,label,def,min=0,max=100,step=1)=>'<label>'+label+(Array.isArray(def)?'<select name="'+key+'">'+def.map(x=>'<option>'+x+'</option>').join('')+'</select>':'<input required type="number" name="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+def+'">')+'</label>'
    layout(`<form id="rules"><small>01 / Price history</small><div class="fields">${field('symbol','Market',['BTC-USD','ETH-USD','SPY','QQQ','AAPL','NVDA','MSFT','TSLA'])}${field('seconds','Candle interval',[3600,60,300,900,86400])}
    <label>Through UTC<input type="date" name="date"></label><label>Or use CSV<input type="file" accept=".csv" id="csv"></label></div>
    <details><summary>How to import candles</summary>Time, open, high, low, close in ascending order. ISO dates in UTC or Unix seconds / milliseconds. 30–100,000 rows. CSV overrides market settings. Use completed candles only.</details>
    <small>02 / Sweep & confirmation</small><div class="fields">${field('side','Direction',['Both','Long','Short'])}${field('lookback','Prior bars',10,2,200)}${field('start','From UTC hour',0,0,23)}${field('end','Until UTC hour',24,1,24)}${field('shift','Break opposite level',['Required','Optional'])}${field('body','Min. gap body %',0)}</div>
    <small>03 / Retest & exit</small><div class="fields">${field('zone','Limit entry',['FVG midpoint','Edge','Block'])}${field('expiry','Bars per stage',8,1,200)}${field('buffer','Stop buffer · bps',2,0,500,.1)}${field('rr','Target in R',2,.1,50,.1)}${field('cost','Per side · bps',1,0,500,.1)}</div>
    <button>Run backtest →</button></form>`,`<article><div id="simulation"></div><details open><summary>What counts as a setup?</summary>
    <p>A wick takes the previous range high or low and closes back through it during the chosen hours. Sweeps of both sides are ignored. A shift requires a close through the opposite range boundary. An extreme breach cancels the setup before confirmation.</p>
    <p>A directional three-candle gap must form at or after confirmation. Choose its midpoint, its nearer edge or the midpoint of the last opposite candle since the sweep. Each stage expires independently. Only one order or position can be active.</p>
    <p>Orders start next bar. Stops sit beyond the sweep. Stop wins ambiguous bars, gaps through stops exit at the open. Fill-bar targets require a confirming close. Open trades close at sample end. Costs apply on both sides. No spread, funding or partial fills modeled.</p></details></article>`)
    const form=q('#rules')
    Array.from(form.elements.seconds.options).forEach(o=>{o.value=o.text;o.text=({60:'1 minute',300:'5 minutes',900:'15 minutes',3600:'1 hour',86400:'1 day'})[o.value]})
    for(const [k,v] of Object.entries(get('rules',{})))if(form.elements.namedItem(k))form.elements.namedItem(k).value=v
    function output(){
      const box=q('#simulation')
      if(!box)return
      if(!runResult){box.innerHTML='<small>Walkthrough</small><h3>Test one rule at a time.</h3><p>Start with the last 300 or fewer completed candles. Check how many sweeps survive each rule, then compare the earliest 70% with the final 30%. Repeated tuning on the final period makes it less informative.</p>';return}
      const {name,rules,result,saved}=runResult
      const {trades,sweeps,signals,train,test}=result
      box.innerHTML='<small>'+esc(name)+'</small><h3>'+sweeps+' sweeps → '+signals+' orders → '+trades.length+' trades</h3><p>'+esc(rules)+'</p>'+metrics(trades)+
       '<p>First 70% · '+train.length+' trades · '+(train.length?fmt(stats(train).mean)+'R avg':'—')+'<br>Final 30% · '+test.length+' trades · '+(test.length?fmt(stats(test).mean)+'R avg':'—')+'<br>Trades crossing the split count only in the full sample.</p>'+
       '<button id="audit">Discuss test →</button> '+(saved?'<a href="#backtest">Saved in strategy tests →</a>':'')+
       (trades.length?'<div class="scroll"><table><tr><th>UTC fill</th><th>Side</th><th>Entry</th><th>Stop</th><th>Target</th><th>Exit</th><th>Net R</th></tr>'+trades.slice(-100).map(t=>'<tr><td>'+new Date(t.time*1000).toISOString().slice(0,16)+'</td><td>'+(t.d===1?'Long':'Short')+'</td><td>'+fmt(t.entry)+'</td><td>'+fmt(t.stop)+'</td><td>'+fmt(t.target)+'</td><td>'+t.reason+' '+fmt(t.exit)+'</td><td>'+fmt(t.gross-t.cost)+'</td></tr>').join('')+'</table></div><p>Latest 100 fills · Full sample used above.</p>':'<p>Try a longer CSV or inspect which confirmation blocked trades.</p>')
      q('#audit').onclick=()=>ask('Audit this backtest for bias and explain one improvement.',{rules,sweeps,signals,overall:summary(trades),early:summary(train),late:summary(test)})
    }
    output()
    form.onsubmit=async e=>{
      e.preventDefault()
      const raw=Object.fromEntries(new FormData(form)),r={...raw}
      for(const key of ['start','end','lookback','expiry','body','buffer','rr','cost'])r[key]=Number(raw[key])
      r.body/=100;r.shift=raw.shift==='Required'
      const file=q('#csv').files[0],box=q('#simulation')
      form.querySelector('button').disabled=true;box.textContent='Checking candles…'
      try{
        if(r.end<=r.start)throw Error('End hour must be later than start.')
        put('rules',raw)
        const bars=file?csv(await file.text()):await bridge('candles?'+new URLSearchParams({symbol:r.symbol,seconds:r.seconds,date:r.date}))
        const result=simulate(bars,r),date=t=>new Date(t*1000).toISOString().slice(0,16)
        const label=file?'CSV':r.symbol+' '+({60:'1m',300:'5m',900:'15m',3600:'1h',86400:'1d'})[r.seconds]
        const name=label+' · '+r.zone+' · '+date(bars.at(-1)[0])+' · Run '+(book().length+1)
        const rules=label+' · '+bars.length+' bars '+date(bars[0][0])+' to '+date(bars.at(-1)[0])+' UTC · '+r.side+' · '+r.lookback+' prior bars · '+r.start+'–'+r.end+' UTC · shift '+raw.shift+' · body '+raw.body+'% · '+r.zone+' · expiry '+r.expiry+' · buffer '+r.buffer+' bps · target '+r.rr+'R · '+r.cost+' bps/side'
        runResult={name,rules,result}
        if(result.trades.length){
          try{
            saveSimulation({name,rules,session:crypto.randomUUID(),trades:result.trades.map(({date,gross,cost,time,d,entry,exit,stop,target})=>({date,gross,cost,time,d,entry,exit,stop,target}))})
            runResult.saved=true;credit('Strategy test')
          }catch{runResult.saved=false}
        }
        output()
        if(result.trades.length&&!runResult.saved)box.insertAdjacentHTML('afterbegin','<p>Could not save. Check local storage space.</p>')
      }catch(e){box.textContent=e.message}
      finally{form.querySelector('button').disabled=false}
    }
  }
  document.querySelector('#lab').insertAdjacentHTML('beforeend','<h3>Research studio</h3><div class="routes"><a href="#builder">Strategy builder ↗<small>Test a sweep, gap or block on historical candles.</small></a><a href="#python">Python lab ↗<small>Run 13 course strategies.</small></a><a href="#tutor">Your coach ↗<small>Review mistakes and choose your next drill.</small></a></div>')
  document.querySelector('#journal .lead').insertAdjacentHTML('beforeend','<p><a href="#analytics">Statistics & AI review →</a></p>')
  document.querySelector('#backtest .lead').insertAdjacentHTML('beforeend','<p><a href="#builder">Automate a strategy →</a></p>')
  window.addEventListener('pagechange',render)
  if(document.body.dataset.page==='home'&&window.adaptCourse())window.dispatchEvent(new Event('pagechange'))
  render()
})()
