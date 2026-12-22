const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:1250,height:850}})
 page.setDefaultTimeout(60000)
 page.on('pageerror',err=>{console.log(err.message,err.stack?.slice(0,200));process.exitCode=1})
 await page.goto('http://localhost:3000/')
 for(const sel of ['#new','#sail','#close','#stations','#systems']){
 console.log(sel);if(sel==='#stations')await page.evaluate(()=>document.querySelector('#skipPen').click())
 await page.waitForFunction(s=>{const el=document.querySelector(s);if(el&&!el.disabled&&el.getClientRects().length){el.click();return true}},sel,{polling:100})
 }
 await page.screenshot({path:'/tmp/live-damage.jpg'})
 for(const label of ['Repairs','Emergency','Engineering','Tubes','TDC'])await page.locator('.stabs').getByText(label,{exact:true}).evaluate(el=>el.click())
 await page.locator('[data-field=range]').fill('1234')
 await page.locator('[data-field=speed]').fill('8.7')
 await page.screenshot({path:'/tmp/live-tdc.jpg'})
 await page.evaluate(()=>document.querySelector("#close").click())
 console.log('passed')
 }catch(e){console.log(e.message.slice(0,420));process.exitCode=1}finally{await b.close()}
})()
