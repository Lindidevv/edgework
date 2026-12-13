(() => {
  const root = document.querySelector('#journal .tool-body')
  if (!root) return
  const key = 'edgework.trades.v1'
  const money = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD'})
  const today = new Date()
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset())
  const date = today.toISOString().slice(0,10)
  root.innerHTML = `
    <style>
      #journal .tool-body{display:block;font-variant-numeric:tabular-nums}
      #journal .ledger-stats,#journal form{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px}
      #journal .ledger-stats{border-block:1px solid var(--line);padding:24px 0;margin-bottom:30px}
      #journal .ledger-stats strong{display:block;font-weight:500;font-size:clamp(24px,2.4vw,40px);letter-spacing:-.045em;overflow-wrap:anywhere}
      #journal label,#journal .ledger-stats span,#journal .ledger-note{font-size:14px;color:var(--muted);line-height:1.5;min-width:0}
      #journal :is(input,select,textarea){appearance:auto;font:16px var(--font);color:var(--ink);width:100%;min-width:0;margin-top:6px;display:block;background:var(--paper);border-radius:9px;padding:12px;border:1px solid var(--line);height:48px}
      #journal textarea{resize:vertical;min-height:48px}
      #journal .ledger-notes{grid-column:1/-1}
      #journal .wide{grid-column:1/-1}
      #journal .ledger-actions{display:flex;align-items:center;flex-wrap:wrap;gap:18px}
      #journal .ledger-actions output{font-size:16px}
      #journal .ledger-history{margin-top:34px}
      #journal .ledger-row{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr) auto;gap:16px;align-items:center;border-top:1px solid var(--line);padding:20px 0;overflow-wrap:anywhere}
      #journal .ledger-row button{padding:10px 0 10px 18px;font-size:15px;text-decoration:underline;text-underline-offset:4px}
      #journal .ledger-row summary{cursor:pointer}
      #journal .ledger-row p{white-space:pre-wrap;margin-top:10px;font-size:15px;line-height:1.5}
      #journal .ledger-row strong{font-weight:500;font-size:21px}
      @media(max-width:760px){
        #journal .ledger-stats,#journal form{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
        #journal .ledger-notes{grid-column:1/-1}
        #journal .ledger-row{grid-template-columns:minmax(0,1fr) auto}
        #journal .ledger-row div:last-child{grid-column:1/-1;text-align:right}
      }
    </style>
    <div class="ledger-filters">
      <label>Filter trade history<input type="search" placeholder="Symbol, setup or notes"></label>
      <label>Execution<select><option value="">All trades</option><option>Followed plan</option><option>Rule violation</option><option>Unrated</option></select></label>
    </div>
    <div class="ledger-stats"></div>
    <p class="ledger-note" role="status" id="reflection"></p>
    <details class="setup-table" hidden>
      <summary>Compare setups</summary>
      <table><thead><tr><th>Setup</th><th>Trades</th><th>Win %</th><th>Mean R</th></tr></thead><tbody></tbody></table>
      <small>These results use the filtered trades after costs. Small groups can be dominated by one outcome.</small>
    </details>
    <button class="transfer" id="download-ledger">Export filtered CSV ↓</button>
    <details id="journalEditor"><summary>Add a trade manually</summary><form>
      <label>Trade date<input type="date" name="date" required value="${date}"></label>
      <label>Symbol<input name="symbol" required maxlength="24" placeholder="AAPL"></label>
      <label>Direction<select name="direction"><option>Long</option><option>Short</option></select></label>
      <label>Setup<input name="setup" maxlength="100" placeholder="Sweep + FVG" required></label>
      <label>Entry ($)<input type="number" name="entry" min="0" step="any" required></label>
      <label>Initial stop ($)<input type="number" name="stop" min="0" step="any" required></label>
      <label>Exit ($)<input type="number" name="exit" min="0" step="any" required></label>
      <label>Quantity<input type="number" name="qty" min="0" step="any" required></label>
      <label>Total costs ($)<input type="number" name="costs" min="0" step="any" required value="0"></label>
      <label>Execution<select name="execution"><option>Unrated</option><option>Followed plan</option><option>Rule violation</option></select></label>
      <label class="ledger-notes">Notes<textarea name="notes" maxlength="4000" placeholder="What confirmed your entry? Did you follow your exit rule?"></textarea></label>
      <p class="wide ledger-note">For USD prices per unit. Include fees for entry and exit. One R equals the distance from entry to initial stop multiplied by quantity. Trades are saved in this browser.</p>
      <div class="wide ledger-actions">
        <button type="submit" class="primary">Save trade</button>
        <button type="button" hidden>Cancel edit</button>
      </div>
    </form></details>
    <output aria-live="polite"></output>
    <div class="ledger-history"></div>`
  const form = root.querySelector('form')
  const defaults = new FormData(form)
  const save = form.querySelector('[type=submit]')
  const cancel = form.querySelector('button[type=button]')
  const status = root.querySelector('output')
  const editor=root.querySelector('#journalEditor')
  const history = root.querySelector('.ledger-history')
  const stats = root.querySelector('.ledger-stats')
  let editing = null
  let trades = []
  const search=root.querySelector('.ledger-filters input')
  const execution=root.querySelector('.ledger-filters select')
  const download=root.querySelector('#download-ledger')
  const filtered=()=>trades.filter(t=>
    (!execution.value || execution.value===(t.execution||'Unrated')) &&
    [t.symbol,t.setup,t.notes].some(text=>text?.toLowerCase().includes(search.value.trim().toLowerCase())))
  search.oninput=execution.onchange=render
  download.onclick=()=>{
    const columns=['date','symbol','setup','direction','entry','stop','exit','qty','costs','execution','notes','net','r']
    const quote=value=>{
      let text=String(value??'')
      if(typeof value==='string'&&/^\s*[=+@-]/.test(text))text="'"+text
      return '"'+text.replaceAll('"','""')+'"'
    }
    const rows=filtered().map(t=>{
      const row={execution:'Unrated',...t,...result(t)}
      return columns.map(name=>quote(row[name])).join(',')
    })
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([[columns.join(','),...rows].join('\r\n')],{type:'text/csv;charset=utf-8'}))
    link.download='edgework-journal.csv'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  }
  document.addEventListener('practice-plan',({detail})=>{
    const dirty=[...new FormData(form)].some(([name,value])=>value!==defaults.get(name))
    if((editing||dirty)&&!confirm('Replace the journal draft with this plan?'))return
    window.goPage("journal")
    reset()
    editor.open=true
    for(const [name,value] of Object.entries(detail))form.elements[name].value=value
    status.textContent='Plan copied. Enter the symbol, setup and actual exit after replay.'
    form.scrollIntoView({block:'center'})
    form.elements.symbol.focus({preventScroll:true})
  })
  function read() {
    const records = JSON.parse(localStorage.getItem(key) || '[]')
    if (!Array.isArray(records)) throw new Error('Invalid journal')
    return records
  }
  window.logReplayTrade=trade=>{
    const list=read()
    if(!list.some(t=>t.id===trade.id))list.unshift(trade)
    localStorage.setItem(key,JSON.stringify(list))
    trades=list
    render()
    window.queueNote(0)
  }
  function result(trade) {
    const sign = trade.direction === 'Long' ? 1 : -1
    const risk = (trade.entry - trade.stop) * sign * trade.qty
    const net = (trade.exit - trade.entry) * sign * trade.qty - trade.costs
    return {risk, net, r:net / risk}
  }
  function reset() {
    form.reset()
    editor.open=false
    editor.querySelector('summary').textContent='Add a trade manually'
    editing = null
    cancel.hidden = true
    save.textContent = 'Save trade'
    status.textContent = ''
  }
  cancel.onclick = reset
  function persist(next, message) {
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      status.textContent = 'Could not save. Check browser storage and try again.'
      return
    }
    window.queueNote?.(0)
    trades = next
    reset()
    render()
    status.textContent = message
  }
  function draft() {
    const trade = Object.fromEntries(new FormData(form))
    trade.symbol = trade.symbol.trim().toUpperCase()
    trade.setup = trade.setup.trim()
    for (const name of ['entry','stop','exit','qty','costs']) trade[name] = Number(trade[name])
    return trade
  }
  form.oninput = () => {
    const {net, risk, r} = result(draft())
    status.textContent = form.matches(':valid') && risk > 0 && Number.isFinite(r)
      ? 'Net ' + money.format(net) + ' / ' + r.toFixed(2) + 'R' : ''
  }
  form.onsubmit = event => {
    event.preventDefault()
    const trade = draft()
    const {risk, r} = result(trade)
    if (!trade.symbol || !trade.setup) {
      status.textContent = 'Enter a symbol and setup.'
    } else if (trade.qty <= 0 || trade.entry <= 0) {
      status.textContent = 'Entry and quantity must be positive.'
    } else if (risk <= 0) {
      status.textContent = trade.direction === 'Long' ? 'Place the initial stop below entry for a long.' : 'Place the initial stop above entry for a short.'
    } else if (!Number.isFinite(r) || !Number.isFinite(risk)) {
      status.textContent = 'Check the prices and quantity.'
    } else {
      trade.id = editing ?? crypto.getRandomValues(new Uint32Array(4)).join('-')
      const next = editing ? trades.map(item => item.id === editing ? trade : item) : [trade, ...trades]
      persist(next, editing ? 'Trade updated.' : 'Trade saved.')
    }
  }
  function append(parent, tag, text) {
    const node = document.createElement(tag)
    node.textContent = text
    parent.append(node)
    return node
  }
  function render() {
    const visible=filtered()
    for(const part of [stats,download,root.querySelector('.ledger-filters'),root.querySelector('#reflection')])part.hidden=!trades.length
    download.disabled=!visible.length
    const results = visible.map(result)
    const total = results.reduce((sum, item) => sum + item.net, 0)
    const wins = results.filter(item => item.net > 0).length
    const sumR = results.reduce((sum, item) => sum + item.r, 0)
    const count = visible.length
    const rated=visible.filter(t=>t.execution && t.execution!=='Unrated')
    const groups=new Map()
    visible.forEach((trade,i)=>{
      const name=trade.setup.toLowerCase()
      const group=groups.get(name)||{title:trade.setup,count:0,wins:0,total:0}
      group.count++
      if(results[i].net>0)group.wins++
      group.total+=results[i].r
      groups.set(name,group)
    })
    const comparison=root.querySelector('.setup-table')
    comparison.hidden=!count
    const body=comparison.querySelector('tbody')
    body.replaceChildren()
    for(const group of groups.values()){
      const row=body.insertRow()
      for(const value of [group.title,group.count,(group.wins*100/group.count).toFixed(1)+'%',(group.total/group.count).toFixed(2)+'R']){
        row.insertCell().textContent=value
      }
    }
    const followed=rated.filter(t=>t.execution==='Followed plan').length
    root.querySelector('#reflection').textContent=rated.length
      ? followed+' of '+rated.length+' rated trades followed your plan ('+(100*followed/rated.length).toFixed(0)+'%). Compare the two execution groups using the filter above.'
      : 'Rate execution when logging a trade to track how often you follow your plan.'
    stats.replaceChildren()
    for (const [label,value] of [
      ['Trades',count],['Net P&L',money.format(total)],
      ['Win rate',count ? (wins / count * 100).toFixed(1) + '%' : '—'],
      ['Average R',count ? (sumR / count).toFixed(2) + 'R' : '—']
    ]) {
      const cell = append(stats,'div','')
      append(cell,'span',label)
      append(cell,'strong',value)
    }
    history.replaceChildren()
    if (!count){
      append(history,'p',trades.length?'No trades match your filters.':'Your first closed paper trade will appear here automatically.')
      if(!trades.length)append(history,'a','Open market replay →').href='#replay'
    }
    for (const trade of visible.sort((a,b) => b.date.localeCompare(a.date))) {
      const {net,r} = result(trade)
      const row = append(history,'div','')
      row.className = 'ledger-row'
      const details = append(row,'details','')
      append(details,'summary',trade.symbol + ' / ' + trade.direction + ' / ' + trade.date)
      append(details,'p',trade.setup + '\nEntry $' + trade.entry + ' / Stop $' + trade.stop + ' / Exit $' + trade.exit +
        '\nQuantity ' + trade.qty + ' / Costs ' + money.format(trade.costs) + '\n' + (trade.execution||'Unrated')+'\n'+trade.notes)
      const pnl = append(row,'div','')
      append(pnl,'strong',money.format(net))
      append(pnl,'small',r.toFixed(2) + 'R')
      const actions = append(row,'div','')
      append(actions,'button','Edit').onclick = () => {
        editing = trade.id
        editor.open=true
        editor.querySelector('summary').textContent='Edit '+trade.symbol
        for (const field of form.elements) if (field.name) field.value = trade[field.name]??'Unrated'
        cancel.hidden = false
        save.textContent = 'Update trade'
        status.textContent = 'Editing ' + trade.symbol
        form.elements.symbol.focus()
      }
      append(actions,'button','Delete').onclick = () => {
        if (confirm('Delete the ' + trade.symbol + ' trade from ' + trade.date + '?')) {
          persist(trades.filter(item => item.id !== trade.id),'Trade deleted.')
        }
      }
    }
  }
  try {
    trades = read()
    render()
  } catch {
    save.disabled = true
    status.textContent = 'Journal unavailable. Check local browser storage.'
  }
})()
