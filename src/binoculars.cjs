const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1080,height:755}}),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 await p.addInitScript(()=>{
 window.horns=0
 const orig=OscillatorNode.prototype.setPeriodicWave
 OscillatorNode.prototype.setPeriodicWave=function(w){window.horns++;return orig.call(this,w)}
 window.requestAnimationFrame=f=>{window.step=f;return 1}
 })
 await p.goto('http://localhost:3000')
 await p.waitForFunction(()=>window.step&&document.querySelector('#encounter'),null,{polling:100})
 const click=(...ids)=>p.evaluate(ids=>{ids.forEach(id=>document.getElementById(id).click());window.step(performance.now())},ids)
 await click('encounter','training','menu','saveGame','slot1')
 await p.evaluate(()=>{
 const q=JSON.parse(localStorage['aw2-1'])
 Object.assign(q,{depth:0,dive:0,heading:80,course:80,bearing:93,start:38000})
 localStorage['aw2-2']=JSON.stringify(q)
 })
 await click('menu','loadGame','slot2')
 assert(await p.locator('#angles').isHidden())
 await click('binocs')
 assert(await p.locator('#align').isVisible())
 await click('align')
 await p.screenshot({path:'binoculars-wide.jpg'})
 await p.setViewportSize({width:390,height:844});await click()
 await p.screenshot({path:'binoculars-mobile.jpg'})
 await click('capture')
 assert.equal(await p.evaluate(()=>window.horns),4)
 await click('menu','saveGame','slot3')
 const state=await p.evaluate(()=>JSON.parse(localStorage['aw2-3']))
 assert.equal(state.course,93);assert.equal(state.runs.length,1)
 await click('binocs')
 assert(await p.locator('#angles').isHidden())
 await click('pd')
 assert.equal(await p.evaluate(()=>window.horns),8)
 assert(await p.locator('#deck').isHidden())
 assert(await p.locator('#scope').isVisible())
 assert.deepEqual(errors,[]);console.log('PASS')
 }finally{await b.close()}
})()
