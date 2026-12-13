(()=>{
  const root=document.getElementById('drill')
  const get=id=>root.querySelector('#'+id)
  const book=JSON.parse(localStorage.getItem('edgework.chartLessons')||'{}')
  const cases=window.chartData.map(({symbol,rows,interval})=>({...chartSetups(rows,interval)[0],symbol,interval}))
  const money=p=>Number(p).toFixed(2)
  const utc=t=>new Date(t*1000).toISOString().slice(0,16).replace('T',' ')
  const names=['Liquidity sweep','Fair value gap','Order block','Entry','Stop loss','Take profit']
  const help=[
    'Select the old extreme, then the candle that swept it and closed back inside. The line snaps to the prior low for longs or high for shorts.',
    'Tap the two wick tips facing the gap on the first and third candles. Each tap snaps to the nearer high or low.',
    'Select the last opposite-colored candle before the displacement candle in the gap. Include both wicks.',
    'Choose a limit entry inside the gap. Click a price on the chart or type an exact value.',
    'Place the stop beyond the tip of the sweep wick. Use the field if the price is outside the chart.',
    'Choose a target worth at least twice the distance from entry to stop. You can type a price beyond the chart.'
  ]
  let idx,c,q,tool=0,first=null,firstEdge,reference=false
  function persist(){
    localStorage.setItem('edgework.chartLessons',JSON.stringify(book))
    localStorage.setItem('edgework.lastChart',String(idx))
    if(q.graded)window.dispatchEvent(new CustomEvent('setupgraded',{detail:{idx,score:q.score,misses:q.attempts.at(-1).misses}}))
    badge()
  }
  function badge(){
    const done=Object.values(book).filter(r=>r.best!=null)
    const label=done.length+' / '+cases.length+' charts graded'
    document.getElementById('drill-status').textContent=label+' · Mark a setup →'
    if(document.body.dataset.page==='progress'){
      document.getElementById('chartProgress')?.remove()
      const box=document.createElement('div')
      box.id='chartProgress';box.className='sheet'
      box.innerHTML='<h3>Chart challenges</h3><p>'+label+' · '+done.filter(v=>v.best===100).length+' mastered</p><a href="#drill">Practice a setup →</a>'
      document.getElementById('progress').append(box)
    }
  }
  actions.chartDrill=()=>{closePanel();window.challengeIndex=data.day;goPage('drill')}
  document.querySelector('.drill-link').addEventListener('click',()=>{window.challengeIndex=data.day})
  root.innerHTML=`
    <div class="desk-title"><h2>Chart challenge</h2><a href="#home">← Today</a></div>
    <div class="strip drill-head"><select aria-label="Historical chart" id="case"></select><span id="source"></span></div>
    <div class="station">
      <div class="sheet chartbox">
        <div class="strip" id="bias"><strong>Direction</strong><button type="button" id="bull">Long ↑</button><button type="button" id="bear">Short ↓</button></div>
        <div class="strip" id="tools"></div>
        <strong id="drillStep"></strong>
        <p role="status" id="prompt"></p>
        <div id="readout"></div>
        <svg id="canvasDrill" aria-label="Historical candlesticks. Choose a numbered bar to mark it."></svg>
        <div class="strip"><button id="resetMark">Clear mark</button><button id="compare">Show reference</button><span id="legend"></span></div>
        <details class="guide"><summary>How this setup is graded</summary>
          <p>Read the final three bars. A bullish gap leaves bar one's high below bar three's low. A bearish gap leaves bar one's low above bar three's high. The middle candle is the displacement.</p>
          <p>Look for a sweep on bars 13–16 before displacement. The wick must break the previous ten bars’ low for a long or high for a short, then close back inside. Use the latest qualifying sweep whose wick stays unbroken. Use the latest tied extreme, at least two bars before the sweep.</p>
          <p>For this exercise the order block is the full range of the last opposite candle before displacement. Skip dojis. Each drawing snaps to candle prices.</p>
          <p>Drawings earn 20 points each. Direction, gap entry, stop beyond the sweep and a target of at least 2R earn 10 each. R is the distance from entry to stop. This grades one practice rule set before fees, independent of future returns.</p>
        </details>
      </div>
      <div class="sheet">
        <h3>Your plan</h3>
        <p id="planHint">Mark the structures, then click prices on the chart or enter them here.</p>
        <form id="planDrill">
          <fieldset id="answers">
            <div id="marks"></div>
            ${names.slice(3).map((name,i)=>'<label>'+name+' · USD<input id="p'+i+'" required type="number" min="0.01" max="100000000" step="0.01" placeholder="Click chart or type"></label>').join('')}
          </fieldset>
          <p id="ratio"></p><button class="hot" id="grade">Grade my setup</button>
        </form>
        <p id="remaining"></p>
      </div>
    </div>
    <section class="sheet" id="report" hidden></section>`
  const svg=get('canvasDrill')
  const ink=['#ffbf54','#64c9ff','#d3a2ff','#f5f7ff','#ff8192','#49e0ac']
  const fields=[0,1,2].map(i=>get('p'+i))
  function selectCase(i){
    idx=i;c=cases[i]
    q=book[i] ||= {m:[],prices:[]}
    reference=false;first=null
    const nextMark=[0,1,2,3,4,5].find(j=>j<3?!q.m[j]:!q.prices[j-3])
    tool=q.correction??nextMark??5
    get('case').replaceChildren(...cases.map((v,j)=>new Option('Chart '+pad(j+1)+' · '+v.symbol+(book[j]?.best!=null?' · '+book[j].best+'/100':''),j)))
    get('case').value=i
    get('source').textContent=(c.symbol.endsWith('USD')?'Coinbase':'Yahoo Finance')+' · 5 min · '+utc(c.b[0][0])+' – '+utc(c.b[17][0]).slice(11)+' UTC'
    fields.forEach((el,j)=>el.value=q.prices[j]??'')
    refresh()
    report()
  }
  get('case').onchange=e=>selectCase(+e.target.value)
  function activate(i){
    tool=i;first=null;delete q.correction;refresh()
  }
  function direction(d){
    if(q.dir!==d){q.dir=d;first=null;persist();refresh()}
  }
  get('bull').onclick=()=>direction(1)
  get('bear').onclick=()=>direction(-1)
  fields.forEach((el,i)=>{
    el.onfocus=()=>activate(i+3)
    el.oninput=()=>{q.prices[i]=el.value;persist();refresh()}
  })
  get('resetMark').onclick=()=>{
    if(first!==null){activate(tool);return}
    if(tool<3)q.m[tool]=null
    else fields[tool-3].value=q.prices[tool-3]=''
    persist();activate(tool)
  }
  get('compare').onclick=()=>{reference=!reference;refresh()}
  function pick(i,p){
    if(q.graded||!q.dir)return
    if(tool<2){
      const edge=p>=(c.b[i][2]+c.b[i][3])/2?2:3
      if(first===null){first=i;firstEdge=edge;refresh();return}
      if(i<=first){get('prompt').textContent='Choose a later candle than #'+(first+1)+', or clear the mark.';return}
      q.m[tool]=[first,i]
      if(tool===1)q.edges=[firstEdge,edge]
    }else if(tool===2)q.m[2]=[i,i]
    else fields[tool-3].value=q.prices[tool-3]=money(p)
    persist();activate(Math.min(5,tool+1))
  }
  function refresh(){
    const marked=[0,1,2].every(i=>q.m[i])
    get('tools').hidden=!q.dir||q.graded
    get('drillStep').textContent=q.graded?'Compare your work':!q.dir?'1 · Choose a direction':tool<3?'2 · Mark the '+names[tool].toLowerCase():'3 · Set your '+names[tool].toLowerCase()
    get('planHint').textContent=q.graded?'Your saved prices are below.':!q.dir?'Choose Long or Short to unlock the drawing tools.':!marked?'Mark the sweep, gap and order block to unlock prices.':'Click on the chart or enter your prices here.'
    for(const field of fields)field.closest('label').hidden=!marked
    get('marks').hidden=!q.dir
    get('tools').replaceChildren(...names.map((name,i)=>{
      const btn=document.createElement('button')
      btn.textContent=((i<3?q.m[i]:q.prices[i-3])?'✓ ':'')+(i===1?'FVG':name)
      btn.hidden=i>=3&&!marked
      btn.setAttribute('aria-pressed',i===tool)
      btn.disabled=q.graded||!q.dir
      btn.onclick=()=>activate(i)
      return btn
    }))
    get('prompt').textContent=q.graded?'Toggle the reference to compare your markings. Your feedback is below.':!q.dir?'Look at the last three candles. Did the strong move go up (Long) or down (Short)?':first===null?help[tool]:'Bar #'+(first+1)+(tool===1?(firstEdge===2?' high':' low')+' $'+money(c.b[first][firstEdge]):'')+' selected. Now mark '+(tool===0?'the sweep.':'the facing wick tip on the third candle.')
    get('answers').disabled=!!q.graded
    get('bull').disabled=get('bear').disabled=!!q.graded
    get('bull').setAttribute('aria-pressed',q.dir===1)
    get('bear').setAttribute('aria-pressed',q.dir===-1)
    get('marks').replaceChildren(...names.slice(0,3).map((name,i)=>{
      const b=document.createElement('button')
      b.type='button';b.disabled=!q.dir
      b.textContent=name+' · '+(q.m[i]?'#'+[...new Set(q.m[i])].map(n=>n+1).join(' → #'):'Mark')
      b.onclick=()=>{activate(i);get('tools').scrollIntoView({block:'nearest'})}
      return b
    }))
    const left=[0,1,2].filter(i=>!q.m[i]).length
    const [entry,stop,target]=q.prices.map(Number)
    const risk=(entry-stop)*q.dir,reward=(target-entry)*q.dir
    get('ratio').textContent=risk>0&&reward>0&&target&&stop?'Risk $'+money(risk)+' per unit · '+money(reward/risk)+'R to target':''
    get('grade').hidden=!!q.graded||!marked
    get('grade').disabled=!q.dir||left>0
    get('remaining').textContent=q.graded?'Score '+q.score+'/100 · Best '+q.best+'/100':left?left+' chart marks remaining':'All marks placed. Check your prices.'
    get('compare').hidden=!q.graded
    get('compare').textContent=reference?'Show my marks':'Show reference'
    get('legend').textContent=reference?'Reference marks · Your prices':'Your marks'
    get('resetMark').hidden=!!q.graded||!q.dir
    get('resetMark').textContent=first!==null?'Cancel first point':'Clear '+names[tool].toLowerCase()
    chart()
  }
  function chart(){
    if(!c||!svg.clientWidth)return
    const w=svg.clientWidth-66,h=svg.clientHeight-35,dx=w/18,b=c.b
    const x=i=>(i+.5)*dx
    const min=Math.min(...b.map(v=>v[3])),max=Math.max(...b.map(v=>v[2]))
    const span=(max-min)*1.32,lo=min-(max-min)*.16
    const y=p=>h*(1-(p-lo)/span)
    const line=(a,b,u,v,color,dash='')=>`<path stroke="${color}" d="M${a} ${b}L${u} ${v}" stroke-dasharray="${dash}"/>`
    const txt=(a,b,v,color='#c0cdde')=>`<text x="${a}" y="${b}" fill="${color}">${v}</text>`
    let html=''
    for(let j=1;j<=6;j++){
      const v=lo+j*span/7
      html+=line(0,y(v),w,y(v),'#2a394e')+txt(w+4,y(v)+4,money(v))
    }
    const marks=reference?[[c.pivot,c.sweep],[15,17],[c.block,c.block]]:q.m
    const dir=reference?c.dir:q.dir
    const l=dir===1?3:2
    for(let j=0;j<3;j++){
      if(!marks[j])continue
      const [i,k]=marks[j],a=x(i)-dx*.48,z=x(k)+dx*.48
      const edges=reference||!q.edges?[5-l,l]:q.edges
      const u=y(b[i][j===0?l:j===1?edges[0]:2]),v=y(b[k][j===1?edges[1]:3])
      const color=ink[j]
      html+=j===0?line(a,u,z,u,color,'5 3'):`<rect x="${a}" y="${Math.min(u,v)}" width="${z-a}" height="${Math.max(2,Math.abs(v-u))}" fill="${color}" fill-opacity=".24" stroke="${color}"/>`
      html+=txt(Math.max(0,Math.min(w-44,a)),Math.max(12,(j?Math.min(u,v):u)-6),['Sweep','FVG','OB'][j],color)
    }
    b.forEach(([,o,hi,low,close],i)=>{
      const color=close>=o?'#46d7b1':'#ff7581',a=x(i)
      if(i===first)html+='<rect x="'+(a-dx/2)+'" width="'+dx+'" height="'+h+'" fill="#ffffff20"/>'
      html+=line(a,y(hi),a,y(low),color)+`<rect x="${a-dx*.28}" y="${y(Math.max(o,close))}" width="${dx*.56}" height="${Math.max(1,Math.abs(y(o)-y(close)))}" fill="${color}"/>`
      html+='<g text-anchor="middle">'+txt(a,h+20,i+1,i===first?'orange':'#d4deea')+'</g>'
    })
    q.prices.forEach((p,j)=>{
      if(!p)return
      const v=Math.min(h-3,Math.max(13,y(+p)))
      html+=line(0,v,w,v,ink[3+j],'4 4')+txt(1,v-3,(y(+p)<0?'↑ ':y(+p)>h?'↓ ':'')+names[j+3]+' '+money(p),ink[3+j])
    })
    svg.innerHTML=html+'<g id="pointer"></g>'
    function read(i){
      const [t,o,h,l,z]=b[i]
      get('readout').textContent='#'+(i+1)+' · '+utc(t).slice(11)+' UTC   O '+money(o)+'   H '+money(h)+'   L '+money(l)+'   C '+money(z)
    }
    function point(e){
      const rect=svg.getBoundingClientRect(),a=e.clientX-rect.left,v=e.clientY-rect.top
      if(a<0||a>=w||v<0||v>h&&(tool>=3&&!q.graded))return
      return [Math.floor(a/dx),lo+span*(1-v/h)]
    }
    svg.onpointerleave=()=>{get('pointer').replaceChildren();read(17)}
    svg.onpointerleave()
    svg.onpointermove=e=>{
      const pt=point(e)
      if(!pt)return svg.onpointerleave()
      const [i,p]=pt
      read(i)
      get('pointer').innerHTML=line(x(i),0,x(i),h,'#a6b6ce','3 4')+line(0,y(p),w,y(p),'#a6b6ce','3 4')+txt(w+4,y(p)-3,money(p),'white')
    }
    svg.onclick=e=>{
      const pt=point(e)
      if(pt){pick(...pt);read(pt[0])}
    }
  }
  function evaluate(){
    const [[p,s],[a,z],[o]]=q.m
    const [entry,stop,target]=q.prices.map(Number)
    const risk=(entry-stop)*c.dir,profit=(target-entry)*c.dir
    const side=c.dir===1?'long':'short',extreme=c.dir===1?'low':'high'
    const floor=+money(Math.min(c.a,c.z)),ceil=+money(Math.max(c.a,c.z))
    const sweep=p===c.pivot&&s===c.sweep&&q.dir===c.dir
    const edges=q.edges||[q.dir===1?2:3,q.dir===1?3:2]
    const gap=a===15&&z===17&&edges[0]===(c.dir===1?2:3)&&edges[1]===5-edges[0]
    const beyond=(+money(c.wick)-stop)*c.dir>0
    const rr=risk>0&&profit+1e-8>=2*risk
    return [
      ['Liquidity sweep',sweep,20,'You marked #'+(p+1)+' to #'+(s+1)+'. '+(p!==c.pivot?'Count back ten bars from the sweep. ':'')+'Bar #'+(c.pivot+1)+' set the '+extreme+' at $'+money(c.level)+'. #'+(c.sweep+1)+' pierced it at $'+money(c.wick)+' and closed back inside at $'+money(c.b[c.sweep][4])+'.'],
      ['Fair value gap',gap,20,'You marked #'+(a+1)+' at $'+money(c.b[a][edges[0]])+' to #'+(z+1)+' at $'+money(c.b[z][edges[1]])+'. '+(gap?'':'Tap the '+(c.dir===1?'high then the low':'low then the high')+', skipping the middle bar. ')+'The gap runs from #16 ($'+money(c.a)+') to #18 ($'+money(c.z)+').'],
      ['Order block',o===c.block,20,'You marked #'+(o+1)+'. Work backward from #17. The first '+(c.dir===1?'down':'up')+' candle is #'+(c.block+1)+'. Include its wicks from $'+money(c.b[c.block][3])+' to $'+money(c.b[c.block][2])+'.'],
      ['Direction',q.dir===c.dir,10,'You chose '+(q.dir===1?'long':'short')+'. The sweep of a '+extreme+' and the '+(c.dir===1?'upward':'downward')+' displacement define a '+side+' setup in this drill.'],
      ['Entry',entry>=floor&&entry<=ceil,10,'Your $'+money(entry)+' entry is '+(entry<floor?'below':entry>ceil?'above':'inside')+' the gap. This exercise uses a retracement between $'+money(floor)+' and $'+money(ceil)+'.'],
      ['Stop loss',beyond&&risk>0,10,'Your stop is $'+money(stop)+'. '+(risk<=0?'It must be on the loss side of the expected '+side+' entry. ':'')+'The setup is invalidated '+(c.dir===1?'below':'above')+' the sweep tip at $'+money(c.wick)+'. A stop exactly on the wick does not clear it.'],
      ['Take profit',rr,10,risk>0?'Your $'+money(target)+' target gives '+money(profit/risk)+'R. For 2R, move twice the $'+money(risk)+' risk from entry in the '+side+' direction to $'+money(entry+c.dir*2*risk)+'.':'Correct the stop relative to your entry first. Then measure twice that distance in the '+side+' direction.']
    ]
  }
  function report(){
    const box=get('report')
    box.hidden=!q.graded
    if(!q.graded)return
    const rows=evaluate()
    box.innerHTML='<div class="desk-title"><h3>'+q.score+' / 100 · '+(q.score===100?'Setup mastered':'Review your plan')+'</h3><div class="strip"><button id="retryDrill">Try again</button><button id="nextDrill" class="hot">Next chart →</button></div></div><p>Scored against the '+(c.dir===1?'long':'short')+' exercise rules. The result measures your process, not profitability.</p><div class="feedback-grid">'+rows.map(([title,ok,n,msg])=>'<div><strong class="'+(ok?'hit':'miss')+'">'+(ok?'✓ ':'↗ ')+title+' · '+(ok?n:0)+'/'+n+'</strong><p>'+msg+'</p></div>').join('')+'</div>'
    get('retryDrill').onclick=()=>{
      q.graded=false;reference=false
      const missed=rows.findIndex(r=>!r[1])
      if(missed===-1){q.prices=[];q.m=[];delete q.dir}
      q.correction=missed>3?missed-1:missed>=0&&missed<3?missed:0
      persist();selectCase(idx)
      root.scrollIntoView()
    }
    get('nextDrill').onclick=()=>{selectCase((idx+1)%cases.length);root.scrollIntoView()}
    const delta=q.attempts?.length>1?q.score-q.attempts.at(-2).score:0
    const misses=rows.filter(row=>!row[1])
    box.querySelector('p').textContent=(delta>0?'Up '+delta+' points since your last try. ':'')+(misses.length?'Focus on '+misses[0][0].toLowerCase()+' first. Try again keeps your other answers.':'All seven checks passed. You can finish here for today.')
    const grid=box.querySelector('.feedback-grid')
    const passed=document.createElement('details')
    passed.innerHTML='<summary>What you got right ('+(rows.length-misses.length)+')</summary><div class="feedback-grid"></div>'
    Array.from(grid.children).forEach((child,j)=>{if(rows[j][1])passed.lastChild.append(child)})
    if(misses.length<rows.length)box.append(passed)
    const finish=document.createElement('button')
    finish.textContent='Finish session'
    finish.className='hot'
    finish.onclick=()=>window.finishPractice(idx)
    get('nextDrill').classList.remove('hot')
    get('nextDrill').after(finish)
  }
  get('planDrill').onsubmit=e=>{
    e.preventDefault()
    if(q.graded||!q.dir||[0,1,2].some(i=>!q.m[i]))return
    q.score=evaluate().reduce((n,[,ok,v])=>n+(ok?v:0),0)
    q.best=Math.max(q.best||0,q.score)
    q.attempts ||= []
    q.attempts.push({when:Date.now(),score:q.score,misses:evaluate().filter(row=>!row[1]).map(row=>row[0])})
    q.graded=true;first=null
    delete q.correction
    persist();credit('Chart challenge');selectCase(idx)
    get('report').scrollIntoView({block:'nearest'})
  }
  new ResizeObserver(chart).observe(svg)
  function visit(){
    badge()
    if(document.body.dataset.page==='drill'){
      const saved=Number(localStorage.getItem('edgework.lastChart'))
      const i=window.challengeIndex??(book[saved]?saved:data.day%cases.length)
      selectCase(i)
      if(q.graded)get('report').scrollIntoView({block:'start',behavior:'instant'})
    }
    delete window.challengeIndex
  }
  addEventListener('pagechange',visit)
  visit()
})()
