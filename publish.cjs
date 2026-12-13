const fs=require('node:fs')
const html=fs.readFileSync('index.html','utf8')
const files=['index.html','fonts','films','probability.mp4','expectancy.mp4','valley.png','vendor/awesome-claude-trading/assets','rit-license.txt','vendor/marked.LICENSE','vendor/dompurify.LICENSE','vendor/MPL.txt']
for(const [,file] of html.matchAll(/(?:src|href)="([a-zA-Z0-9./-]+[.](?:js|css))"/g))files.push(file)
for(const file of files)fs.cpSync(file,'dist/'+file,{recursive:true})
