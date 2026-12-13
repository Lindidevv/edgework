const {spawn}=require('node:child_process')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
async function session(){
  const response=await fetch('http://127.0.0.1:47832/session',{headers:{'X-Local-Launch':'edgework'}})
  return response.json()
}
async function launch(){
  let info=await session().catch(()=>null)
  if(!info){
    const child=spawn(process.execPath,[path.join(__dirname,'bridge.cjs')],{windowsHide:true,detached:true,stdio:'ignore'})
    child.unref()
    for(let i=0;i<25&&!info;i++){
      await new Promise(resolve=>setTimeout(resolve,200))
      info=await session().catch(()=>null)
    }
  }
  if(!info||info.testing||!/^[a-f0-9]{64}$/.test(info.token))throw Error('Cannot start the local Edgework connector.')
  const url=pathToFileURL(path.join(__dirname,'index.html')).href+'#connect='+info.token
  const brave=path.join(process.env.ProgramFiles,'BraveSoftware','Brave-Browser','Application','brave.exe')
  if(require('node:fs').existsSync(brave)){
    spawn(brave,[url],{detached:true,stdio:'ignore'}).unref()
    return
  }
  spawn('powershell.exe',['-NoProfile','-Command','Start-Process -FilePath $env:EDGEWORK_URL'],{windowsHide:true,env:{...process.env,EDGEWORK_URL:url}})
}
launch().catch(e=>{console.error(e.message);process.exitCode=1})
