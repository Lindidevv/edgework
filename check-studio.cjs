const {chromium}=require('playwright-core')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {spawn}=require('node:child_process')
async function test(){
 const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||path.join(process.env.ProgramFiles,'BraveSoftware','Brave-Browser','Application','brave.exe')})
 const server=spawn(process.execPath,['bridge.cjs','--test'],{windowsHide:true})
 try{
  const p=await browser.newPage({viewport:{width:1440,height:920},reducedMotion:'reduce'})
  p.setDefaultTimeout(6000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
  const url='http://127.0.0.1:47833/'
  for(let i=0;i<50;i++){if(await fetch(url).catch(()=>null))break;await p.waitForTimeout(100)}
  const info=await (await fetch(url+'session',{headers:{'X-Local-Launch':'edgework'}})).json()
  assert(info.testing)
  assert.equal((await fetch(url+'python',{method:'POST'})).status,403)
  await p.route('http://127.0.0.1:47832/**',async route=>{
    const req=route.request()
    if(req.url().endsWith('/tutor')&&!process.env.AI_TEST){
      assert(!req.postData().includes('private example'))
      return route.fulfill({json:{answer:'Review your simulated stop.'}})
    }
    const response=await route.fetch({url:req.url().replace('47832','47833'),timeout:145000})
    await route.fulfill({response})
  })
  const click=s=>p.click(s),go=id=>p.evaluate(id=>goPage(id),id)
  const shot=async name=>{
    if(!process.env.CAPTURE)return
    fs.mkdirSync('docs',{recursive:true})
    await p.evaluate(()=>{window.scrollTo(0,0);return document.fonts.ready})
    await p.waitForTimeout(400)
    await p.screenshot({path:'docs/'+name+'.png'})
  }
  await p.goto(pathToFileURL(path.resolve('index.html')).href+'#connect='+info.token)
  await shot('today')
  await go('quant');await click('#quant [data-source]')
  assert(await p.isVisible('#reading'))
  await p.fill('#searchFiles','momentum')
  assert(await p.locator('#results button').count()>2)
  await go('python')
  assert.equal(await p.locator('#script option').count(),13)
  if(process.env.PYTHON_TEST){
    await click('#execute');await p.waitForSelector('#interpret',{timeout:60000})
    await shot('python')
  }
  await go('builder')
  if(process.env.MARKET_TEST){
    await p.fill('[name="date"]','2025-02-10')
    await p.selectOption('[name="shift"]','Optional')
    await click('#rules button')
    await p.waitForFunction(()=>!document.querySelector('#rules button').disabled,null,{timeout:25000})
    console.log(await p.innerText('#simulation'))
    assert(await p.isVisible('#audit'))
    await shot('builder')
  }
  const rows=Array.from({length:40},(_,i)=>[1700000000+60*i,...({10:[101,102,98,101],11:[101,106,101,105],12:[105,108,104,107],13:[106,108,102,104],14:[104,116,103,112]}[i]||[100,102,99,101])])
  await p.setInputFiles('#csv',{name:'example.csv',mimeType:'text/csv',buffer:Buffer.from('time,open,high,low,close\n'+rows.join('\n'))})
  await click('#rules button')
  await p.waitForSelector('#audit')
  assert.match(await p.innerText('#simulation'),/Saved in strategy tests/)
  const snapshot=path.join(require('os').tmpdir(),'edgework-qa-'+server.pid,'Backtests.md')
  for(let i=0;i<60;i++){
    if(fs.existsSync(snapshot)&&fs.readFileSync(snapshot,'utf8').includes('CSV'))break
    await p.waitForTimeout(100)
  }
  assert.match(fs.readFileSync(snapshot,'utf8'),/CSV/)
  await p.evaluate(()=>{
    localStorage.setItem('edgework.trades.v1',JSON.stringify(Array.from({length:12},(_,i)=>({id:i,date:'2025-03-'+String(i+1).padStart(2,'0'),symbol:'EXAMPLE',direction:'Long',entry:100,qty:5,stop:99,exit:[102,99,99,101,102,100,99,101,99,102,101,102][i],costs:.25,execution:i%4===1?'Rule violation':'Followed plan',notes:'private example'}))))
    localStorage.setItem('edgework.chartLessons',JSON.stringify({0:{attempts:[{score:90,when:1234,misses:['Stop loss']},{score:90,when:1235,misses:['Stop loss']}]}}))
  })
  await go('analytics');await shot('review')
  assert.match(await p.innerText('#statistics'),/3 marked rule violations/)
  await click('#reviewAI')
  assert.match(await p.innerText('#research aside'),/Stop loss/)
  const payload=JSON.parse(await p.textContent('#payload'))
  assert.equal(payload.journal.overall.n,12)
  assert(!payload.notes)
  await shot('coach')
  await click('#send')
  await p.waitForSelector('#conversation p',{timeout:155000})
  console.log('Tutor response received')
  await p.setViewportSize({width:375,height:812})
  for(const id of ['builder','python','analytics','library','tutor']){
    await go(id)
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),id+' overflows')
  }
  assert.deepEqual(errors,[])
 }finally{server.kill();await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
