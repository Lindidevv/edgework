// Each case pairs a fresh example with a hint, a worked solution and a transfer task.
const drills = [
  ['Which trades count?', 'You marked 32 sweeps. Twelve never filled. Of the 20 fills, 11 hit target and nine stopped out. What percentage of filled trades won?', '%',55,'Use only the trades where an entry happened.','11 ÷ 20 × 100 = 55%. Dividing by 32 would answer how often a sweep became a winner, including missed entries.','Report no fills separately. In the offline drill six of ten resolved trades win, so one changed outcome moves the rate by ten percentage points.'],
  ['A positive average', 'Four trades make 2R each. Six lose 1R each. Each costs 0.08R. What is the net average per trade?', 'R',.12,'Sum gross outcomes, divide by ten and deduct one round-trip cost.','(8 − 6) ÷ 10 − 0.08 = 0.12R. Costs consumed 40% of the gross edge.','The five results total 1.5R, including the flat trade. Divide by five for 0.30R gross, then subtract 0.04R to get 0.26R.'],
  ['Measure a short', 'Sell at $72, stop at $74 and target $67. How many R would the target earn before fees?', 'R',2.5,'For a short, a lower exit is profitable. Compare the two distances from entry.','Risk is $74 − $72 = $2. Reward is $72 − $67 = $5. The ratio is 5 ÷ 2 = 2.5R.','At 110 the stop is two points away and the target is six, so reward is 3R. Half at +1R and half flat earns 0.5R.'],
  ['Cover your costs','Winners earn 3R and losses cost 1R before fees. Every trade costs 0.08R. What win rate breaks even?', '%',27,'Add costs to the loss, then divide by the sum of gross win and loss sizes.','(1 + 0.08) ÷ (3 + 1) = 27%. With 27 wins out of 100, 81R of gains covers 73R of losses and 8R of costs.','For 1.5R winners and 1R losses, 1 ÷ 2.5 = 40%. With fees, 1.05 ÷ 2.5 = 42%.'],
  ['Round down','A $65 budget, $1.50 stop distance and $0.10 cost per share. With ample buying power, how many whole shares fit?', 'shares',40,'Divide the budget by total risk per share. Drop any fraction.','65 ÷ 1.60 = 40.625. Forty shares risk $64. The next share takes planned risk to $65.60.','30 ÷ 1.25 = 24 shares. With a $2.40 stop, 30 ÷ 2.45 allows 12. Thirteen would risk $31.85.'],
  ['Find the deepest drop','Balances move from $500 to $600, $540, $620 and $465. What was the largest percentage decline from a prior peak?', '%',25,'Compare each low with the highest balance reached before it.','600 to 540 is a 10% drop. From 620 to 465 the loss is 155 ÷ 620 = 25%.','108 to 90 is 18 ÷ 108 = 16.67%. Describe the trigger for pausing and the evidence needed to resume.'],
  ['Check the whole series','Gross outcomes are +2R, −1R, +1R, −1R. Each trade costs 0.1R. Find the net average.', 'R',.15,'Include all four fees.','The four trades earn 1R gross and 0.6R net. Divide by four for 0.15R.','At 1.5R per winner the cumulative net path is 1.44, 0.38, −0.68, 0.76, −0.30R. Mean −0.06R, maximum drawdown 2.12R.'],
  ['Make the rule precise','A proposed rule says “enter when the reaction looks strong.” Which rewrite can two reviewers check independently?', ['Buy a convincing bounce','Require a five-minute close above the premarked $101.50 swing','Buy when momentum feels right'],1,'Both reviewers need the same level, time and event.','A closing price is observable. A wick at $101.60 with a $101.40 close would fail this rule.','For a short, specify a sweep above the prior high, a close back below it, a bearish shift, the gap entry, expiry, stop and exit.'],
  ['Classify the fill','Your rule requires a trade through $101 within three candles. Lows are $101.20, $101.00 and $101.06. Bar four reaches $100.98. What do you log?', ['Win','Late fill','Expired order'],2,'Touching the level and trading through it are different events.','None of the first three lows is below $101. The fourth arrives after expiry. Record no fill and leave it out of trade returns.','Reconcile every signal to a fill, cancellation or expiry. Flag unknown outcomes among fills separately.'],
  ['Stop hindsight','A swing high needs one lower high on either side. The highs of bars closing at 09:35, 09:40 and 09:45 are 30, 32 and 31. When is the swing at 32 confirmed?', ['09:35','09:40','09:45'],2,'The bar to the right must close.','At 09:40 the next bar could still exceed 32. Confirmation comes five minutes later.','Record two times for every swing, the bar that contains the extreme and the later bar that confirms it.'],
  ['Protect unseen dates','You test 25 stop sizes. The strongest result appears only at 0.73%. What is the next check?', ['Test nearby sizes on the development period','Keep testing the reserved dates','Drop all losses at 0.73%'],0,'A robust result should survive small changes.','An isolated peak may be luck. Check 0.70% and 0.75% using the same development dates before freezing one rule.','Keep a log of all variants, including failures. Every inspection of the holdout reduces its independence.'],
  ['Price the spread','You buy 80 shares at the ask and sell at the unchanged bid. Spread is $0.04 per share and fees total $1.80. What did the round trip cost?', '$',5,'One full spread per share plus the total fees.','80 × 0.04 + 1.80 = $5. If actual fills already include the spread, deduct only the additional fees.','50 × $0.06 + $1 = $4. To double the cost estimate, subtract one more copy of the original cost from the net result.'],
  ['Compare sessions','Morning earns 4R across 20 trades. Afternoon earns 3R across 10. How much higher is the afternoon mean per trade?', 'R',.1,'Divide each total by its own count.','3 ÷ 10 − 4 ÷ 20 = 0.10R. A larger total can come from more opportunities.','Give each window a timezone and non-overlapping boundaries. Check whether a single outlier explains the difference.'],
  ['Remove the outlier','A 21-trade test earned 5R net. One winner earned 7R. What is the mean of the remaining trades?', 'R',-.1,'Remove the winner from both the total and the count.','(5 − 7) ÷ 20 = −0.10R. This reveals dependence on a large winner. Keep it in the original report.','Present the full sample beside the sensitivity check, including both counts.'],
  ['Measure displacement','Median body size is $0.42. A candle opens at $50, closes at $50.81 and reaches $51. Does it meet a two-times bullish body rule?', ['Yes, the high reached $51','No, the body is too small'],1,'Measure close minus open.','The cutoff is $0.84. The body is $0.81. The upper wick adds no body size.','Sort the ten prior absolute body sizes and average the fifth and sixth. Double that value before revealing the next bar.'],
  ['Locate the reference','Yesterday ranged from 90 to 110. Which level is internal to that fixed range?', ['Yesterday’s low at 90','A confirmed swing at 104','Yesterday’s high at 110'],1,'Internal levels sit strictly between the boundaries.','90 < 104 < 110. The two extremes define the outside edges. A level alone cannot predict which one price reaches first.','Keep both outer boundaries fixed and use a separate category for sessions where neither level is reached.'],
  ['Wick or close?','After a sweep the reference high is 125. Bar A reaches 126 but closes at 124.80. Bar B closes at 125.10. Which confirms the closing break?', ['A','B','Neither'],1,'Compare the closes with 125.','Bar A traded above the level but finished below it. Bar B is the first qualifying close.','Use a reference swing known before the break. Label the wick and closing events separately.'],
  ['Fix the range','The completed range is 184 to 216. A gap runs from 194 to 202. Where is its midpoint entry relative to equilibrium?', ['Discount','Equilibrium','Premium'],0,'Compute two midpoints, one for the range and one for the gap.','Range midpoint is 200. Gap midpoint is 198. The entry sits below 200 even though the gap crosses it.','Mark both anchors and their completion times. Moving the anchors after entry changes your classification.'],
  ['Test a failed gap','A bullish gap spans 100 to 102. Your failure rule requires a close below 100. What qualifies?', ['Wick to 99.8, close 100.3','Close at 100','Close at 99.9'],2,'Read “below” strictly.','99.9 closes outside the lower edge. Only a later return can count as a retest under this definition.','For a bearish gap, require a close above its upper boundary. Separate that close from any later return.'],
  ['Synchronize two charts','A makes a new low at 10:05. B has no data after 09:55. How should you classify the pair?', ['Confirmed divergence','Unknown until bars align','Confirmed agreement'],1,'Check that the two observations cover the same minutes.','A stale B quote can manufacture divergence. Align the timestamps and prior reference windows before comparing.','Record the two reference lows and simultaneous observations. Keep a separate count for missing pairs.'],
  ['Count what the filter costs','Baseline earns 10R in 50 trades. Filtered trades earn 8R in 20. How much did mean R per trade change?', 'R',.2,'Subtract the baseline mean from the filtered mean.','8 ÷ 20 − 10 ÷ 50 = +0.2R. The higher average comes with 2R less total profit.','Compare retained and skipped trades over identical dates. Report the count and total as well as the mean.'],
  ['Respect the checklist','Your rule requires a confirmed shift by 11:00. At 10:45 price has swept a low but the shift is missing. What do you do?', ['Enter early','Wait for confirmation until expiry','Treat the sweep as the shift'],1,'The deadline is still ahead.','The setup is incomplete while time remains. If confirmation never arrives by expiry, skip it.','Mark required checks separately from optional observations. One failed required check blocks the entry.'],
  ['Honor the first exit','A short enters at 50 with stop 51 and target 48. At the required time exit, price is 49.50. Neither level has traded yet. What is gross R?', 'R',.5,'For a short subtract the exit from the entry.','(50 − 49.50) ÷ (51 − 50) = +0.5R. A later fall to 48 occurs after the trade is closed.','Include a time zone, cutoff, target and stop. State how to handle an ambiguous same-bar touch.'],
  ['Compare two targets','On the same three entries, plan A returns +1, +1, −1R. Plan B returns +2, −1, −1R. Which plan earns more in total?', ['A','B','Equal'],0,'Compare the sum across matched entries.','A earns 1R and B earns 0R. The bigger target paid more on the first entry and gave back the advantage on the second.','Calculate B minus A on each matched trade, then average those differences after costs.'],
  ['Review a loss','You followed every entry rule and honored the stop. The loss was 1R. How do you grade it?', ['Rule violation','Compliant loss','Remove it from the sample'],1,'Judge execution using the original checklist.','A valid trade can lose. Keep it in the sample and review repeated losses across many examples.','Describe a mistake as an observable action, such as entering before the closing bar.'],
  ['Review a winner','You moved the stop farther away against your written plan and eventually earned 2R. How do you record it?', ['Compliant win','Delete the result','Win with a rule violation'],2,'Keep separate columns for outcome and execution.','The payout was positive and the execution broke a rule. Recording both protects your review from outcome bias.','Compare the share of winners and losers with each tag. A common feature may occur equally often in both groups.'],
  ['Tag the session','Yesterday’s low was 81 and high was 86. The earlier 20-session median range was 5. Under a strictly above-median rule, what is today’s tag?', ['Wide','Ordinary'],1,'Subtract the low from the high first.','86 − 81 = 5, exactly at the threshold. Only a larger range would qualify as wide.','Use completed sessions only. Record counts and differences in session time or costs before attributing results to volatility.'],
  ['Keep the test honest','Your reserved period disappoints. You change the target after seeing it. Which dates can independently test the revision?', ['The same period','Fresh untouched dates'],1,'A result that changes your design has become part of development.','Save the disappointing result. Freeze the revision before looking at a different period.','Compare both periods using identical costs and definitions. State any rule change and when it was made.'],
  ['Count adherence','Of 12 decisions, nine were valid entries, two were correct skips and one was an early entry. How many decisions followed the plan?', 'decisions',11,'Correct skips count as good execution.','9 + 2 = 11. Adherence was 11 ÷ 12, about 91.7%. Profit does not enter this calculation.','Include missed valid trades and early entries. Define what counts as a decision before the next session.'],
  ['Apply the daily limit','Your normal budget is $50. Daily limit is $120. Losses plus open risk are $96. Risk including costs is $1.50 per share. How many whole shares fit with ample buying power?', 'shares',16,'Use the smaller of your normal budget and remaining daily room.','Only $24 remains. $24 ÷ $1.50 = 16 shares. Stop fills can slip, so planned risk is an estimate.','Your plan should let another reader identify the same entry, calculate the same quantity and know exactly when to stop practicing.']
]

