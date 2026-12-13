const {test}=require('node:test'),assert=require('node:assert/strict')
const {csv,simulate,stats,journal}=require('../engine.js')
const bars=()=>Array.from({length:40},(_,i)=>[1700000000+60*i,...({
  10:[101,102,98,101],11:[101,106,101,105],12:[105,108,104,107],
  13:[106,108,102,104],14:[104,115,103,112]
}[i]||[100,102,99,101])])
const rules={lookback:10,start:0,end:24,shift:true,body:0,zone:'FVG midpoint',buffer:0,expiry:4,rr:2,cost:0}
test('gap confirmed at close, next candle limit, net cost and holdout',()=>{
 const {trades,train,test}=simulate(bars(),{...rules,cost:10})
 const t=trades[0]
 assert.equal(t.index,13);assert.equal(t.entry,103);assert.equal(t.stop,98)
 assert.equal(t.exit,113);assert.equal(t.gross,2);assert.equal(t.cost,0.0432)
 assert.equal(train.length,1);assert.equal(test.length,0)
})
test('ambiguous candle favors stop, gaps use worse open',()=>{
 const b=bars();b[13].splice(1,4,106,118,97,114)
 assert.equal(simulate(b,rules).trades[0].gross,-1)
 const c=bars();c[14].splice(1,4,93,105,90,102)
 assert.equal(simulate(c,rules).trades[0].gross,-2)
})
test('mirrored short and direction filter',()=>{
 const b=bars().map(([t,o,h,l,c])=>[t,200-o,200-l,200-h,200-c])
 assert.equal(simulate(b,rules).trades[0].gross,2)
 assert.equal(simulate(b,{...rules,side:'Long'}).trades.length,0)
})
test('no setup outside hours or with missing block',()=>{
 assert.equal(simulate(bars(),{...rules,end:1}).trades.length,0)
 assert.equal(simulate(bars(),{...rules,zone:'Block'}).trades.length,0)
})
test('csv rejects duplicates and invalid candles',()=>{
 const parse=b=>csv('time,open,high,low,close\n'+b.join('\n'))
 assert.deepEqual(parse(bars()),bars())
 assert.throws(()=>parse([...bars(),...bars()]))
 const b=bars();b[0][3]=200;assert.throws(()=>parse(b))
})
test('net R, drawdown and streak',()=>{
 const t=journal([{direction:'Short',qty:10,entry:100,stop:102,exit:96,costs:5}])
 assert.equal(stats(t).total,1.75)
 const s=stats([1,-2,-1,1].map(gross=>({gross,cost:0})))
 assert.equal(s.dd,3);assert.equal(s.worst,2);assert.equal(s.mean,-.25)
})
test('strategy runner rejects arbitrary files and invalid fees',async()=>{
 const {execute,scripts}=require('../services.cjs')
 assert.equal(scripts.size,13)
 await assert.rejects(execute('python',{script:'../qtlib.py',cost:5,mode:'synthetic'}))
 await assert.rejects(execute('python',{script:[...scripts][0],cost:-1,mode:'synthetic'}))
})
