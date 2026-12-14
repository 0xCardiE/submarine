const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1080,height:755}}),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 await p.addInitScript(()=>{window.requestAnimationFrame=f=>{window.step=f;return 1}})
 await p.goto('http://localhost:3000')
 await p.waitForFunction(()=>window.step&&document.querySelector('#encounter'),null,{polling:100})
 const click=(...ids)=>p.evaluate(ids=>{ids.forEach(id=>document.getElementById(id).click());window.step(window.now??=performance.now())},ids)
 const advance=n=>p.evaluate(n=>{for(let i=0;i<n&&!document.querySelector('#again');i++)window.step(window.now+=340)},n)
 const save=async()=>{await click('menu','saveGame','slot1');if(await p.locator('dialog[open] #slot1').count())await click('slot1');return p.evaluate(()=>JSON.parse(localStorage['aw2-1']))}
 await click('new','sail','decline')
 const original=await save()
 await p.evaluate(q=>{
 Object.assign(q,{x:q.base.x-480,z:q.base.z-5480,speed:0,depth:0,dive:0,heading:0,course:0,throttle:0})
 q.assignment.done=true; q.coolOff=3600 // isolate helm from traffic alerts
 localStorage['aw2-2']=JSON.stringify(q)
 },original)
 await click('menu','loadGame','slot2','chart','v1')
 await p.evaluate(()=>document.querySelector('[data-set="-3"]').click())
 await click('commit','d1','d1','d1')
 await advance(60)
 const reverse=await save()
 assert.equal(reverse.throttle,-5)
 assert(reverse.speed< -4&&reverse.z<original.base.z-5490)
 await click('menu','loadGame','slot1','chart')
 assert.match(await p.locator('#order1').innerText(),/astern/i)
 await click('v2')
 assert(await p.locator('[data-set="8"]').count())
 await click('close','menu','loadGame','slot2','chart','capture')
 const started=await save()
 assert(started.way.auto&&started.route.length>=1)
 console.log('Reverse and detour OK',started.route.length+1)
 await advance(130)
 if(!await p.locator('#again').count()){
 const q=await save()
 console.log(q.x,q.z,q.speed,q.time,q.way,q.ground,q.events.slice(0,3))
 }
 assert(await p.locator('#again').count())
 assert.deepEqual(errors,[])
 console.log('PASS · rounded headland and completed patrol')
 }finally{await b.close()}
})()
