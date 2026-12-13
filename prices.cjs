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
module.exports=prices
