const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:840,height:600}})
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-600))})
 await page.addInitScript(()=>window.requestAnimationFrame=f=>{window.step=f;return 1})
 const pic=async id=>{
 await page.evaluate(()=>window.step(performance.now()+180))
 await page.screenshot({path:'/tmp/keel-'+id+'.jpg',quality:94})
 assert.deepEqual(errors,[]);console.log(id)
 }
 for(const id of [165,167,166]){
 await page.goto('http://localhost:3000/?case='+id+'#trial/'+id)
 await page.waitForFunction(()=>document.body.dataset.ready,null,{polling:100})
 await pic(id)
 if(id===167){
 await page.evaluate(()=>document.querySelector('#sceneView').click())
 await pic('watch')
 assert.equal(await page.locator('#deepView').textContent(),'Waterline')
 await page.evaluate(()=>document.querySelector('#deepView').click())
 await pic('surface')
 await page.evaluate(()=>document.querySelector('#sceneView').click())
 await pic('return')
 }
 }
 }finally{await b.close()}
})()
