(() => {
  const root = document.querySelector('#backtest .tool-body')
  if (!root) return
  const key = 'edgework.manual-backtest.v1'
  const initial = {
    name: 'Sweep, shift and gap',
    rules: 'Use five-minute US stock candles from 9:30 to 11:00 New York time. After a sweep below yesterday’s low and a close back above it, wait for a close above the prior confirmed swing high. Test a trade through the next bullish gap midpoint within three bars. Stop one cent below the sweep, target 2R, close or cancel at 11:00.',
    trades: []
  }
  let state = { selected: 0, sets: [initial] }
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (saved?.sets?.[saved.selected]?.trades) state = saved
  } catch { /* A storage warning appears on the next attempted save. */ }

  root.innerHTML = `
    <style>
      #backtest .bt-wrap{display:grid;grid-template-columns:minmax(0, .9fr) minmax(0, 1.1fr);gap:5%;align-items:start}
      #backtest .bt-wrap *{min-width:0}
      #backtest .bt-wrap p{font:15px/1.5 var(--font);color:var(--muted);max-width:none;margin:14px 0}
      #backtest .bt-wrap label{display:block;font-size:14px}
      #backtest .bt-wrap :is(select,input,textarea){display:block;font:16px var(--font);color:var(--ink);background:var(--white);border-radius:9px;padding:12px 10px;width:100%;border:1px solid var(--line);margin:7px 0 0}
      #backtest .bt-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin:18px 0}
      #backtest .bt-links{display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin-top:14px}
      #backtest .bt-links button:not(.primary),#backtest tbody button{text-decoration:underline;text-underline-offset:4px;font-size:14px;padding:6px 0}
      #backtest .bt-wrap .primary{padding:13px 22px;font-size:16px}
      #backtest .bt-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;padding-block:18px;border-block:1px solid var(--line);font-size:14px;color:var(--muted)}
      #backtest .bt-stats strong{display:block;font-weight:500;color:var(--ink);font-size:clamp(23px,2.4vw,38px);letter-spacing:-.045em;overflow-wrap:anywhere}
      #backtest .bt-graph{width:100%;height:145px;display:block}
      #backtest .bt-scroll{max-height:250px;overflow:auto}
      #backtest table{width:100%;font-size:14px;text-align:right;border-collapse:collapse;font-variant-numeric:tabular-nums}
      #backtest :is(th,td){padding:8px 4px;border-bottom:1px solid var(--line);white-space:nowrap}
      #backtest :is(th,td):first-child{text-align:left;padding-left:0}
      #backtest .bt-wrap [hidden]{display:none}
      @media(max-width:850px){#backtest .bt-wrap{grid-template-columns:minmax(0,1fr);gap:30px}}
      @media(max-width:420px){#backtest .bt-pair{grid-template-columns:1fr}#backtest table{font-size:12px}}
    </style>
    <div class="bt-wrap">
      <div>
        <label>Rule set<select id="bt-set"></select></label>
        <div class="bt-links"><button id="bt-new" aria-expanded="false" aria-controls="bt-create">New rule set</button><button id="bt-demo">View sample trades</button></div>
        <form id="bt-create" hidden>
          <label>Rule set name<input name="title" required maxlength="70" placeholder="Morning sweep v2"></label>
          <label>Replay rules<textarea name="rules" rows="4" required maxlength="1800" placeholder="Market, session, confirmation, entry, expiry, stop and target"></textarea></label>
          <div class="bt-links"><button class="primary">Save rules</button><button type="button" id="bt-cancel">Cancel</button></div>
        </form>
        <p id="bt-rules" style="white-space:pre-line;overflow-wrap:anywhere"></p>
        <form id="bt-trade">
          <div class="bt-pair">
            <label>Replay date<input type="date" name="date" required></label>
            <label>Gross outcome<select name="outcome"><option>Win</option><option>Loss</option><option>Scratch</option></select></label>
            <label>Size of result (R)<input type="number" name="size" value="2" step="0.001" min="0.001" max="100000" required></label>
            <label>Round-trip cost (R)<input type="number" name="cost" value="0.05" step="0.001" min="0" max="100000" required></label>
          </div>
          <button class="primary">Add trade</button>
          <p>Enter fills in replay order. Use positive sizes for wins and losses. If you planned to risk $50, a $100 gain is 2R and $2.50 in costs is 0.05R. Count each cost once.</p>
        </form>
        <p id="bt-message" role="status"></p>
      </div>
      <div>
        <div class="bt-stats" aria-live="polite"></div>
        <div class="stress" hidden>
          <h3>Stress test</h3>
          <label><input type="checkbox" id="double-cost"> Double all costs</label>
          <label><input type="checkbox" id="skip-best"> Remove the largest net win</label>
          <p id="stress-report" role="status"></p>
          <button class="transfer" id="study-results">Explain my results →</button>
        </div>
        <p id="bt-chart-title"></p>
        <svg class="bt-graph" viewBox="0 0 500 145" preserveAspectRatio="none" role="img" aria-labelledby="bt-chart-title"></svg>
        <div class="bt-scroll">
          <table aria-label="Replay trades in chronological order"><thead><tr><th>Date</th><th>Gross R</th><th>Cost R</th><th>Net R</th><th>Action</th></tr></thead><tbody></tbody></table>
        </div>
      </div>
    </div>`

  const find = selector => root.querySelector(selector)
  const picker = find('#bt-set')
  const editor = find('#bt-create')
  const entry = find('#bt-trade')
  const fields = entry.elements
  const today = new Date()
  fields.date.max = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
  fields.date.value = fields.date.max
  const current = () => state.sets[state.selected]
  const format = value => Number(value.toFixed(3)).toString()
  const stress = find('.stress')
  const doubleCost = find('#double-cost')
  const skipBest = find('#skip-best')
  let scenario
  function compare(){
    const active=current()
    const outcomes=active.trades.map(t=>t.gross-t.cost*(doubleCost.checked?2:1))
    const best=Math.max(0,...outcomes)
    skipBest.disabled=best===0
    if(!best)skipBest.checked=false
    if(skipBest.checked)outcomes.splice(outcomes.indexOf(best),1)
    const count=outcomes.length
    const net=outcomes.reduce((a,b)=>a+b,0)
    scenario={count,net,mean:count?net/count:0}
    find('#study-results').disabled=!count
    find('#stress-report').textContent=count
      ? count+' trades · '+format(net)+'R net · '+format(net/count)+'R per trade. The chart below keeps the original results.'
      : 'No trades left in this scenario. Restore the winner to continue.'
  }
  stress.onchange=compare
  find('#study-results').onclick=()=>{
    const {count,net,mean}=scenario
    const positive=mean>0?'The sample earned more than it lost after costs.':mean<0?'Losses and costs exceeded gains in this sample.':'Gains exactly covered losses and costs.'
    show('What did each trade earn?',`<p>${format(net)}R ÷ ${count} trades = ${format(mean)}R on average.</p>
      <p>${positive} A scratch trade still counts as an attempt. Its fees reduce the net average.</p>
      <p>If every trade had $50 of initial risk, that average would equal $${(50*mean).toFixed(2)} per trade. The next trade can still lose.</p>
      <p>Compare the full sample with the same trades at twice the costs. If the sign changes, a small error in the cost estimate could change your conclusion.</p>
      ${button('day1','Study expected value')}`,current().name+' / '+(doubleCost.checked?'2× costs':'Recorded costs')+(skipBest.checked?' / Best win removed':''))
  }

  function save(message) {
    try {
      localStorage.setItem(key, JSON.stringify(state))
      window.queueNote?.(1)
      find('#bt-message').textContent = message
    } catch {
      find('#bt-message').textContent = 'Storage unavailable. Changes will last only until you reload.'
    }
    render()
  }

  window.saveSimulation=set=>{
    const next={sets:[...state.sets,set],selected:state.sets.length}
    localStorage.setItem(key,JSON.stringify(next))
    state=next
    window.queueNote?.(1)
    render()
  }
  function render() {
    const active = current()
    picker.replaceChildren(...state.sets.map((set, index) => new Option(set.name, index)))
    picker.value = state.selected
    find('#bt-rules').textContent = active.rules
    window.dispatchEvent(new CustomEvent('ruleschange',{detail:active}))
    entry.hidden = Boolean(active.demo)
    find('#bt-demo').hidden = Boolean(active.demo)
    const list = find('tbody')
    list.replaceChildren()
    const curve = [0]
    let peak = 0
    let drawdown = 0
    let wins = 0
    active.trades.forEach(({date, gross, cost}, index) => {
      const net = gross - cost
      const total = curve.at(-1) + net
      curve.push(total)
      peak = Math.max(peak, total)
      drawdown = Math.max(drawdown, peak - total)
      if (net > 0) wins++
      const row = list.insertRow()
      for (const value of [date, format(gross), format(cost), format(net)]) row.insertCell().textContent = value
      const action = row.insertCell()
      if (active.demo) {
        action.textContent = 'Sample'
      } else {
        const remove = document.createElement('button')
        remove.textContent = 'Delete'
        remove.setAttribute('aria-label', 'Delete trade ' + (index + 1) + ' on ' + date)
        remove.onclick = () => {
          active.trades.splice(index, 1)
          save('Trade deleted.')
        }
        action.append(remove)
      }
    })
    const count = active.trades.length
    stress.hidden=!count
    compare()
    const total = curve.at(-1)
    const stats = find('.bt-stats')
    stats.replaceChildren()
    for (const [label, value] of [
      ['Trades', count], ['Net win rate', count ? (wins / count * 100).toFixed(1) + '%' : '—'],
      ['Net result', format(total) + 'R'], ['Mean per trade', count ? format(total / count) + 'R' : '—'],
      ['Max drawdown', format(drawdown) + 'R'], ['Peak net result', format(peak) + 'R']
    ]) {
      const item = document.createElement('div')
      const number = document.createElement('strong')
      number.textContent = value
      item.append(label, number)
      stats.append(item)
    }
    find('.bt-scroll').hidden = !count
    find('#bt-chart-title').textContent = count
      ? 'Cumulative net R by trade. The shaded area shows the drop from the running peak.'
      : 'Add a trade or view the sample to see your cumulative net R and drawdown.'
    const chart = find('.bt-graph')
    chart.style.display = count ? 'block' : 'none'
    if (!count) return
    const low = Math.min(...curve)
    const y = value => 135 - (value - low) * 125 / (peak - low || 1)
    const point = (value, i) => (i * 500 / count) + ',' + y(value)
    let runningPeak = 0
    const peaks = curve.map((value, i) => {
      runningPeak = Math.max(runningPeak, value)
      return point(runningPeak, i)
    })
    const line = curve.map(point).join(' ')
    chart.innerHTML = `
      <polygon points="${line} ${peaks.reverse().join(' ')}" fill="var(--tint)"/>
      <path d="M0 ${y(0)} H500" stroke="var(--muted)" stroke-dasharray="4 5"/>
      <polyline points="${line}" stroke="var(--accent)" fill="none" stroke-width="3" vector-effect="non-scaling-stroke"/>`
  }

  function showEditor(open) {
    editor.hidden = !open
    find('#bt-new').setAttribute('aria-expanded', String(open))
    if (open) editor.elements.title.focus()
  }
  find('#bt-new').onclick = () => showEditor(editor.hidden)
  find('#bt-cancel').onclick = () => showEditor(false)
  picker.onchange = () => {
    doubleCost.checked=skipBest.checked=false
    state.selected = Number(picker.value)
    showEditor(false)
    save('')
  }
  editor.onsubmit = event => {
    event.preventDefault()
    const name = editor.elements.title.value.trim()
    const rules = editor.elements.rules.value.trim()
    if (!name || !rules || state.sets.some(set => set.name.toLowerCase() === name.toLowerCase())) {
      find('#bt-message').textContent = 'Enter a unique name and describe your rules.'
      return
    }
    state.selected = state.sets.push({name, rules, trades: []}) - 1
    editor.reset()
    showEditor(false)
    save('Rule set saved in this browser.')
  }
  fields.outcome.onchange = () => {
    fields.size.disabled = fields.outcome.value === 'Scratch'
    fields.size.value = {Win: 2, Loss: 1, Scratch: 0}[fields.outcome.value]
  }
  entry.onsubmit = event => {
    event.preventDefault()
    if (current().demo) return
    const sign = {Win: 1, Loss: -1, Scratch: 0}[fields.outcome.value]
    const trades = current().trades
    trades.push({date: fields.date.value, gross: sign * Number(fields.size.value), cost: Number(fields.cost.value)})
    trades.sort((a, b) => a.date.localeCompare(b.date))
    save('Trade saved in this browser.')
  }
  find('#bt-demo').onclick = () => {
    let index = state.sets.findIndex(set => set.demo)
    if (index < 0) {
      const trades = [2, -1, -1, 1.5, 0, 2, -1, 2].map((gross, i) => ({
        date: '2025-03-' + ['03','04','05','06','07','10','11','12'][i], gross, cost: 0.05
      }))
      index = state.sets.push({
        demo: true, name: 'Sample · Eight simulated trades', trades,
        rules: 'Fictional replay of the sweep, shift and gap setup. Each fill costs 0.05R. The scratch loses its fee. Switch rule sets above to log your own observations.'
      }) - 1
    }
    state.selected = index
    showEditor(false)
    save('Sample data only.')
  }
  window.recordFill=(session,t)=>{
    let set=state.sets.find(s=>s.session===session.id)
    if(!set){
      set={session:session.id,name:session.symbol+' · '+session.mode+' · '+session.time.slice(0,16).replace('T',' '),
        rules:session.rule,trades:[]}
      state.sets.push(set)
    }
    const risk=Math.abs(t.entry-t.stop)*t.qty
    const gross=(t.exit-t.entry)*t.qty*(t.direction==='Long'?1:-1)/risk
    if(!set.trades.some(row=>row.id===t.id))set.trades.push({id:t.id,date:t.date,gross,cost:t.costs/risk})
    state.selected=state.sets.indexOf(set)
    doubleCost.checked=skipBest.checked=false
    save('Replay fill saved. Journal edits are separate from these original results.')
  }
  render()
})()
