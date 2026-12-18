const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:1120,height:760},deviceScaleFactor:.5}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-400))})
 await page.goto('http://localhost:3000')
 await page.waitForSelector('#new')
 await page.evaluate(()=>{
 const click=id=>document.getElementById(id).click()
 click('new');click('sail')
 const q=JSON.parse(localStorage.getItem('aw2-0'))
 delete q.assignment.intro
 localStorage.setItem('aw2-1',JSON.stringify(q))
 Object.assign(q,{time:28,kills:1,depth:0,dive:0})
 Object.assign(q.assignment,{intro:true,done:true})
 Object.assign(q.ships[0],{x:q.x,z:q.z+108,hp:0,burning:true,sunk:0,people:6,duration:104,seed:3})
 localStorage.setItem('aw2-2',JSON.stringify(q))
 click('close');click('menu');click('loadGame');click('slot1');click('newWatch')
 if(!document.getElementById('orders').textContent.includes('Two slow'))throw Error('Legacy restart')
 click('close');click('menu');click('loadGame');click('slot2')
 })
 page.setDefaultTimeout(90000)
 await page.locator('#sceneView').waitFor()
 await page.locator('#sceneView').evaluate(el=>el.click())
 await page.waitForFunction(()=>document.querySelector('#sceneView').innerText.toLowerCase().includes('back'))
 await page.locator('#rescue').evaluate(el=>el.click())
 await page.waitForFunction(()=>document.querySelector('#rescue').hidden)
 const q=await page.evaluate(()=>{
 for(const id of ['menu','saveGame','slot3'])document.getElementById(id).click()
 return JSON.parse(localStorage.getItem('aw2-3'))
 })
 assert.equal(q.saved,6);assert.equal(q.score,60);assert(q.ships[0].rescued)
 assert.deepEqual(errors,[]);console.log('PASS legacy restart, watch sinking, rescue and save')
 }finally{await b.close()}
})()
