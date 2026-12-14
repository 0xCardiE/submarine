const {chromium}=require('playwright')
;(async()=>{let b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:1280,height:800}});p.setDefaultTimeout(16000)
p.on('pageerror',console.log);p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,1200))})
await p.goto('http://localhost:3000');let wait=ms=>p.waitForTimeout(ms),pic=async path=>{await wait(400);await p.screenshot({path:path+'.jpg'})},click=async id=>p.locator('#'+id).click()
await p.waitForSelector('#manual');await pic('title');await click('manual');await pic('book');await click('close');await click('new');await pic('setup');await click('sail');await click('decline');await click('scope');await wait(3000);await pic('sea2');await click('capture');await wait(3000);await pic('hit');await click('chart');await click('all');await pic('world');await click('stations');await click('engine');await click('surface');await click('full');await pic('power');await click('menu');await click('saveGame');await click('slot1');await p.reload();await click('resume');await wait(1200);console.log(await p.locator('body').innerText())
}finally{await b.close()}})()
