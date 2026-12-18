const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:920,height:620},deviceScaleFactor:.65}),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-500))})
 await p.addInitScript(()=>{window.requestAnimationFrame=f=>{if(!window.nextFrame)window.nextFrame=f;return 1}})
 await p.goto('http://localhost:3000')
 await p.waitForFunction(()=>window.nextFrame&&document.getElementById('new')?.disabled===false,null,{polling:100})
 const click=(...ids)=>p.evaluate(ids=>ids.forEach(id=>document.getElementById(id).click()),ids)
 await click('new','sail','accept')
 const baseline=await p.evaluate(()=>{
 const q=JSON.parse(localStorage['aw2-0'])
 if(q.crew||document.querySelector('[data-station=crewroom]'))throw Error('Roster present')
 delete q.command
 q.crew=Array(6).fill({injury:10,fatigue:82,xp:33});q.watch=1
 q.hull=72;q.score=912
 localStorage['aw2-2']=JSON.stringify(q)
 return q.ships.length
 })
 await click('menu','loadGame','slot2')
 const frame=()=>p.evaluate(()=>{window.clock31=(window.clock31||performance.now())+330;window.nextFrame(window.clock31)})
 await frame();await frame();await frame()
 await click('menu','focusUp','recent')
 assert(await p.locator('#strip').isVisible())
 await click('trackShip','pace');await frame()
 await p.evaluate(()=>{const s=document.querySelector('#seek');s.value=.2;s.dispatchEvent(new Event('input'))})
 await frame();await click('skipPen')
 await click('log','openSignals')
 assert((await p.locator('#signals').innerText()).length>0)
 await click('close')
 await p.evaluate(()=>document.querySelector('[data-station=sound]').click())
 await frame();await click('listenRight','listen')
 await click('menu','saveGame','slot3')
 const q=await p.evaluate(()=>JSON.parse(localStorage['aw2-3']))
 assert.equal(q.crew,undefined);assert.equal(q.hull,72);assert.equal(q.score,912)
 assert.equal(q.ships.length,baseline);assert.equal(q.glass,1);assert(Number.isFinite(q.listenAt))
 assert.deepEqual(errors,[])
 console.log('PASS save migration, single command, focus, replay, signals and hydrophone')
 }finally{await b.close()}
})()
