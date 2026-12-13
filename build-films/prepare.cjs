const fs=require('fs')
process.chdir(__dirname)
global.window={}
require('../chart-data')
global.chartData=window.chartData
require('../deck')
require('../episodes')
fs.writeFileSync('script.json',JSON.stringify(window.episodes))
fs.writeFileSync('plays.json',JSON.stringify(window.decisionDeck))
const scripts=window.decisionDeck.map(({upper,level,breakout,c,bars,symbol})=>{
  const p=n=>n.toFixed(2)
  const extreme=upper?'high':'low'
  const cl=c>level?'above':'below'
  const wick=bars.at(-1)[upper?2:3]
  return [symbol,
    'Reference|Start with the ten completed bars before the last candle. Their '+extreme+' sets the line at '+p(level)+'.',
    'Wick|The final candle reached '+p(wick)+'. The wick shows that price crossed the line. Now check where the body finished.',
    (breakout?'Breakout':'Sweep')+'|The close was '+p(c)+', '+cl+' the line. '+(breakout?'That meets our closing breakout rule. It cannot tell us if the move will continue.':'Price came back inside the range. That is a sweep under our rule. It does not guarantee a reversal.')]
})
fs.writeFileSync('calls.json',JSON.stringify(scripts))
fs.writeFileSync('../commentary.js','window.commentaryTracks='+JSON.stringify(scripts)+';\n')
