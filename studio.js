(() => {
  const dollars = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'})
  const cash = n => dollars.format(n)
  function calculator(selector, calculate) {
    const form = document.querySelector(selector)
    const result = form.querySelector('.result')
    const inputs = [...form.querySelectorAll('input')]
    inputs.forEach(input => {
      input.required = true
      input.step = 'any'
    })
    function update() {
      const values = Object.fromEntries(inputs.map(i=>[i.name,i.valueAsNumber]))
      const valid = inputs.every(i=>i.validity.valid && i.valueAsNumber <= 1e12)
      const [amount, explanation, detail, ratio, plan] = valid ? calculate(values) :
        ['—','Check the highlighted fields. Enter nonnegative values within the stated range.','']
      result.querySelector('output').textContent = amount
      result.querySelector('p').textContent = explanation
      result.querySelector('span').textContent = detail
      if(selector==='#size'){
        const transfer=document.querySelector('#log-plan')
        transfer.disabled=!plan
        transfer.onclick=plan?()=>document.dispatchEvent(new CustomEvent('practice-plan',{detail:plan})):null
      }
      const balance = result.querySelector('.balance')
      if (balance) {
        balance.hidden = ratio == null
        balance.firstElementChild.style.transform = 'scaleX('+(ratio||0)+')'
      }
    }
    form.addEventListener('input',update)
    form.onsubmit = e=>e.preventDefault()
    update()
  }
  calculator('#ev',({rate,win,loss,cost})=>{
    const net = (rate*win - (100-rate)*loss)/100-cost
    const minimum = win+loss ? (loss+cost)/(win+loss)*100 : null
    let message = 'Break-even is impossible with these costs.'
    if(minimum===null && !cost) message='Every outcome is flat.'
    if(minimum!==null && minimum<=100) message='Break-even win rate · '+minimum.toFixed(2)+'%'
    return [(net>0?'+':'')+net.toFixed(3)+'R',
      rate+'% × '+win+'R − '+(100-rate).toFixed(2).replace(/\.00$/,'')+'% × '+loss+'R − '+cost+'R',
      message,rate/100]
  })
  calculator('#size',({account,risk,limit,used,entry,stop,target,cost})=>{
    if((entry-stop)*(target-entry)<=0) return ['—','Place the stop and target on opposite sides of the entry.','']
    const available = Math.max(0,limit-used)
    const budget = Math.min(available,account*risk/100)
    const perShare = Math.abs(entry-stop)+cost
    const shares = Math.floor(Math.min(budget/perShare,account/entry)+1e-10)
    const reward = Math.abs(target-entry)-cost
    return [shares.toLocaleString('en-US')+(shares===1?' share':' shares'),
      'Daily room '+cash(available)+' · Trade budget '+cash(budget)+' · Risk per share '+cash(perShare),
      shares ? (entry>stop?'Long':'Short')+' · Planned loss '+cash(shares*perShare)+' · Net at target '+cash(shares*reward)+' ('+(reward/perShare).toFixed(2)+'R)' :
      available?'The budget or account value cannot cover one share.':'Daily limit reached.',
      null,shares?{entry,stop,qty:shares,costs:Number((shares*cost).toFixed(6)),direction:entry>stop?'Long':'Short',notes:'Planned target $'+target+' · Budget '+cash(budget)}:null]
  })

})()
