// Build an offline, data-only snapshot. Never load or execute upstream code.
const fs=require('node:fs'),path=require('node:path')
const root=path.join(__dirname,'vendor/awesome-claude-trading')
const read=file=>fs.readFileSync(path.join(root,file),'utf8').replace(/\r/g,'')
const sha='4c1ddb2f9cc33f467e179cd5efd3461968863919'
const files={}
function collect(dir=''){
  for(const f of fs.readdirSync(path.join(root,dir),{withFileTypes:true})){
    const name=path.posix.join(dir,f.name)
    if(f.name==='__pycache__'||f.name==='.git') continue
    if(f.isDirectory())collect(name)
    else if(/(\.md|\.txt|\.py|\.yml|LICENSE|\.gitignore|\.png)$/.test(name))files[name]=name.endsWith('.png')?null:read(name)
  }
}
collect()
fs.writeFileSync('library-data.js','// RitOnchain · see rit-license.txt\nwindow.readings='+JSON.stringify(files)+';\n')
console.log(Object.keys(files).length,'source files')
for(const [src,out] of [['marked/lib/marked.umd.js','marked.js'],['dompurify/dist/purify.min.js','purify.js'],['marked/LICENSE','marked.LICENSE'],['dompurify/LICENSE','dompurify.LICENSE'],['dompurify/LICENSE-MPL','MPL.txt']])fs.copyFileSync('node_modules/'+src,'vendor/'+out)
const base='https://github.com/RitOnchain/awesome-claude-trading/blob/'+sha+'/'
const strip=s=>s.replace(/\[!\[.*?\]\(.*?\)\]\(.*?\)/g,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/[*\x60]/g,'').trim()
const plan=[],glossary=[],groups=[],flow=[],checks=[]
let week
for(const line of read('learning-map/30-day-plan.md').split('\n')){
  if(line.startsWith('## Week'))week=line.slice(3)
  const m=line.match(/^\- \[ \] \*\*Day (\d+)\*\*: (.*)$/)
  if(!m)continue
  const num=+m[1]
  const source=m[2].replace(/\[!\[.*$/,'').trim()
  const links=[...source.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(([,label,url])=>{
    if(!url.startsWith('https://hft.md')){
      const relative=path.posix.normalize('learning-map/'+url)
      if(relative.startsWith('..')||!fs.existsSync(path.join(root,relative.split('#')[0])))throw Error('Missing '+relative)
      url=base+relative
    }
    return {label,url}
  })
  if(num===29||num===30)links.push({label:'Research workflow',url:base+'claude/workflows.md'})
  plan.push({num,week,task:strip(source),links})
}
for(const line of read('glossary.md').split('\n')){
  const m=line.match(/^- \*\*(.+?)\*\*: (.+)$/)
  if(m)glossary.push([m[1],strip(m[2]).split('📘')[0].trim()])
}
for(const line of read('backtesting/checklist.md').split('\n')){
  if(line.startsWith('### '))groups.push({name:line.slice(4),items:[]})
  if(line.startsWith('- [ ] '))groups.at(-1).items.push(strip(line.slice(6)))
}
for(const m of read('claude/workflows.md').matchAll(/^## (\d+)\. (.+)\n\n(.+)/gm))flow.push([m[2],strip(m[3])])
for(const m of read('learning-map/README.md').matchAll(/^✅ \*\*Checkpoint:\*\* (.+)/gm))checks.push(strip(m[1]))
if(plan.length!==30||plan.some((d,i)=>d.num!==i+1)||flow.length!==7||checks.length!==8||glossary.length<90||groups.flatMap(g=>g.items).length!==25)throw Error('Review changed upstream structure before importing.')
const src={sha,base,plan,flow,groups,checks,glossary}
fs.writeFileSync(path.join(__dirname,'rit-course.js'),'// Adapted from RitOnchain/awesome-claude-trading. See rit-license.txt\nwindow.RitCourse='+JSON.stringify(src,null,2)+';\n')
fs.writeFileSync(path.join(__dirname,'rit-license.txt'),read('LICENSE'))
console.log(plan.length,'days,',glossary.length,'terms,',flow.length,'workflow steps,',checks.length,'checkpoints')
