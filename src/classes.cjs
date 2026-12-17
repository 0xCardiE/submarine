const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1250,height:855}}),errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.addInitScript(()=>{window.requestAnimationFrame=f=>{window.step=f;return 1}})
 await p.goto('http://localhost:3000')
 await p.waitForFunction(()=>window.step&&document.querySelector('#fleetBook'),null,{polling:100})
 const click=(...ids)=>p.evaluate(ids=>{for(const id of ids)document.querySelector(id).click()},ids)
 const snap=async tag=>{if(process.env.CAPTURE)await p.screenshot({path:process.env.CAPTURE+tag+'.jpg',quality:94})}
 await click('#fleetBook')
 for(let j=0;j<6;j++){
 await click('[data-class="'+j+'"]')
 assert.match(await p.locator('#gallery strong').innerText(),/KT/i)
 if(j>3)await snap('gallery'+j)
 }
 await click('#quizShips')
 const seen=new Set()
 for(let j=0;j<6;j++){
 await click('[data-guess="0"]')
 seen.add(await p.locator('[data-guess].on').getAttribute('data-guess'))
 assert.equal(await p.locator('[data-guess]:disabled').count(),6)
 if(j===5)assert.match(await p.locator('#nextShip').innerText(),/1 \/ 6/)
 await click('#nextShip')
 }
 assert.equal(seen.size,6)
 await click('#close')
 for(const [episode,type] of [[8,4],[9,2],[10,5]]){
 await click('#encounter','[data-episode="'+episode+'"]','#accept','#menu','#saveGame','#slot1',...(episode>8?['#slot1']:[]),'#menu','#loadGame','#slot1')
 const q=await p.evaluate(()=>{window.step(performance.now());return JSON.parse(localStorage['aw2-1'])})
 assert.equal(q.ships[0].type,type)
 assert.equal(q.ships.at(-1).type,3)
 assert.equal(await p.locator('dialog[open]').count(),0)
 await snap('mission'+episode)
 await click('#menu','#home')
 }
 assert.deepEqual(errors,[])
 console.log('PASS six models, recognition, new missions and slot reloads')
 }finally{await b.close()}
})()
