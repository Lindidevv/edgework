(()=>{
  const root=document.querySelector('#replay')
  root.innerHTML=`
  <div class="desk-title"><h2>Market replay</h2><a href="#drill">Graded chart challenge ↗</a><a href="#backtest">Strategy results ↗</a></div>
  <details class="guide"><summary>First session? Learn how to read and mark the chart</summary>
    <ol>
    <li><b>Choose a market.</b> Load up to 300 closed candles. An empty end date uses the latest available history. Stocks have limited intraday history. Times are candle opens in UTC.</li>
    <li><b>Mark the setup.</b> Try a sweep below a prior low followed by a close back above. Look for a strong move through a swing high, then mark a bullish gap. These are hypotheses to test.</li>
    <li><b>Decide before revealing.</b> Predict the next candle or paper trade the visible close. Step with →. On a live test, wait for a new closed candle. A flat candle counts as a tie.</li>
    <li><b>Review.</b> Compare the result with your plan in <a href="#journal">Journal</a>. Grade rule-following separately from profit. A single win tells you little about your strategy.</li>
    </ol>
    <p>Fills use candle data only. Gaps through a level fill at the open. If both levels trade inside one bar and the order is unknown, the stop wins. No spread or slippage model. The last replay candle closes any remaining position.</p>
  </details>
  <form id="feed" class="strip">
    <label>Market<select id="asset">${['BTC-USD','ETH-USD','SPY','QQQ','AAPL','MSFT','NVDA','TSLA'].map(s=>'<option>'+s+'</option>').join('')}</select></label>
    <label>Interval<select id="interval"><option value="60">1 min</option><option selected value="300">5 min</option><option value="900">15 min</option><option value="3600">1 hour</option><option value="86400">1 day</option></select></label>
    <label>Practice<select id="mode"><option>Replay</option><option>Live test</option></select></label>
    <label>End date · optional (UTC)<input type="date" id="asof"></label>
    <button class="hot" id="load">Load candles</button>
  </form>
  <div id="network" role="status">Load a market to begin. Trades are simulated.</div>
  <div id="mission" class="routes">
    <div class="sheet"><h3>01 · Read</h3><p>Start with a 5-minute replay. Find a recent low. Mark a wick that dipped below it and closed back above.</p></div>
    <div class="sheet"><h3>02 · Predict</h3><p>Choose Up or Down before revealing the next candle. Compare its close with its open. Explain one miss before trying again.</p></div>
    <div class="sheet"><h3>03 · Execute</h3><p>Describe your setup, choose a stop and target, then place a paper trade. A closed trade goes straight to your journal.</p></div>
  </div>
  <div class="station" hidden>
    <div class="sheet chartbox">
      <div class="desk-title"><strong id="instrument"></strong><small id="counter"></small></div>
      <div class="strip" id="pens">
        <button>Inspect</button><button>Liquidity sweep</button><button>FVG</button><button>Order block</button>
        <button id="undo">Undo</button><button id="minus" aria-label="Zoom out">−</button><button id="plus" aria-label="Zoom in">+</button>
      </div>
      <p id="hint"></p><div id="ohlc"></div>
      <svg id="bars" aria-label="Candlestick chart in USD"></svg>
      <div class="strip">
        <button class="hot" id="step">Next candle →</button><button id="play">Play</button>
        <select aria-label="Candles per second" id="speed"><option value="1">1×</option><option value="2">2×</option><option value="4">4×</option></select>
        <button id="earlier">← Earlier</button><button id="recent">Latest</button>
      </div>
      <div class="strip challenge"><strong>Next candle?</strong><button id="up">Up ↑</button><button id="down">Down ↓</button><span id="score"></span></div>
      <p id="verdict" aria-live="polite"></p>
    </div>
    <div class="sheet ticket">
      <h3>Paper trade</h3>
      <p id="quote"></p>
      <form id="ticket">
        <label>My setup<input required id="rule" maxlength="75" value="Sweep, shift and gap"></label>
        <div class="strip"><button type="button" id="long">Long</button><button type="button" id="short">Short</button></div>
        <div class="fields">${[['stopPrice','Stop $'],['target','Target $'],['units','Quantity'],['fees','Total fees $']].map(([id,name])=>'<label>'+name+'<input required type="number" step="any" min="0" max="100000000" id="'+id+'"></label>').join('')}</div>
        <label>Why this trade?<textarea id="idea" rows="2" maxlength="300" placeholder="What would invalidate your setup?"></textarea></label>
        <p id="estimate"></p><button class="hot" id="enter">Open paper trade</button>
      </form>
      <div id="position" hidden><p id="pnl"></p><button id="closeTrade">Close at visible price</button></div>
      <p id="resultMsg" role="status"></p>
      <a href="#journal">Review journal ↗</a>
    </div>
  </div>
  <details class="guide"><summary>Saved sessions</summary><div id="archive"></div></details>`
  const el=id=>root.querySelector('#'+id)
  const on=(id,fn)=>el(id).onclick=fn
  const iso=t=>new Date(t*1000).toISOString()
  const stamp=t=>iso(t).slice(0,16).replace('T',' ')
  const price=n=>Number(n).toFixed(2)
  const key='edgework.market'
  let s=JSON.parse(localStorage.getItem(key)||'null')
  let timer,anchor,tool=0,view=60,offset=0,side=1,busy=false,failed=false
  const last=()=>s.bars[s.cursor]
  const live=()=>s.mode==='Live test'
  const ended=()=>!live()&&s.cursor===s.bars.length-1
  const stale=()=>live()&&(failed||s.gap||Date.now()/1000-last()[0]>=2*s.interval)
  const sessions=()=>JSON.parse(localStorage.getItem('edgework.sessions')||'[]')
  function archive(list=sessions()){
    el('archive').replaceChildren(...list.map(v=>{
      const details=document.createElement('details')
      const p=document.createElement('summary')
      p.textContent=[v.time.slice(0,16).replace('T',' ')+' UTC',v.symbol,v.mode,v.rule,v.score,v.trades.length+' trades',v.drawings.length+' marks'].join(' · ')
      details.append(p)
      const lines=[
        ...v.drawings.map(d=>d.kind+' · '+d.from.slice(0,16)+' at '+price(d.a)+' → '+d.to.slice(0,16)+' at '+price(d.b)),
        ...(v.calls||[]).map(c=>c.time.slice(0,16)+' · '+c.guess+' · '+price(c.open)+' → '+price(c.close)+' · '+c.result),
        ...v.trades.map(t=>t.direction+' · '+price(t.entry)+' → '+price(t.exit)+' · '+t.reason+' · Net $'+price(net(t,t.exit)))
      ]
      for(const value of lines.length?lines:['No completed exercises yet.']){
        const item=document.createElement('p')
        item.textContent=value
        details.append(item)
      }
      return details
    }))
  }
  function save(){
    try{
      localStorage.setItem(key,JSON.stringify(s))
      const {bars,...summary}=s
      const list=[summary,...sessions().filter(v=>v.id!==s.id)]
      localStorage.setItem('edgework.sessions',JSON.stringify(list))
      archive(list)
      queueNote(2)
    }catch{pause();el('network').textContent='Storage full or blocked. Keep this tab open and export your journal.'}
  }
  const pens=[...el('pens').querySelectorAll('button')].slice(0,4)
  const hints=['Hover to inspect a candle. Choose a tool to mark two points.',
    'Tap the old swing high or low, then the wick that crossed it. Check for a close back inside.',
    'For a bullish gap, tap candle one’s high and candle three’s low above it. Reverse for bearish.',
    'Mark opposite corners of the last opposing candle before a strong break. Include its wicks.']
  function pen(i){
    tool=i;anchor=null
    pens.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
    el('hint').textContent=hints[i]
  }
  pens.forEach((b,i)=>b.onclick=()=>{pause();pen(i);chart()})
  on('undo',()=>{if(!anchor)s.drawings.pop();pen(tool);draw();save()})
  const svg=el('bars')
  function chart(){
    if(!s||!svg.clientWidth)return
    const w=svg.clientWidth,h=svg.clientHeight,W=w-68,H=h-28
    const end=s.cursor-offset,n=Math.max(1,Math.min(view,end+1,Math.floor(W/5))),start=end-n+1
    const bars=s.bars.slice(start,end+1)
    const levels=s.open?[s.open.stop,s.open.target]:[]
    const low=Math.min(...levels,...bars.map(b=>b[3])),high=Math.max(...levels,...bars.map(b=>b[2]))
    const span=high-low||1,lo=low-span*.08,range=span*1.16
    const dx=W/n,x=i=>(i-start+.5)*dx,y=p=>H*(1-(p-lo)/range)
    const line=(a,b,c,d,color,dash='')=>`<path d="M${a} ${b} L${c} ${d}" stroke="${color}" stroke-dasharray="${dash}"/>`
    const text=(a,b,v,color='#afbed0')=>`<text x="${a}" y="${b}" fill="${color}">${v}</text>`
    let html='<defs><clipPath id="plot"><rect width="'+W+'" height="'+H+'"/></clipPath></defs>'
    for(let i=1;i<7;i++){
      const p=lo+range*i/7
      html+=line(0,y(p),W,y(p),'#253448')+text(W+4,y(p)+4,price(p))
    }
    for(let i=0;i<n;i+=Math.ceil(n/Math.max(1,Math.floor(W/102)))){
      html+=text(i*dx,H+18,stamp(bars[i][0]).slice(s.interval>=3600?5:11,s.interval>=3600?10:16))
    }
    html+='<g clip-path="url(#plot)">'
    bars.forEach(([,o,hi,l,c],i)=>{
      const color=c>=o?'#46d7b1':'#ff7581',cx=x(start+i)
      html+=line(cx,y(hi),cx,y(l),color)+`<rect x="${cx-dx*.32}" y="${y(Math.max(o,c))}" width="${dx*.64}" height="${Math.max(1,Math.abs(y(o)-y(c)))}" fill="${color}"/>`
    })
    for(const d of s.drawings){
      const a=x(d.first)-dx/2,b=x(d.second)+dx/2,t=y(Math.max(d.a,d.b)),color=['','#ffb04b','#74ccff','#ce9bff'][d.type]
      html+=d.type===1?line(a,t,b,t,color,'5 3'):`<rect x="${a}" y="${t}" width="${b-a}" height="${Math.abs(y(d.a)-y(d.b))}" fill="${color}" fill-opacity=".21" stroke="${color}"/>`
      html+=text(Math.max(1,a),t-5,pens[d.type].textContent,color)
    }
    if(anchor)html+='<circle cx="'+x(anchor.i)+'" cy="'+y(anchor.p)+'" r="4" fill="orange"/>'
    if(s.open)for(const [name,color] of [['entry','white'],['stop','#ff7581'],['target','#46d7b1']]){
      const Y=y(s.open[name])
      html+=line(0,Y,W,Y,color,'6 4')+text(2,Y-4,name+' '+price(s.open[name]),color)
    }
    html+='</g>'
    if(!offset)html+=line(0,y(last()[4]),W,y(last()[4]),'#ff914d','2 4')+'<rect x="'+W+'" y="'+(y(last()[4])-9)+'" width="68" height="18" fill="#091422"/>'+text(W+4,y(last()[4])+4,price(last()[4]),'#ff914d')
    svg.innerHTML=html+'<g id="cross"></g>'
    function point(e){
      const rect=svg.getBoundingClientRect(),a=e.clientX-rect.left,b=e.clientY-rect.top
      if(a<0||b<0||a>=W||b>=H)return
      return {i:start+Math.floor(a/dx),p:+price(lo+range*(1-b/H))}
    }
    function read([t,o,h,l,c]){
      el('ohlc').textContent=stamp(t)+' UTC   O '+price(o)+'   H '+price(h)+'   L '+price(l)+'   C '+price(c)
    }
    svg.onpointerleave=()=>{el('cross').replaceChildren();read(bars.at(-1))}
    svg.onpointerleave()
    svg.onpointermove=e=>{
      const pt=point(e)
      if(!pt)return svg.onpointerleave()
      read(s.bars[pt.i])
      el('cross').innerHTML=line(x(pt.i),0,x(pt.i),H,'#8899aa','3 4')+line(0,y(pt.p),W,y(pt.p),'#8899aa','3 4')+text(W+4,y(pt.p)-5,price(pt.p),'white')
    }
    svg.onclick=e=>{
      const pt=point(e)
      if(!pt)return
      if(!tool)return read(s.bars[pt.i])
      if(!anchor){anchor=pt;el('hint').textContent='Select the second point. Undo cancels.';chart();return}
      const [l,r]=[anchor,pt].sort((a,b)=>a.i-b.i)
      s.drawings.push({kind:pens[tool].textContent,type:tool,first:l.i,second:r.i,from:iso(s.bars[l.i][0]),to:iso(s.bars[r.i][0]),a:tool===1?anchor.p:l.p,b:tool===1?anchor.p:r.p})
      pen(0);draw();save()
    }
  }
  on('plus',()=>{view=Math.max(10,Math.min(view,Math.floor((svg.clientWidth-68)/5))-10);chart()})
  on('minus',()=>{view=Math.min(180,view+10);chart()})
  on('earlier',()=>{offset=Math.min(s.cursor-9,offset+10);draw()})
  on('recent',()=>{offset=0;draw()})
  new ResizeObserver(chart).observe(svg)
  function plan(){
    const entry=last()[4],stop=+el('stopPrice').value,target=+el('target').value,qty=+el('units').value,costs=+el('fees').value
    const risk=(entry-stop)*side*qty,gain=(target-entry)*side*qty
    const valid=risk>0&&gain>0&&stop>0&&target>0&&costs>=0&&el('rule').value.trim()
    el('estimate').textContent=valid?'Stop loss $'+price(risk+costs)+' · Target $'+price(gain-costs)+' after fees':'Place the stop on the loss side and target on the profit side. Enter a setup and quantity.'
    el('enter').disabled=!valid||ended()||stale()||!!offset||busy
    return valid&&{entry,stop,target,qty,costs}
  }
  function defaults(sign){
    side=sign
    el('long').setAttribute('aria-pressed',side===1)
    el('short').setAttribute('aria-pressed',side===-1)
    const p=last()[4],gap=Math.max(.01,s.bars.slice(s.cursor-9,s.cursor+1).reduce((v,b)=>v+b[2]-b[3],0)/10)
    el('stopPrice').value=price(p-side*gap)
    el('target').value=price(p+side*2*gap)
    plan()
  }
  on('long',()=>defaults(1));on('short',()=>defaults(-1))
  el('ticket').oninput=plan
  el('ticket').onsubmit=e=>{
    e.preventDefault()
    const order=plan()
    if(!order||el('enter').disabled||s.open)return
    pause()
    s.rule=el('rule').value.trim()
    s.open={...order,id:crypto.randomUUID(),direction:side===1?'Long':'Short',setup:s.rule,time:iso(last()[0]),notes:el('idea').value.trim(),marks:s.drawings.length}
    if(live())s.open.waitUntil=Math.ceil(Date.now()/1000/s.interval)*s.interval
    el('idea').value=''
    s.result=''
    draw();save()
  }
  function net(t,exit){return (exit-t.entry)*t.qty*(t.direction==='Long'?1:-1)-t.costs}
  function close(exit,reason){
    pause()
    const t={...s.open,exit,reason,date:iso(last()[0]).slice(0,10),symbol:s.symbol,execution:'Unrated',closed:iso(last()[0])}
    t.notes=[s.mode+' · '+s.interval+'s · '+t.time+' → '+t.closed,reason+' · Target '+price(t.target)+' · '+t.marks+' marks',t.notes].join(' / ')
    logReplayTrade(t)
    recordFill(s,t)
    s.trades.push(t)
    s.open=null
    s.result=reason+' · Net $'+price(net(t,exit))+' · Saved to journal and strategy tests.'
    defaults(side)
  }
  on('closeTrade',()=>{
    if(s.open.waitUntil){s.open=null;s.result='Pending order cancelled.'}
    else close(last()[4],stale()?'Manual at last known close':'Manual')
    draw();save()
  })
  function advance(){
    if(s.cursor>=s.bars.length-1)return
    s.cursor++;offset=0
    const [,o,h,l,c]=last()
    if(s.guess&&last()[0]>=(s.guessFrom||0)){
      const actual=Math.sign(c-o)
      const correct=actual===s.guess
      s.calls ||= []
      s.calls.push({time:iso(last()[0]),guess:s.guess===1?'Up':'Down',open:o,close:c,result:!actual?'Tie':correct?'Correct':'Miss'})
      if(!actual)s.ties++
      else {s.total++;if(correct)s.right++}
      s.verdict=(!actual?'Tie':correct?'Correct':'Miss')+' · You chose '+(s.guess===1?'up':'down')+'. Open '+price(o)+' → close '+price(c)+'.'
      s.guess=0;credit('Market test');pause()
    }
    const t=s.open
    if(t?.waitUntil&&last()[0]+s.interval>=t.waitUntil){
      const sign=t.direction==='Long'?1:-1
      if((c-t.stop)*sign<=0||(t.target-c)*sign<=0){
        s.open=null;s.result='Cancelled. The entry close fell outside your stop and target.'
      }else{
        delete t.waitUntil;t.entry=c;t.time=iso(last()[0])
      }
    }else if(t&&!t.waitUntil){
      const long=t.direction==='Long'
      const stopped=long?l<=t.stop:h>=t.stop,won=long?h>=t.target:l<=t.target
      if(long?o<=t.stop:o>=t.stop)close(o,'Stop at open')
      else if(long?o>=t.target:o<=t.target)close(o,'Target at open')
      else if(stopped)close(t.stop,won?'Both touched · stop first':'Stop')
      else if(won)close(t.target,'Target')
      else if(ended())close(c,'Replay complete')
    }
    if(ended())pause()
    status();draw();save()
  }
  function pause(){clearInterval(timer);timer=null;el('play').textContent='Play'}
  function play(){pause();timer=setInterval(advance,1000/+el('speed').value);el('play').textContent='Pause'}
  on('step',()=>{pause();advance()})
  on('play',()=>timer?pause():play())
  el('speed').onchange=()=>{if(timer)play()}
  for(const id of ['up','down'])on(id,()=>{
    pause()
    if(stale()||ended()||s.guess)return
    s.guess=id==='up'?1:-1
    s.guessFrom=live()?Math.ceil(Date.now()/1000/s.interval)*s.interval:0
    draw();save()
  })
  document.addEventListener('keydown',e=>{
    if(root.hidden||!s||e.key!=='ArrowRight'||e.target.matches('input,select,textarea')||document.querySelector('dialog[open]')||el('step').disabled)return
    e.preventDefault();pause();advance()
  })
  function draw(){
    el('mission').hidden=true
    root.querySelector('.station').hidden=false
    const t=s.open
    el('instrument').textContent=s.symbol+' · '+s.interval/60+' min · '+s.mode
    el('counter').textContent=(s.symbol.endsWith('-USD')?'Coinbase':'Yahoo Finance')+' · '+(offset?'Viewing earlier bars':live()?'Closed candles':ended()?'Replay complete':(s.cursor+1)+' / '+s.bars.length)
    el('quote').textContent='Last close $'+price(last()[4])+' · USD'
    el('ticket').hidden=!!t
    el('position').hidden=!t
    if(t)el('pnl').textContent=t.direction+' '+t.qty+' at '+price(t.entry)+' · Stop '+price(t.stop)+' · Target '+price(t.target)+' · Net $'+price(net(t,last()[4]))
    if(t?.waitUntil)el('pnl').textContent=t.direction+' · Waiting for the '+stamp(t.waitUntil)+' UTC close. Cancelled automatically if outside your levels.'
    el('closeTrade').textContent=t?.waitUntil?'Cancel pending order':'Close at last known close'
    el('enter').textContent=live()?'Queue for next close':'Open paper trade'
    el('resultMsg').textContent=s.result
    el('rule').readOnly=!!s.trades.length
    el('undo').disabled=!anchor&&!s.drawings.length
    el('recent').disabled=!offset
    el('earlier').disabled=s.cursor-offset<=9
    for(const id of ['step','speed','play'])el(id).disabled=live()||ended()||!!offset||busy
    for(const id of ['up','down'])el(id).disabled=!!s.guess||ended()||stale()||!!offset||busy
    s.score=s.right+' / '+s.total+' correct · '+s.ties+' ties'
    el('score').textContent=s.score
    el('verdict').textContent=s.guess?(s.guess>0?'Up':'Down')+' locked · '+(live()?'Waiting for a closed candle':'Reveal the next candle to check'):s.verdict
    if(live()&&s.guessFrom&&s.guess)el('verdict').textContent+=' · Scoring the full candle starting '+stamp(s.guessFrom)+' UTC'
    el('load').disabled=busy||!!t
    plan();chart()
  }
  function init(){
    offset=0;pen(0)
    el('asset').value=s.symbol;el('mode').value=s.mode;el('interval').value=s.interval
    el('asof').value=s.date;modeOptions()
    el('units').value=s.symbol.endsWith('-USD')?.01:1
    el('fees').value=0;el('rule').value=s.rule;el('idea').value=''
    defaults(1);draw()
    status()
  }
  function status(){
    if(s.gap){el('network').textContent='Missing candles or overnight break. Session paused. Close any position at the last known price and reload candles.';return}
    el('network').textContent=(live()?(stale()?'Feed delayed or market closed. New trades paused. ':'Live test · Checking every 15s. Data may be delayed. '):'Historical replay · ')+stamp(last()[0])+' UTC · Last visible candle open · Paper only'+(live()?' · Orders enter at the next close. Predictions skip the forming candle.':'')
  }
  function modeOptions(){
    const realTime=el('mode').value==='Live test'
    el('asof').disabled=realTime
    el('asof').closest('label').hidden=realTime
    if(realTime&&+el('interval').value>300)el('interval').value='300'
    for(const opt of el('interval').options)opt.disabled=realTime&&+opt.value>300
    el('load').textContent=realTime?'Start live test':'Load candles'
  }
  el('mode').onchange=modeOptions
  el('asof').max=iso(Date.now()/1000).slice(0,10)
  el('feed').onsubmit=async e=>{
    e.preventDefault()
    if(busy||s?.open)return
    const symbol=el('asset').value,interval=+el('interval').value,mode=el('mode').value,date=mode==='Replay'?el('asof').value:''
    if(mode==='Live test'&&interval>300){el('network').textContent='Choose 1 or 5 minutes for a live test.';return}
    pause()
    if(s&&!ended()&&!confirm('Start a new session? The current summary and marks stay saved. Only the newest chart can be resumed.'))return
    busy=true;el('load').disabled=true
    if(s)draw()
    el('network').textContent='Loading closed candles…'
    try{
      const bars=await bridge('candles?symbol='+symbol+'&seconds='+interval+'&date='+date)
      s={id:crypto.randomUUID(),symbol,interval,mode,date,bars,time:new Date().toISOString(),cursor:mode==='Replay'?Math.min(59,Math.floor(bars.length/2)):bars.length-1,drawings:[],trades:[],right:0,total:0,ties:0,rule:'Sweep, shift and gap',result:'',verdict:'Compare the next close with its own open.'}
      failed=false;init();save()
      el('network').scrollIntoView({block:'start'})
    }catch(err){el('network').textContent=err.message}
    finally{busy=false;el('load').disabled=false;if(s)draw()}
  }
  let polling=false
  async function poll(){
    if(!s||!live()||polling||busy||s.gap)return
    const current=s
    polling=true
    try{
      const bars=await bridge('candles?symbol='+s.symbol+'&seconds='+s.interval)
      if(current!==s||busy)return
      failed=false
      for(const bar of bars){
        if(bar[0]<=last()[0])continue
        if(bar[0]-last()[0]!==s.interval){
          s.gap=true;failed=true;save();break
        }
        s.bars.push(bar);advance()
      }
      status()
    }catch(e){if(current===s){failed=true;el('network').textContent=e.message+' Live test paused.'}}
    finally{polling=false;if(current===s)draw()}
  }
  archive()
  if(s){failed=live();init();poll()}
  setInterval(poll,15000)
  window.addEventListener('pagechange',()=>{pause();chart()})
  document.addEventListener('visibilitychange',()=>{pause();if(!document.hidden)poll()})
})()
