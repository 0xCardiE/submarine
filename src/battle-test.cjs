const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:1100,height:800}})
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(-300))})
 await page.goto('http://localhost:3000/#trial/179')
 await page.waitForSelector('#battleMap',{timeout:15000})
 await page.locator('#brList button').filter({hasText:'Hit ·'}).first().click()
 await page.screenshot({path:'/tmp/replay.jpg'})
 console.log(await page.locator('#elapsed').innerText())
 await page.click('#brRate');await page.click('#playTrack');await page.waitForTimeout(360);await page.click('#playTrack')
 assert(+await page.inputValue('#scrub')>36)
 await page.click('#brFit');await page.click('#brIn');await page.click('#brOut')
 await page.setViewportSize({width:390,height:800})
 await page.locator('#brList button').last().click()
 await page.screenshot({path:'/tmp/smalltrack.jpg'})
 assert.match(await page.locator('#elapsed').innerText(),/82%/)
 await page.click('#backReport');await page.click('#track')
 assert.deepEqual(errors,[])
 console.log('PASS')
 }finally{await b.close()}
})()
