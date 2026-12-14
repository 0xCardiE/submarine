const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:980,height:700}});p.setDefaultTimeout(50000)
const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
const click=id=>p.locator('#'+id).click()
await p.goto('http://localhost:3000');await click('new');await click('training');await click('sail')
await p.waitForFunction(()=>document.querySelector('#contact').textContent.includes('Orione'))
await click('menu')
await p.evaluate(()=>{
 const q=JSON.parse(localStorage.getItem('aw2-0'));q.time=30;q.start=39000;q.bearing=93
 const s=q.ships[0];s.hp=0;s.sunk=s.flash=0;s.burning=true
 localStorage.setItem('aw2-1',JSON.stringify(q))
})
await click('loadGame');await click('slot1');await p.waitForTimeout(1200)
await p.screenshot({path:'six-loss.jpg'})
await click('chart');await p.locator('#rates button').nth(2).click();await p.waitForTimeout(2300)
await click('scope');await p.waitForTimeout(1100);await p.screenshot({path:'six-gone.jpg'})
assert.deepEqual(errors,[]);console.log('PASS')
}finally{await b.close()}})()
