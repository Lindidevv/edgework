const http=require('node:http')
const fs=require('node:fs/promises')
const path=require('node:path')
const crypto=require('node:crypto')
const port=process.argv.includes("--test")?47833:47832
const token=crypto.randomBytes(32).toString('hex')
const testing=process.argv.includes('--test')
function activeVault(){
  if(process.env.EDGEWORK_VAULT)return process.env.EDGEWORK_VAULT
  try{
    const config=JSON.parse(require('node:fs').readFileSync(path.join(process.env.APPDATA,'obsidian','obsidian.json'),'utf8'))
    const open=Object.values(config.vaults).filter(v=>v.open)
    if(open.length===1)return open[0].path
  }catch{}
  return null
}
const vault=activeVault()
const folder=testing?path.join(require('node:os').tmpdir(),'edgework-qa-'+process.pid):vault&&path.join(vault,'Edgework')
const names=['Trading journal','Backtests','Market replay']
async function prices(params){
  const symbol=params.get('symbol'),seconds=Number(params.get('seconds')),date=params.get('date')
  if(!/^(BTC-USD|ETH-USD|AAPL|MSFT|NVDA|SPY|QQQ|TSLA)$/.test(symbol)||![60,300,900,3600,86400].includes(seconds))throw Error('Unsupported market')
  const end=date?Date.parse(date+'T23:59:59Z')/1000:Date.now()/1000
  if(!Number.isFinite(end))throw Error('Invalid date')
  const pair=symbol.endsWith('-USD')
  const interval={60:'1m',300:'5m',900:'15m',3600:'1h',86400:'1d'}[seconds]
  const range={60:'5d',300:'1mo',900:'1mo',3600:'3mo',86400:'2y'}[seconds]
  const url=pair?'https://api.exchange.coinbase.com/products/'+symbol+'/candles?granularity='+seconds+'&start='+Math.floor(end-299*seconds)+'&end='+Math.floor(end):
    'https://query1.finance.yahoo.com/v8/finance/chart/'+symbol+'?interval='+interval+'&range='+range
  const response=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0'},signal:AbortSignal.timeout(15000)})
  if(!response.ok)throw Error('Provider returned '+response.status+'. Try a different market.')
  const payload=await response.json()
  let bars
  if(pair)bars=payload.map(([t,l,h,o,c])=>[t,o,h,l,c])
  else{
    const series=payload.chart.result?.[0]
    if(!series?.timestamp)throw Error('No available history')
    const q=series.indicators.quote[0]
    bars=series.timestamp.map((t,i)=>[t,q.open[i],q.high[i],q.low[i],q.close[i]])
      .filter((row,i)=>q.volume[i]!==0||row[2]!==row[3])
  }
  bars=bars.filter(row=>row.every(Number.isFinite)&&row[0]<=end&&row[0]+seconds<=Date.now()/1000).sort((a,b)=>a[0]-b[0]).slice(-300)
  if(bars.length<30)throw Error('Insufficient history. Try a more recent date or larger timeframe.')
  return bars
}
const marker='<!-- Edgework generated snapshot. Keep personal notes separately. -->'
function markdown(kind,state){
  const lines=[marker,'# '+names[kind],'','Practice only · '+new Date().toISOString(),'']
  const clean=v=>String(v??'').replace(/[\r\n|<>\[\]{}!#`]/g,' ').slice(0,5000)
  function table(columns,rows){
    const line=items=>lines.push('| '+items.map(clean).join(' | ')+' |')
    line(columns)
    line(columns.map(()=> '---'))
    rows.forEach(line)
    lines.push('')
  }
  if(kind===0){
    table(['Date','Symbol','Side','Setup','Entry','Stop','Exit','Qty','Fees','Net USD','Net R','Execution','Notes'],state.map(t=>{
      const net=(t.exit-t.entry)*t.qty*(t.direction==='Long'?1:-1)-t.costs
      return [t.date,t.symbol,t.direction,t.setup,t.entry,t.stop,t.exit,t.qty,t.costs,net.toFixed(2),(net/(Math.abs(t.entry-t.stop)*t.qty)).toFixed(3),t.execution,t.notes]
    }))
  }else if(kind===1){
    for(const s of state.sets.filter(s=>!s.demo)){
      lines.push('## '+clean(s.name),'',clean(s.rules),'','Net '+s.trades.reduce((n,t)=>n+t.gross-t.cost,0).toFixed(3)+'R','')
      table(['Date','Gross R','Cost R','Net R'],s.trades.map(t=>[t.date,t.gross.toFixed(3),t.cost.toFixed(3),(t.gross-t.cost).toFixed(3)]))
    }
  }else{
    for(const s of state){
      lines.push('## '+clean(s.symbol)+' · '+clean(s.interval)+'s · '+clean(s.mode),'',clean(s.time)+' · '+clean(s.score),'')
      lines.push(clean(s.rule),'',clean(s.verdict),'')
      table(['Drawing','From UTC','Price','To UTC','Price'],s.drawings.map(d=>[d.kind,d.from,d.a,d.to,d.b]))
      table(['Entry bar UTC','Exit bar UTC','Direction','Qty','Entry','Stop','Target','Exit','Result'],s.trades.concat(s.open?[{...s.open,reason:s.open.waitUntil?'Pending':'Open'}]:[]).map(t=>[t.time,t.closed,t.direction,t.qty,t.waitUntil?'':t.entry,t.stop,t.target,t.exit,t.reason]))
      if(s.calls?.length)table(['Candle UTC','Prediction','Open','Close','Result'],s.calls.map(c=>[c.time,c.guess,c.open,c.close,c.result]))
    }
  }
  return lines.join('\n')
}
async function sync({kind,state}){
  if(!Number.isInteger(kind)||!names[kind])throw Error('Invalid note')
  if(!testing&&!vault)throw Error('Open one Obsidian vault or set EDGEWORK_VAULT')
  if(!testing)await fs.access(path.join(vault,'.obsidian'))
  const content=markdown(kind,state)
  await fs.mkdir(folder,{recursive:true})
  const file=path.join(folder,names[kind]+'.md')
  const old=await fs.readFile(file,'utf8').catch(e=>{if(e.code!=='ENOENT')throw e})
  if(old!=null&&!old.startsWith(marker))throw Error('Personal note protected')
  const tmp=file+'.'+crypto.randomUUID()+'.tmp'
  await fs.writeFile(tmp,content)
  await fs.rename(tmp,file)
}
async function initializeVault(){
  if(!testing&&!vault)throw Error('Open one Obsidian vault or set EDGEWORK_VAULT')
  if(!testing)await fs.access(path.join(vault,'.obsidian'))
  await fs.mkdir(folder,{recursive:true})
  async function create(name,content){
    try{await fs.writeFile(path.join(folder,name+'.md'),content,{flag:'wx'})}
    catch(error){if(error.code!=='EEXIST')throw error}
  }
  await create('Practice review',[
    '# Practice review','',
    'Use this note for your own reflections. The three linked reports refresh from Edgework. Edits inside those reports can be overwritten.','',
    '1. [[Edgework/Market replay|Review the candles]] and pick one decision. What evidence did you have at the time?',
    '2. [[Edgework/Trading journal|Check the journal]]. Did you follow your entry, stop and target rules?',
    '3. [[Edgework/Backtests|Compare your backtests]]. What single rule will you test next?','',
    '## My notes',''
  ].join('\n'))
  for(const [kind,name] of names.entries())await create(name,markdown(kind,kind===1?{sets:[]}:[]))
}
let queue=Promise.resolve()
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost')
  function send(status,body){
    res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'})
    res.end(JSON.stringify(body))
  }
  if(req.headers.host!=='127.0.0.1:'+port)return send(403,{})
  if(req.headers.origin==='null'){
    res.setHeader('Access-Control-Allow-Origin','null')
    res.setHeader('Access-Control-Allow-Headers','X-Edgework, Content-Type')
    res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Private-Network','true')
  }
  if(req.method==='OPTIONS')return send(200,{})
  if(url.pathname==='/session'&&!req.headers.origin&&!req.headers['sec-fetch-site']&&req.headers['x-local-launch']==='edgework')return send(200,{token,testing})
  if(req.headers['x-edgework']!==token)return send(403,{error:'Reopen Start Edgework.cmd'})
  try{
    if(['/python','/tutor'].includes(url.pathname)&&req.method==='POST'){
      let body=''
      req.setEncoding('utf8')
      for await(const chunk of req){body+=chunk;if(body.length>30000)throw Error('Shorten your selection.')}
      return send(200,await require('./services.cjs').execute(url.pathname.slice(1),JSON.parse(body)))
    }
    if(url.pathname==='/candles')return send(200,await prices(url.searchParams))
    if(url.pathname==='/ping'){
      await initializeVault()
      return send(200,{ready:true})
    }
    if(url.pathname==='/sync'&&req.method==='POST'){
      let body=''
      req.setEncoding('utf8')
      for await(const chunk of req){body+=chunk;if(body.length>16000000)throw Error('Export too large')}
      const job=queue.then(()=>sync(JSON.parse(body)))
      queue=job.catch(()=>{})
      await job
      return send(200,{ok:true})
    }
    send(404,{})
  }catch(e){send(400,{error:e.message})}
})
server.listen(port,'127.0.0.1')
