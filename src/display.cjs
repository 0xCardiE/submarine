const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1140,height:770}}),errors=[]
p.setDefaultTimeout(45000)
p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
const click=id=>p.locator('#'+id).click(),pic=async tag=>{await p.screenshot({path:'display-'+tag+'.jpg'});console.log(tag)}
await p.goto('http://localhost:3000')
await click('encounter');await click('training')
await p.waitForFunction(()=>document.querySelector('#scopeAngle').textContent==='090°')
await pic('scope')
await click('menu')
await p.evaluate(()=>{
 const q=JSON.parse(localStorage.getItem('aw2-0'))
 Object.assign(q,{depth:0,dive:0,escort:55,guard:3,difficulty:1,pulse:0,heading:50,course:50,bearing:90})
 Object.assign(q.ships[3],{x:q.x+350,z:q.z-12,name:'Test escort',known:true})
 localStorage.setItem('aw2-1',JSON.stringify(q))
})
await click('loadGame');await click('slot1')
await p.waitForFunction(()=>document.querySelector('#strike').textContent.includes('Incoming'))
await p.waitForTimeout(1400);await pic('incoming')
await p.waitForFunction(()=>document.querySelector('#strike').textContent.includes('Hull'))
await pic('impact')
await click('chart');await click('all')
await p.mouse.move(160,172);await p.mouse.wheel(0,-150);await p.waitForTimeout(400)
assert(await p.evaluate(()=>{
 const canvas=document.querySelector('#hud'),ctx=canvas.getContext('2d')
 const [r,g,b]=ctx.getImageData(canvas.width/2,canvas.height/2,1,1).data
 return r>160&&g>225&&b>225
}))
await p.setViewportSize({width:390,height:844});await click('bridge');await p.waitForTimeout(500);await pic('mobile')
await click('deck');await p.waitForSelector('#arcBox:visible');await pic('deck')
await click('menu')
await p.evaluate(()=>{
 const q=JSON.parse(localStorage.getItem('aw2-1'))
 q.escort=0;q.guard=-1
 Object.assign(q.ships[3],{x:q.x+2100,z:q.z})
 localStorage.setItem('aw2-2',JSON.stringify(q))
})
await click('loadGame');await click('slot2');await click('deck')
await p.waitForFunction(()=>document.querySelector('#reachNote').textContent.includes('Out of range'))
await pic('far')
assert.deepEqual(errors,[]);console.log('PASS')
}finally{await b.close()}})()