// Prices are fictional five-minute OHLC observations. A second sequence
// uses the same clock to show when two instruments disagree.
const tape=[
  [101,101.5,100.6,100.8],[100.8,101.1,100.1,100.3],
  [100.3,100.6,99.5,100.2],[100.2,101.6,100.1,100.9],
  [100.9,102.3,100.8,102.1],[102.1,102.6,101.9,102.2],
  [102.2,102.4,101.4,101.7],[101.7,101.9,100.9,101.2]
]
const chartChecks={
  8:['Find the first sweep below the $100 prior low that closes back above it.',100,2,'The low reaches $99.50 and the close reclaims $100. A sweep alone does not confirm the shift.'],
  9:['Select the first candle that trades through the $101.75 midpoint after the gap forms on bars 4–6.',101.75,6,'Bar 7 reaches $101.40. It crosses the midpoint after candle 6 has closed.'],
  10:['Bar 3 is a candidate swing low. Select the candle whose close first confirms one higher low on either side.',99.5,3,'Only when bar 4 closes can you confirm its low stayed above bar 3.'],
  15:['The previous median body is $0.50. Find the first bullish body at least twice that size.',101.5,4,'Bar 5 opens at $100.90 and closes at $102.10. Its $1.20 body clears the $1 threshold.'],
  16:['The prior range spans $100 to $104. Which bar first crosses the lower external boundary?',100,2,'Only bar 3 undercuts $100. The swing at $101.50 lies inside the range.'],
  17:['Select the first close above the premarked $101.50 swing after the sweep.',101.5,4,'Bar 4 wicks above the level but closes at $100.90. Bar 5 closes above it.'],
  18:['Equilibrium is $102 for a $100–104 range. After bar 6, which candle first closes back in discount?',102,6,'Bar 7 closes at $101.70, below the midpoint. The range was fixed before the move.'],
  19:['Bars 4–6 form a bullish gap. Select the first later close below its $101.60 lower edge.',101.6,7,'Bar 7 wicks below but closes inside. Bar 8 closes below the gap at $101.20.'],
  20:['The second fund’s lows are shown below. Which interval first shows only one fund breaking its own prior low?',100,2,'At bar 3 the first fund trades below $100. The second stays above $200. Both bars cover the same time.'],
  22:['You need a sweep, a close above $101.50 and a confirmed bullish gap. Select the first bar where all three are known.',101.5,5,'Bar 5 confirms the break. The gap is known after bar 6 closes with its low above bar 4’s high.'],
  23:['A simulated long is open from bar 5’s close. Find the first later candle to hit its $101.50 stop.',101.5,6,'Bar 6 stays above the stop. Bar 7 reaches $101.40, crossing the stop even though it closes higher.'],
  24:['A long enters at bar 4’s close of $100.90. Find the first later candle to reach the $102.50 target.',102.5,5,'Bar 5 peaks at $102.30. Bar 6 reaches $102.60. A nearer target at $102 would have filled a bar earlier.']
}

