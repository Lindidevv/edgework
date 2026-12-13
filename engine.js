(()=>{
  function csv(text){
    const rows=text.trim().split(/\r?\n/)
    const head=rows.shift().toLowerCase().split(',').map(x=>x.trim())
    const keys=['time','open','high','low','close'].map((k,i)=>head.findIndex(x=>x===k||(!i&&['timestamp','date'].includes(x))))
    if(keys.includes(-1))throw Error('Required columns: time, open, high, low, close.')
    return validate(rows.map(line=>{
      const parts=line.split(',').map(x=>x.trim())
      const [t,...v]=keys.map(k=>parts[k])
      const time=/^\d{10}$/.test(t)?+t:/^\d{13}$/.test(t)?+t/1000:Date.parse(t+(/^\d{4}-\d\d-\d\d[ T][\d:.]+$/.test(t)?'Z':''))
      return [/^\d{10}(\d{3})?$/.test(t)?time:time/1000,...v.map(Number)]
    }))
  }
  function validate(bars){
    if(bars.length<30||bars.length>100000)throw Error('Use 30–100,000 candles.')
    bars.forEach(([t,o,h,l,c],i)=>{
      if(![t,o,h,l,c].every(Number.isFinite)||t<=0||t>253402300799||l<=0||l>Math.min(o,c)||h<Math.max(o,c)||i&&bars[i-1][0]>=t)throw Error('Check candle '+(i+1)+' for invalid prices, duplicate or unsorted time.')
    })
    return bars
  }
  function stats(rows){
    let total=0,peak=0,dd=0,wins=0,gain=0,loss=0,streak=0,worst=0
    const curve=[0],n=rows.length
    for(const {gross,cost} of rows){
      const r=gross-cost
      total+=r;peak=Math.max(total,peak);dd=Math.max(dd,peak-total);curve.push(total)
      if(r>0){wins++;gain+=r}else loss-=r
      streak=r<0?streak+1:0;worst=Math.max(streak,worst)
    }
    const mean=n?total/n:0
    const se=n>1?Math.sqrt(rows.reduce((sum,t)=>sum+(t.gross-t.cost-mean)**2,0)/(n*(n-1))):null
    return {n,wins,total,mean,dd,worst,factor:loss?gain/loss:null,se,curve}
  }
  function journal(rows){
    return rows.flatMap(t=>{
      const risk=Math.abs(t.entry-t.stop)*t.qty
      const gross=(t.exit-t.entry)*t.qty*(t.direction==='Long'?1:-1)/risk,cost=Number(t.costs||0)/risk
      return risk>0&&Number.isFinite(gross-cost)?[{...t,gross,cost}]:[]
    }).sort((a,b)=>a.date.localeCompare(b.date))
  }
  // Setup information becomes available at the candle close. Orders start on the following bar.
  function simulate(bars,r){
    validate(bars)
    const trades=[],split=Math.floor(.7*bars.length)
    let setup,order,trade,sweeps=0,signals=0
    for(let i=r.lookback;i<bars.length;i++){
      const [time,open,high,low,close]=bars[i]
      const hour=Math.floor(time/3600)%24
      if(order&&i>order.until)order=null
      if(order&&(order.d===1?low<=order.entry:high>=order.entry)){
        trade={...order,index:i,time,date:new Date(time*1000).toISOString().slice(0,10)}
        order=null
      }
      if(trade){
        const {entry,stop,target,d,index}=trade
        const sl=d===1?low<=stop:high>=stop
        // A target on the fill candle may precede the fill. Only a closing price beyond proves it.
        const tp=i===index?(close-target)*d>=0:d===1?high>=target:low<=target
        if(sl||tp||i===bars.length-1){
          const exit=sl?(d*(open-stop)<0?open:stop):tp?target:close
          const risk=Math.abs(entry-stop)
          trades.push({...trade,exit,reason:sl?'Stop':tp?'Target':'End',end:time,gross:(exit-entry)*d/risk,cost:r.cost/10000*(exit+entry)/risk})
          trade=null
        }
        continue
      }
      if(order)continue
      if(setup&&(i-setup.i>r.expiry||(setup.d===1?low<setup.wick:high>setup.wick)))setup=null
      if(setup){
        const {d,level,wick}=setup
        if((close-level)*d>0)setup.shifted=true
        const gapEdge=bars[i-2][d===1?2:3],edge=d===1?low:high
        if((!r.shift||setup.shifted)&&(edge-gapEdge)*d>0&&(close-open)*d>=r.body*(high-low)){
          const block=bars.slice(setup.i,i).reverse().find(b=>(b[4]-b[1])*d<0)
          if(r.zone==='Block'&&!block)continue
          const entry=r.zone==='Block'?(block[2]+block[3])/2:r.zone==='Edge'?edge:(edge+gapEdge)/2
          const stop=wick*(1-d*r.buffer/10000),risk=(entry-stop)*d,target=entry+d*r.rr*risk
          if(risk>0&&(close-entry)*d>0&&target>0){
            order={entry,stop,target,d,until:i+r.expiry,sweep:bars[setup.i][0],signal:time}
            signals++;setup=null
          }
        }
        continue
      }
      if(hour<r.start||hour>=r.end)continue
      const prior=bars.slice(i-r.lookback,i)
      const bottom=Math.min(...prior.map(b=>b[3])),top=Math.max(...prior.map(b=>b[2]))
      const bull=low<bottom&&close>bottom,bear=high>top&&close<top
      if(bull===bear||bull&&r.side==='Short'||bear&&r.side==='Long')continue
      setup={i,d:bull?1:-1,level:bull?top:bottom,wick:bull?low:high}
      sweeps++
    }
    return {sweeps,signals,trades,split,train:trades.filter(t=>t.index<split&&t.end<bars[split][0]),test:trades.filter(t=>t.index>=split)}
  }
  const api={csv,validate,stats,journal,simulate}
  if(typeof module!=='undefined')module.exports=api
  else window.Analysis=api
})()
