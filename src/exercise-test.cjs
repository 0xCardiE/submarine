const {chromium}=require('playwright')
const fs=require('node:fs')
const code=require('esbuild').buildSync({stdin:{loader:'ts',resolveDir:process.cwd(),contents:fs.readFileSync('game.ts','utf8').replace('render=createView($(\'sea\'),height)','render=()=>null')+`
window.cases=checks
window.ramCheck=(id,depth=null,reverse=false)=>{
 window.exercise(id)
 const s=p.ships[id===96?p.guard:0]
 if(depth!==null)p.depth=p.dive=depth
 let impacts=0,last,closest=Infinity,warning=false
 for(let i=0;i<60;i++){
 if(reverse&&i===25)throttle(-5)
 tick(.25)
 warning||=!!p.risk
 if(p.impact?.kind==='Collision'&&last!==p.impact.time){last=p.impact.time;impacts++}
 closest=Math.min(closest,dist(p,s))
 }
 return {id,warning,impacts,hull:p.hull,kills:p.kills,wrecks:p.wrecks.length,tonnage:p.tonnage,hp:s.hp,speed:p.speed,depth:p.depth,contact:s.touching,end:p.end,incoming:p.incoming?.kind,closest}
}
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
 const results=await page.evaluate(()=>[ramCheck(165),ramCheck(166),ramCheck(96),ramCheck(96,24),ramCheck(166,null,true)])
 console.table(results)
 const rows=await page.evaluate(()=>window.cases.flatMap(([group,title,note,seconds],i)=>{
 if(seconds)return []
 try{return [[i+1,title,...window.exercise(i+1)]]}catch(e){return [[i+1,title,'ERROR',e.message]]}
 }))
 const assert=require('node:assert/strict')
 const [pass,ram,escort,dive,astern]=results
 assert.ok(!pass.warning&&pass.closest<1&&pass.hull===100&&!pass.impacts)
 assert.ok(ram.warning&&ram.impacts===1&&ram.hull===79&&ram.speed===0)
 assert.deepEqual([ram.kills,ram.wrecks,ram.tonnage,ram.hp],[1,1,6200,0])
 assert.ok(escort.impacts===1&&escort.hull<50&&escort.hp<9)
 assert.ok(!dive.impacts&&dive.closest<3&&dive.hp===9)
 assert.ok(astern.speed<0&&!astern.contact&&astern.impacts===1)
 const [first,second]=await page.evaluate(()=>window.doubleHit())
 console.log('Repeated hits',first,second)
 assert.equal(first[0],1)
 assert.equal(first[4],1)
 assert.deepEqual(second,[...first.slice(0,4),2,false])
 assert.equal(rows.length,130)
 assert.equal(rows.find(r=>r[1]==='Night ferry')[3],'Board evacuees')
 for(const r of rows)console.log(r.join(' | '))
 require('node:assert/strict').equal(rows.filter(r=>r.includes('ERROR')).length,0)
 }finally{await b.close()}
})()