function chartExercise(number,container){
  const [question,level,correct,why]=chartChecks[number]
  const y=price=>20+(103-price)*45
  const candles=tape.map(([open,high,low,close],i)=>{
    const x=26+i*46
    return `<g class="${open<close?'up':'down'}">
      <path d="M${x} ${y(high)}V${y(low)}"/>
      <rect x="${x-9}" y="${y(Math.max(open,close))}" width="18" height="${Math.abs(open-close)*45}"/>
    </g>`
  }).join('')
  const band=[9,19,22].includes(number)?'<rect x="164" y="69.5" width="204" height="13.5" class="zone"/>':''
  const paired=number===20?'<small>Fund B · Prior low $200</small><div class="paired">'+[201,200.8,200.4,201,202,203,202,201].map(v=>'<span>'+v+'</span>').join('')+'</div>':''
  container.innerHTML=`<small>New example · Simulated 5-minute bars</small><p>${question}</p>
    <svg viewBox="0 0 370 207" aria-hidden="true">${band}${candles}
      <path d="M0 ${y(level)}H370" stroke="#996b51" stroke-dasharray="4 3"/>
      <text x="4" y="${y(level)-5}" font-size="11">$${level.toFixed(2)}</text>
    </svg>${paired}<div class="bar-picks"></div><p class="reading" role="status">Select a candle to inspect its prices.</p>`
  const picks=container.querySelector('.bar-picks')
  const chart=container.querySelector('svg')
  chart.onclick=event=>{
    const x=event.clientX-chart.getBoundingClientRect().left
    const index=Math.min(7,Math.floor(x*8/chart.clientWidth))
    picks.children[index]?.click()
  }
  tape.forEach((prices,i)=>{
    const pick=document.createElement('button')
    pick.textContent=i+1
    const info=['Open','High','Low','Close'].map((label,j)=>label+' $'+prices[j].toFixed(2)).join(' · ')
    pick.setAttribute('aria-label','Candle '+(i+1)+' '+info)
    pick.onclick=()=>{
      for(const b of picks.children)b.setAttribute('aria-pressed',String(b===pick))
      chart.querySelectorAll('g').forEach((bar,j)=>bar.style.opacity=i===j?1:.46)
      container.querySelector('.reading').textContent=info+'\n\n'+(i===correct?'Correct. '+why:'Check this bar against the rule and try another candle.')
    }
    picks.append(pick)
  })
}

function payoffExercise(container){
  container.innerHTML='<small>Simulated trades · Fixed 1R loss</small><label>Wins per 100 trades<input type="range" min="0" max="100" value="40"></label><label>Average winner in R<input type="range" min="0.25" max="4" step="0.25" value="2"></label><output aria-live="polite"></output><p class="reading"></p>'
  const [wins,size]=container.querySelectorAll('input')
  container.oninput=()=>{
    const count=Number(wins.value)
    const reward=Number(size.value)
    const total=count*reward-(100-count)-5
    container.querySelector('output').textContent=(total/100).toFixed(3)+'R per trade'
    container.querySelector('p').textContent=count+' wins × '+reward+'R − '+(100-count)+' losses × 1R − 5R costs = '+Number(total.toFixed(2))+'R. Each attempt costs 0.05R. At this payoff you need '+(105/(reward+1)).toFixed(2)+'% wins to break even.'
  }
  container.oninput()
}
