window.decisionDeck=(()=>{  const plays=[]
  const unique=new Set()
  chartData.forEach(({symbol,rows},caseId)=>{
    for(let i=rows.length-1;i>=11;i--){
      const [t,o,h,l,c]=rows[i]
      if(unique.has(symbol+t))continue
      const prior=rows.slice(i-10,i)
      const high=Math.max(...prior.map(r=>r[2])),low=Math.min(...prior.map(r=>r[3]))
      if((h>high)===(l<low)||o>high||o<low)continue
      const upper=h>high,level=upper?high:low
      if(Math.abs(c-level)<.015||Math.abs((upper?h:l)-level)<.015)continue
      const breakout=upper?c>high:c<low
      unique.add(symbol+t)
      plays.push({symbol,caseId,bars:rows.slice(0,i+1),upper,level,breakout,t,c})
    }
  })
  // Spread repeat symbols and directions across the daily rotation.
  const deck=[]
  let seed=124
  while(plays.length){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const i=plays.findIndex(v=>v.symbol!==deck.at(-1)?.symbol && v.breakout===(seed>2147483647))
    deck.push(...plays.splice(Math.max(i,0),1))
    if(plays.length)plays.push(plays.shift())
  }
return deck})()
