const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const code=require('esbuild').buildSync({stdin:{loader:'ts',resolveDir:process.cwd(),contents:fs.readFileSync('game.ts','utf8').replace("render=createView($('sea'),height)","render=()=>null")+`
window.setupTest=()=>{frame(performance.now());ui();station('scope');setRate(1);return window.boat=p}
window.testActions={action,systemsTick,speedLimit,sys,station,draw:()=>frame(performance.now())}
`},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
 try{
 const page=await b.newPage({viewport:{width:1140,height:840}})
 page.setDefaultTimeout(4500)
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message,e.stack?.slice(0,200))})
 await page.route('http://localhost:3000/check',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('../output/Eternal-Patrol-Adriatic.html','utf8').replace(/<script>[\s\S]*?<\/script>/g,'')}))
 await page.goto('http://localhost:3000/check#trial/49')
 await page.evaluate(()=>window.requestAnimationFrame=()=>0)
 await page.addScriptTag({content:code})
 await page.waitForFunction(()=>document.body.dataset.ready,null,{polling:100})
 await page.evaluate(()=>{window.setupTest();boat.heading=boat.bearing=0;boat.depth=boat.dive=8})
 const click=selector=>page.locator(selector).first().evaluate(e=>e.click())
 const enter=async()=>{await click('#stations');await click('#systems')}
 await enter()
 const op=text=>page.locator('#systemsPanel button').filter({hasText:text}).first().evaluate(e=>e.click())
 const tab=i=>click('.stabs button:nth-child('+i+')')
 for(const w of [1140,390]){
 await page.setViewportSize({width:w,height:840})
 for(let i=1;i<=6;i++){
 await tab(i)
 const overflow=await page.evaluate(()=>{const el=document.querySelector('dialog');return el.scrollWidth-el.clientWidth})
 console.log(w,i,overflow)
 assert(overflow<3)
 if(w===1140||i===1)await page.screenshot({path:'/tmp/station'+w+'-'+i+'.jpg',timeout:2000})
 }}
 await page.evaluate(()=>{const p=boat;p.flood[0]=45;p.systems.loss[0]=80})
 await tab(2)
 assert((await page.locator('#systemsPanel').innerText()).includes('Drain first'))
 await op('Motors')
 await tab(3);await op('Boost pumps')
 const result=await page.evaluate(()=>{const p=boat,a=testActions
 const limit=a.speedLimit(),blocked=!a.sys.tubeReady(p,2)&&a.sys.tubeReady(p,0)
 for(let i=0;i<200;i++)a.systemsTick(.5)
 return {limit,blocked,water:p.flood[0],loss:p.systems.loss[0],after:a.speedLimit()}})
 console.log(result)
 assert(result.blocked&&result.loss===15&&result.after>result.limit)
 await tab(5);await op('Select');await tab(6)
 await page.evaluate(()=>{for(const [k,v] of Object.entries({bearing:0,course:90,speed:10,range:1100,depth:3})){
 const el=document.querySelector('[data-field='+k+']');el.value=v;el.dispatchEvent(new Event('input'))}})
 await op('Single');await op('Set next shot')
 const fired=await page.evaluate(()=>{const p=boat,a=testActions,n=p.torps;a.action();return {used:n-p.torps,runs:p.runs.map(r=>[r.to.x,r.runDepth]),solution:p.systems.solution}})
 console.log(fired)
 assert.equal(fired.used,2);assert.equal(fired.runs.length,2);assert.equal(fired.runs[1][1],3)
 assert(await page.evaluate(()=>{const s=testActions.sys,m=structuredClone(boat.systems)
 if(!s.validPlant(m)||s.validPlant({...m,tube:15}))return false
 const p={...boat,x:0,z:0,heading:0}
 return s.impactZone(p,{to:{x:0,z:22}})===4&&s.impactZone(p,{to:{x:0,z:-22}})===0}))
 await enter();await tab(3);await op('Emergency blow')
 assert(await page.evaluate(()=>boat.dive===0&&boat.systems.air===65))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
