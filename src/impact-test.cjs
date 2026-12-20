const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:950,height:670}})
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-600))})
 await page.addInitScript(()=>{
 window.requestAnimationFrame=f=>{window.step=f;return 1}
 const start=OscillatorNode.prototype.start
 window.rings=[]
 OscillatorNode.prototype.start=function(at){window.rings.push([this.frequency.value,at]);return start.call(this,at)}
 })
 await page.goto('http://localhost:3000/#trial/90')
 await page.waitForFunction(()=>document.body.dataset.ready,null,{polling:100})
 const frame=async(dt,label)=>{
 const result=await page.evaluate(dt=>{
 window.now=(window.now||performance.now())+dt
 window.step(window.now)
 return [document.querySelector('#toast').textContent,window.rings.length]
 },dt)
 if(label){await page.screenshot({path:'/tmp/liner-'+label+'.jpg',quality:94});console.log(label,result)}
 assert.deepEqual(errors,[])
 return result
 }
 await frame(100,'start')
 await page.mouse.click(475,272)
 const before=await frame(200,'gun')
 for(let j=0;j<4;j++)await frame(300,null)
 const after=await frame(230,'strike')
 await frame(275,'fragments')
 await frame(340,'fall')
 assert(after[1]>before[1])
 }finally{await b.close()}
})()
