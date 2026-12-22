const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 for(const local of [false,true]){
 const page=await b.newPage({viewport:{width:1250,height:850}})
 page.setDefaultTimeout(75000)
 const errors=[]
 page.on('pageerror',err=>{errors.push(err.message);console.log(err.message,err.stack?.slice(0,200))})
 await page.route('http://localhost:3000/drill',r=>r.fulfill({contentType:'text/html',path:local?'local/index.html':'../output/Eternal-Patrol-Adriatic.html'}))
 await page.goto('http://localhost:3000/drill')
 for(const sel of ['#encounter','#liveConvoy','#decline']){
 console.log(local,sel)
 await page.waitForFunction(s=>{const el=document.querySelector(s);if(el&&!el.disabled&&el.getClientRects().length){el.click();return true}},sel,{polling:100})
 }
 await page.keyboard.press('i')
 if(local)await page.waitForFunction(()=>document.querySelector('#captainInspector')?.textContent.includes('hull'),null,{polling:100})
 else assert.equal(await page.locator('#captainInspector').count(),0)
 await page.screenshot({path:'../../convoy-'+local+'.jpg'})
 assert.deepEqual(errors,[])
 await page.close()
 }
 console.log('PASS player drill and local chart inspector')
 }finally{await b.close()}
})()
