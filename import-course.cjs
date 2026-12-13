// Build an offline, data-only snapshot. Never load or execute upstream code.
const fs=require('node:fs'),path=require('node:path')
const root=process.argv[2]||path.join(process.env.CODEX_HOME||path.join(require('node:os').homedir(),'.codex'),'skills','awesome-claude-trading')
const read=file=>fs.readFileSync(path.join(root,'course',file),'utf8').replace(/\r/g,'')
const sha=fs.readFileSync(path.join(root,'SKILL.md'),'utf8').match(/at ([0-9a-f]{40})/)[1]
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
      if(relative.startsWith('..')||!fs.existsSync(path.join(root,'course',relative.split('#')[0])))throw Error('Missing '+relative)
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
