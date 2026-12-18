const {chromium}=require('playwright')
const fs=require('node:fs')
const code=require('esbuild').buildSync({stdin:{loader:'ts',resolveDir:process.cwd(),contents:fs.readFileSync('game.ts','utf8').replace('render=createView($(\'sea\'),height)','render=()=>null')+`
window.cases=checks
window.doubleHit=()=>{
 window.exercise(91)
 const s=p.ships[0]
 const shot=()=>{
 action(true)
 for(let j=0;j<16;j++)tick(.25)
 return [p.kills,p.tonnage,p.wrecks.length,s.sunk,s.scars?.length,p.splash?.miss]
 }
 return [shot(),shot()]
}
window.exercise=n=>{
 cut();dlg.close();active=false;article.replaceChildren();p=null;film=null;title()
 startExercise(n)
 if(active&&!dlg.open&&!film){
 tick(.1);contacts(.1);ui()
 if(!Number.isFinite(p.x+p.z+p.depth+p.hull))throw Error('invalid pose')
 }
 return [main.dataset.mode,dlg.open?article.querySelector('h2')?.textContent:$('detail').textContent,p?.ground?.working,p?.end]
}
`},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage()
 page.on('pageerror',console.error)
 await page.route('http://localhost:3000/check',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').replace('BUNDLE','')}))
 await page.goto('http://localhost:3000/check#trial/38')
 await page.evaluate(()=>window.requestAnimationFrame=()=>0)
 await page.addScriptTag({content:code})
 await page.waitForFunction(()=>document.body.dataset.ready,null,{polling:100})
 const rows=await page.evaluate(()=>window.cases.flatMap(([group,title,note,seconds],i)=>{
 if(seconds)return []
 try{return [[i+1,title,...window.exercise(i+1)]]}catch(e){return [[i+1,title,'ERROR',e.message]]}
 }))
 const assert=require('node:assert/strict')
 const [first,second]=await page.evaluate(()=>window.doubleHit())
 console.log('Repeated hits',first,second)
 assert.equal(first[0],1)
 assert.equal(first[4],1)
 assert.deepEqual(second,[...first.slice(0,4),2,false])
 assert.equal(rows.length,127)
 assert.equal(rows.find(r=>r[1]==='Night ferry')[3],'Board evacuees')
 for(const r of rows)console.log(r.join(' | '))
 require('node:assert/strict').equal(rows.filter(r=>r.includes('ERROR')).length,0)
 }finally{await b.close()}
})()
