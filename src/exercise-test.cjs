const {chromium}=require('playwright')
const fs=require('node:fs')
const code=require('esbuild').buildSync({stdin:{loader:'ts',resolveDir:process.cwd(),contents:fs.readFileSync('game.ts','utf8').replace('render=createView($(\'sea\'),height)','render=()=>null')+`
window.cases=checks
window.survival=()=>{
 window.exercise(100)
 const rescue=()=>{$('rescue').click();$('rescue').click();ui()}
 rescue()
 const n=aboard(),pts=p.score
 $('captives').click()
 const button=article.querySelector('[data-lower]')
 button.click()
 const confirm=aboard()
 button.click()
 const release=[aboard(),p.released,p.launches?.length,p.score===pts]
 window.exercise(100)
 rescue()
 resupply('Pula')
 const dock=[aboard(),p.landed]
 window.exercise(98)
 const cold=p.slicks[0].lit==null
 action(true)
 for(let j=0;j<10;j++)tick(.25)
 return {n,confirm,release,dock,cold,lit:p.slicks[0]?.lit,splash:p.splash,scope:wide}
}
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
window.damageRun=id=>{
 window.exercise(id)
 const s=p.ships[0]
 if(id===168)action()
 let low=s.hp,peak=0,first=null
 for(let i=0;i<480;i++){
 tick(.25)
 low=Math.min(low,s.hp);peak=Math.max(peak,s.control?.water||0)
 if(s.sunk!==null&&first===null)first=s.sunk
 }
 return {id,first,low,peak,hp:s.hp,burning:s.burning,status:damageStatus(s),kills:p.kills,wrecks:p.wrecks.length,tonnage:p.tonnage,scars:s.scars.length}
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
 const manifest=await page.evaluate(()=>window.survival())
 console.log('Rescue and spill',manifest)
 assert.equal(manifest.n,7)
 assert.equal(manifest.confirm,7)
 assert.deepEqual(manifest.release,[0,7,1,true])
 assert.deepEqual(manifest.dock,[0,7])
 assert.ok(manifest.cold&&manifest.lit&&!manifest.scope)
 const [pass,ram,escort,dive,astern]=results
 assert.ok(!pass.warning&&pass.closest<1&&pass.hull===100&&!pass.impacts)
 assert.ok(ram.warning&&ram.impacts===1&&ram.hull===79&&ram.speed===0)
 assert.deepEqual([ram.kills,ram.wrecks,ram.tonnage,ram.hp],[1,1,6200,0])
 assert.ok(escort.impacts===1&&escort.hull<50&&escort.hp<9)
 assert.ok(!dive.impacts&&dive.closest<3&&dive.hp===9)
 assert.ok(astern.speed<0&&!astern.contact&&astern.impacts===1)
 const damage=await page.evaluate(()=>[168,169,170].map(damageRun))
 console.table(damage)
 const [follow,loss,repair]=damage
 assert.deepEqual([follow.scars,follow.kills,follow.wrecks,follow.tonnage],[2,1,1,6200])
 assert.ok(loss.first>12&&loss.kills===1&&loss.wrecks===1&&loss.hp===0)
 assert.ok(repair.first===null&&repair.peak>0&&!repair.burning&&repair.hp>repair.low&&repair.hp<11&&repair.status==='Stabilized')
 const [first,second]=await page.evaluate(()=>window.doubleHit())
 console.log('Repeated hits',first,second)
 assert.equal(first[0],1)
 assert.equal(first[4],1)
 assert.deepEqual(second,[...first.slice(0,4),2,false])
 assert.equal(rows.length,133)
 assert.equal(rows.find(r=>r[1]==='Night ferry')[3],'Board evacuees')
 for(const r of rows)console.log(r.join(' | '))
 require('node:assert/strict').equal(rows.filter(r=>r.includes('ERROR')).length,0)
 }finally{await b.close()}
})()
