const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1250,height:855}})
 p.setDefaultTimeout(75000)
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,800))}})
 const click=id=>p.locator('#'+id).click(),pic=async tag=>{await p.screenshot({path:'fleet-'+tag+'.jpg'});console.log(tag)}
 await p.goto('http://localhost:3000');await click('fleetBook')
 for(let j=0;j<4;j++){
 await p.locator('[data-class]').nth(j).click()
 await pic('model'+j)
 }
 await p.locator('[data-spin]').click();await p.waitForTimeout(500);await click('close')
 await click('encounter');await p.locator('[data-episode="6"]').click();await click('accept')
 await p.waitForFunction(()=>document.querySelector('#exposure').textContent==='Hidden')
 await pic('hidden')
 await click('up')
 await p.waitForFunction(()=>document.querySelector('#exposure').textContent==='Spotted')
 await pic('spotted')
 await click('pd')
 await p.waitForFunction(()=>document.querySelector('#exposure').textContent==='Hidden')
 assert.deepEqual(errors,[]);console.log('PASS')
 }finally{await b.close()}
})()
