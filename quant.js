(()=>{
  const {plan,glossary,flow,groups,checks,base}=window.RitCourse
  const key='edgework.quant.v1'
  const state=JSON.parse(localStorage.getItem(key)||'{"day":0,"days":{},"projects":{}}')
  const save=()=>localStorage.setItem(key,JSON.stringify(state))
  const root=$('#quant')
  const text=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  // Edgework examples follow the installed learning map in source order.
  const lessons=[
    ['Orientation','Two simulations both earned 40%. One used future prices. The other paid no fees. Neither result tells you what a new trade will earn.','What should you check first?','When the signal was knowable','The chart colors','A signal must exist before the simulated order.'],
    ['Bayes’ theorem','Ten setups passed a filter. Six were winners. The filter tells you which group to count.','What fraction of passing setups won?','60%','10%','Divide six wins by the ten filtered examples.'],
    ['Expected value','Four trades gain 2R each. Six lose 1R each. Total costs are 1R. R is the amount risked per trade.','What is the average after costs?','0.1R','1R','Eight minus six minus one leaves 1R over ten trades.'],
    ['Variance','With independent returns and constant variance, variances add. Standard deviation is the square root of variance.','Daily volatility is 1%. What is four-day volatility under these assumptions?','2%','4%','Multiply by the square root of four.'],
    ['Fat tails','A sample has nine gains of 1R and one loss of 12R. Extreme outcomes can dominate a high win rate.','What was the total?','−3R','+9R','Sum the nine gains and subtract twelve.'],
    ['Correlation','Holding two equal positions in assets with identical returns leaves the same fluctuations as holding one.','What is the correlation of two identical, varying series?','+1','0','They move together at every observation.'],
    ['Probability review','A system wins 45% at +2R and loses 55% at −1R before costs.','Can its gross average be positive?','Yes, +0.35R','No, most trades lose','Multiply each outcome by its frequency, then add.'],
    ['Python setup','A synthetic run feeds generated prices into a program. Use it to check that the program runs and the outputs make sense.','What can a synthetic run verify?','The code path works','The strategy is profitable','Generated data is a software check.'],
    ['Sample size','Three wins from four trades give 75%. One more loss changes the rate to 60%. Small samples move sharply.','After 75 wins in 100 trades, one more loss changes the rate by…','Less than one percentage point','Fifteen percentage points','75 divided by 101 is about 74.26%.'],
    ['Confidence intervals','For a zero-mean test, divide the estimated mean by its standard error. Serial dependence can distort naive standard errors.','Mean 0.4%, standard error 0.2%. What is t?','2','0.08','Divide 0.4 by 0.2 using the same units.'],
    ['Regression and beta','In a simple regression, the market coefficient measures the fitted response of returns to a change in the benchmark.','Beta is 1.5. How much does the fitted return change for a one-point market rise?','1.5 percentage points','0.5 percentage points','Multiply the market move by beta. Actual returns can differ.'],
    ['Working with prices','A two-for-one split changes one $100 share into two $50 shares. Compare consistently adjusted series.','What is the return from the split alone?','0%','−50%','Two times fifty equals the original hundred.'],
    ['Time series','Autocorrelation compares a series with a lagged version of itself. Volatility clustering concerns the size of moves.','Which pair measures lag-one return autocorrelation?','Today’s return and yesterday’s return','Two different assets today','Shift the same series by one date.'],
    ['Statistics review','A portfolio falls from 100 to 80 and later returns to 100. Its ending return hides the dip.','Which metric records that peak-to-trough decline?','Drawdown','Beta','Use the running peak as the reference.'],
    ['Strategy families','Trend following tests continuation. Mean reversion tests whether a deviation narrows. Write the economic reason before you test.','Which hypothesis expects an unusually wide spread to shrink?','Mean reversion','Trend continuation','Narrowing means a move toward the reference.'],
    ['Time-series momentum','A price rises from 100 to 110 while its peers fall. Its own past return is positive.','Which input describes time-series momentum?','The asset’s own past return','Its ranking against peers','Look back along one series.'],
    ['Cross-sectional momentum','Three assets returned −2%, −4% and −6%. Rank them over the same window.','Which asset ranks highest?','−2%','−6%','Relative leadership can occur even when all returns are negative.'],
    ['Value and quality','A value screen can compare book equity to market value. A quality screen can compare profitability.','Book equity 40, market value 100. What is book-to-market?','0.4','2.5','Divide book equity by market value.'],
    ['Low volatility','For a simple Sharpe comparison, divide mean excess return by volatility over matching periods.','Which ratio is larger?','6% divided by 8%','10% divided by 20%','The ratios are 0.75 and 0.5.'],
    ['Carry and volatility','A hypothetical carry position earns 3% in interest and loses 5% on currency moves. Ignore compounding and fees.','What is the approximate return?','−2%','+3%','Include both the interest and the currency loss.'],
    ['Pairs trading','Define a spread as A minus twice B. An unusual spread can persist if the relationship changes.','A is 105 and B is 50. What is the spread?','5','55','Subtract two times fifty from 105.'],
    ['Backtest pitfalls','An index test from 2015 uses only members that survived until today. Removed companies disappear from history.','What went wrong?','Survivorship bias','Too much slippage','Use membership known at each historical date.'],
    ['Performance metrics','A strategy earns 4R gross on 20 fills. Each costs 0.1R.','What is the net total?','2R','3.9R','Subtract twenty fees from the gross result.'],
    ['Pre-flight review','A strategy needs the final close to compute its signal. The simulation buys at that same close.','What should you test instead?','The next available bar','The prior open','The final signal was unavailable before the close.'],
    ['Sizing and Kelly','If your model overstates the win probability, its estimated Kelly fraction can be too large. Compare smaller simulated fractions.','A $50 budget allows how many units at $2.50 risk per unit?','20','125','Divide the budget by risk per unit.'],
    ['Drawdowns','A drop from 100 to 75 is a 25% decline. Recovery starts from 75.','What gain returns 75 to 100?','About 33.3%','25%','Divide the required gain of 25 by the reduced balance of 75.'],
    ['Claude Code setup','The repository supplies five teaching and research commands. Use a tutor for concepts and a skeptical reviewer for a finished test.','Which command starts guided lessons?','/learn','/critique','The tutor follows the learning map.'],
    ['From idea to specification','A rule like “buy a strong rebound” leaves room for hindsight. A threshold and expiry make a decision reproducible.','Which entry rule is testable?','First close above 101 before 11:00 UTC','When it looks strong','State the observation, level and deadline before replay.'],
    ['Hold-out testing','Reserve later dates before choosing parameters. Changing rules after seeing the hold-out makes it part of development.','Where should the revised rule be evaluated?','Fresh untouched dates','The same hold-out again','Keep the original result and reserve independent data.'],
    ['Paper trading rules','Write a daily cap and a stop condition. A simulated $100 cap with $75 used leaves $25.','Does $30 of planned risk fit?','No','Yes','Available room is only $25 before additional costs.']
  ]
  const practice={1:'journal',2:'expectancy',3:'expectancy',7:'expectancy',12:'backtest',15:'lab',22:'backtest',23:'backtest',24:'backtest',25:'risk',26:'journal',28:'backtest',29:'backtest',30:'journal'}
  const stage=[0,1,1,1,1,1,1,1,1,1,1,2,2,2,3,3,3,3,3,3,3,4,4,4,5,5,6,6,6,7]
  const total=()=>Object.values(state.days).filter(r=>r.done).length
  window.quantLesson=move
  const link=(title,url)=>url.startsWith(base)?'<button data-source="'+text(url.slice(base.length))+'">'+text(title)+' →</button>':'<a rel="noopener noreferrer" target="_blank" href="'+text(url)+'">'+text(title)+' ↗</a>'
  const source=link('RitOnchain · Original plan',base+'learning-map/30-day-plan.md')
  const creditLine='<small>Adapted from '+source+' · '+link('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/')+'. Edgework adds examples, checks and local notes.</small>'
  function render(){
    const d=plan[state.day],r=state.days[state.day]||={},[title,body,ask,yes,no,hint]=lessons[state.day]
    const actions={3:'Work through a second example with a different cost.',7:'Review your missed checks from days 1–6.',29:'Backtest your idea using a hold-out. List three reasons the result might fail.'}
    const target=routes.find(row=>row[0]===practice[d.num])
    const order=[yes,no]
    if([1,3,4,8,11,13,15,16,19,21,23,26,28,29].includes(d.num))order.reverse()
    root.innerHTML=`
    <div class="quant-head"><h2>Quant foundations</h2><span>${total()} / 30 complete</span></div>
    <progress max="30" value="${total()}" aria-label="Quant course progress"></progress>
    <div class="quant-grid">
      <div>
        <label>Choose a day <select id="quantDay">${plan.map((row,i)=>'<option value="'+i+'">'+(state.days[i]?.done?'✓ ':'')+row.num+' · '+lessons[i][0]+'</option>').join('')}</select></label>
        <p>${text(d.week)}</p>
        <h3>${text(title)}</h3>
        <p>${text(body)}</p>
        <h4>Read and apply</h4>
        <p>${text(actions[d.num]||d.task)}</p>
        <div class="strip">${d.links.map(({label,url})=>link(label,url)).join('')}${target?'<a href="#'+target[0]+'">Open '+target[1]+' →</a>':''}</div>
        <label class="quant-note">Your work · saved on this device<textarea id="quantNote" rows="3" placeholder="Record your result, reasoning or an open question."></textarea></label>
        ${d.num===28?'<button id="sendRules" class="primary">Use in strategy tests</button>':''}
        ${[8,16,17,19,21,23,27].includes(d.num)?'<details><summary>Where to run the exercise</summary><p><a href="#python">Run the original Python strategies →</a> or <a href="#library">read the complete library →</a>. Claude Code commands are reference material.</p><p>'+link('Setup and synthetic tests',base+'code/README.md')+'</p></details>':''}
        <details><summary>Stage checkpoint</summary><p>${text(checks[stage[state.day]])}</p></details>
      </div>
      <div>
        <section class="quick">
          <h3>Check your understanding</h3>
          <p>${text(ask)}</p>
          ${order.map((ans,i)=>'<button class="quantAnswer">'+text(ans)+'</button>').join('')}
          <p id="quantReply" role="status"></p>
          <button id="quantDone" class="primary">Finish day ${d.num}</button>
        </section>
        <details><summary>Search the glossary · ${glossary.length} terms</summary><input id="termSearch" type="search" placeholder="Find a term" aria-label="Search glossary"><div id="terms"></div></details>
        <details><summary>Research workflow</summary>${flow.map(([name,desc])=>'<h4>'+text(name)+'</h4><p>'+text(desc)+'</p>').join('')}${link('Full workflow',base+'claude/workflows.md')}</details>
      </div>
    </div>${creditLine}`
    $('#quantDay').value=state.day
    $('#quantDay').onchange=e=>move(+e.target.value)
    $('#quantNote').value=r.note||''
    $('#quantNote').oninput=e=>{r.note=e.target.value;write()}
    if(d.num===28){
      $('#quantNote').maxLength=1800
      $('#quantNote').rows=6
      $('#quantNote').placeholder='Market and session, signal, next-bar entry, exit, sizing, costs, benchmark, hold-out dates and rejection rule'
      $('#sendRules').onclick=()=>{
        const rules=$('#quantNote').value.trim(),editor=$('#bt-create')
        if(!rules){$('#quantNote').focus();return}
        if(editor.elements.rules.value&&editor.elements.rules.value!==rules&&!confirm('Replace the unsaved rules in the backtest editor?'))return
        goPage('backtest')
        if(editor.hidden)$('#bt-new').click()
        editor.elements.rules.value=rules
        editor.elements.title.focus()
      }
    }
    function write(){state.days[state.day]=r;save()}
    function update(){
      for(const [j,b] of root.querySelectorAll('.quantAnswer').entries()){
        b.disabled=!!r.correct
        b.classList.toggle('right',!!r.correct&&order[j]===yes)
      }
      $('#quantReply').textContent=r.correct?'Correct. '+hint:r.missed?'Try again. '+hint:'Select an answer to unlock the next step.'
      $('#quantDone').disabled=!r.correct
      if(r.done)$('#quantDone').textContent=total()===30?'See progress':'Continue to next unfinished day'
    }
    root.querySelectorAll('.quantAnswer').forEach((b,i)=>b.onclick=()=>{
      r.correct=order[i]===yes
      if(!r.correct)r.missed=true
      write();update()
    })
    $('#quantDone').onclick=()=>{
      if(!r.correct)return
      if(!r.done){r.done=true;write();credit('Quant lesson')}
      if(total()===30)return goPage('progress')
      const next=plan.findIndex((_,i)=>i>state.day&&!state.days[i]?.done)
      move(next===-1?plan.findIndex((_,i)=>!state.days[i]?.done):next)
    }
    function terms(){
      const term=$('#termSearch').value.trim().toLowerCase()
      $('#terms').innerHTML=glossary.filter(([word])=>word.toLowerCase().includes(term)).map(([word,def])=>'<p><b>'+text(word)+'</b> · '+text(def)+'</p>').join('')||'Try a shorter term.'
    }
    $('#termSearch').oninput=terms
    terms();update()
  }
  function move(i){state.day=i;save();render();$('#quantDay').focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'})}
  function audit(active){
    const key=JSON.stringify([active.session||active.name,active.rules])
    const record=state.projects[key] ||= {}
    const box=document.createElement('details')
    box.id='preflight'
    box.innerHTML='<summary></summary><p>Review this rule set against RitOnchain’s checklist. These are your own assessments. Leave anything you cannot verify open.</p>'+
      groups.map(g=>'<details><summary>'+text(g.name)+'</summary>'+g.items.map(item=>'<label>'+text(item)+'<select><option value="">Unchecked</option><option>Pass</option><option>Fix</option><option>Not applicable</option></select></label>').join('')+'</details>').join('')+
      '<p id="auditResult" role="status"></p>'+link('Source checklist',base+'backtesting/checklist.md')
    const items=groups.flatMap(g=>g.items)
    const fields=[...box.querySelectorAll('select')]
    function summary(){
      const n=fields.filter(f=>f.value).length
      const issues=fields.filter(f=>f.value==='Fix').length
      box.querySelector('summary').textContent='Backtest review · '+n+' / '+fields.length
      box.querySelector('#auditResult').textContent=issues+' to fix · '+(fields.length-n)+' unchecked'
    }
    fields.forEach((field,i)=>{
      field.value=record[items[i]]||''
      field.onchange=()=>{record[items[i]]=field.value;save();summary()}
    })
    summary()
    $('#preflight')?.remove()
    $('#bt-rules').after(box)
  }
  function visit(){
    if(document.body.dataset.page==='quant')render()
    if(document.body.dataset.page==='progress'){
      $('#quantProgress')?.remove()
      $('#progress').insertAdjacentHTML('beforeend','<div id="quantProgress" class="sheet"><h3>Quant foundations</h3><p>'+total()+' / 30 complete</p><a href="#quant">Open quant plan →</a></div>')
    }
  }
  const sets=JSON.parse(localStorage.getItem('edgework.manual-backtest.v1')||'null')
  audit(sets?.sets?.[sets.selected]||{name:$('#bt-set').selectedOptions[0].textContent,rules:$('#bt-rules').textContent})
  addEventListener('ruleschange',e=>audit(e.detail))
  addEventListener('pagechange',visit)
  visit()
})()
