// Repairs, tube choice, the compass flags and the Stations menu in the page.
const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const code=require('esbuild').buildSync({stdin:{loader:'ts',resolveDir:process.cwd(),contents:fs.readFileSync('game.ts','utf8').replace("render=createView($('sea'),height)","render=()=>null")+`
window.setupTest=()=>{frame(performance.now());ui();station('scope');setRate(1);return window.boat=p}
window.testActions={leadShot,setContact:(a,b)=>{nearest=a;sight=b},action,systemsTick,speedLimit,sys,station,ui,restore,get flags(){return flags},draw:n=>{for(let i=0;i<(n||12);i++)frame(last+50)}}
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
 await page.evaluate(()=>{window.setupTest();boat.heading=boat.bearing=boat.course=0;boat.speed=boat.throttle=0;boat.depth=boat.dive=8;testActions.ui()})
 const click=selector=>page.locator(selector).first().evaluate(e=>e.click())
 const text=selector=>page.locator(selector).first().textContent()
 // The menu names each place once and counts the broken parts.
 await click('#stations')
 assert.equal(await page.locator('#systems').count(),0);assert(await page.locator('#captives').isHidden())
 assert(await page.locator('#repairNow').isHidden())
 await page.evaluate(()=>{const s=testActions.sys,m=s.plant(boat);m.loss[0]=80;m.loss[21]=70;boat.leaks[4]=.4;boat.flood[4]=9;testActions.ui()})
 assert.equal(await text('#damage b'),'3');assert.equal(await text('#repairNow'),'Repairs · 3')
 await click('#repairNow')
 for(const w of [1140,390]){
 await page.setViewportSize({width:w,height:840});await page.evaluate(()=>testActions.draw())
 assert(await page.evaluate(()=>{const e=document.querySelector('#panel');return e.scrollWidth-e.clientWidth})<3,'overflow '+w)
 }
 await page.setViewportSize({width:1140,height:840})
 const rows=()=>page.locator('#jobs>div').evaluateAll(v=>v.map(r=>r.className+' '+r.querySelector('b').textContent))
 let list=await rows();console.log(list);assert(list[0].startsWith('now Leak'))
 await click('[data-job=part-0]');await page.evaluate(()=>testActions.systemsTick(.25))
 list=await rows();assert.equal(list[0],'now Port motor')
 const mended=await page.evaluate(()=>{const a=testActions,slow=a.speedLimit();for(let i=0;i<200;i++)a.systemsTick(.25);return {slow,fast:a.speedLimit(),motor:boat.systems.loss[0]}})
 console.log(mended);assert(mended.motor===15&&mended.fast>mended.slow)
 await page.evaluate(()=>{const a=testActions;for(let i=0;i<900;i++)a.systemsTick(.25);boat.hull=100;a.draw()})
 assert.match(await text('#jobs'),/good order/)
 // Bow or stern, from the glass and from the chart.
 await page.evaluate(()=>{const a=testActions,q=a.sys;boat.torps=9;boat.bank=q.stow(9);boat.racks=q.load(boat.bank);boat.runs=[];boat.depth=boat.dive=8;a.station('scope');a.draw()})
 assert.equal(await text('#bowEnd b')+await text('#sternEnd b'),'72')
 await page.evaluate(()=>testActions.action());await page.evaluate(()=>testActions.station('chart'));await page.keyboard.press('c')
 await page.evaluate(()=>{testActions.station('scope');testActions.action();testActions.draw()})
 const fired=await page.evaluate(()=>({runs:boat.runs.map(r=>Math.sign(r.to.z-r.from.z)),bank:boat.bank,torps:boat.torps,racks:boat.racks,flags:testActions.flags.map(f=>f.name)}))
 console.log(fired);assert.deepEqual(fired.runs,[1,-1]);assert.deepEqual(fired.bank,[6,1]);assert.equal(fired.torps,7);assert.deepEqual(fired.flags,['BOW','STERN'])
 await page.evaluate(()=>testActions.action());assert.equal(await page.evaluate(()=>boat.torps),7)
 // Align points the chosen end. The BOW flag swings the glass to the bow.
 await page.evaluate(()=>{boat.bearing=120});await click('#align');assert.equal(await page.evaluate(()=>boat.course),300)
 await click('#bowEnd');await page.evaluate(()=>{boat.course=boat.heading;boat.bearing=120;testActions.draw()})
 const at=await page.evaluate(()=>{const f=testActions.flags.find(f=>f.name==='BOW'),b=document.querySelector('main').getBoundingClientRect();return [f.x+b.left,f.y+b.top]})
 await page.mouse.click(...at);await page.evaluate(()=>testActions.draw(4))
 const half=await page.evaluate(()=>boat.bearing);await page.evaluate(()=>testActions.draw(80))
 console.log('glass',120,half,await page.evaluate(()=>boat.bearing));assert(half<119&&half>1)
 assert(await page.evaluate(()=>Math.abs(boat.bearing-boat.heading)<.01))
 // Only Easy shows where to aim. The mark follows the chosen end.
 const aids=await page.evaluate(()=>{const p=boat,a=testActions,out=[];a.station('scope');p.heading=0;p.aft=false;p.depth=8
 const ship={i:0,type:0,sunk:null,d:1000,bearing:0,course:90},see=()=>{a.setContact(ship,{i:0,speed:10});return a.leadShot()}
 for(const level of [0,1,2,3]){p.difficulty=level;out.push(!!see())}
 p.difficulty=0;const lead=see();p.heading=lead.angle;out.push(see().ready);p.aft=true;out.push(see().ready);p.heading=lead.angle+180;out.push(see().ready)
 p.aft=false;p.heading=0;return {out,angle:lead.angle}})
 console.log(aids);assert.deepEqual(aids.out,[true,false,false,false,true,false,true]);assert(aids.angle>2&&aids.angle<15)
 // An older save gets the new torpedo stowage once.
 const old=await page.evaluate(()=>{const q=structuredClone(boat);delete q.stowage;Object.assign(q,{torps:9,bank:[5,4],racks:[0,0,0,0]});testActions.restore(q);window.setupTest();return [boat.bank,boat.racks,boat.stowage]})
 assert.deepEqual(old,[[7,2],[0,0,0,0],2])
 assert.deepEqual(errors,[])
 console.log('PASS menu, repair order, tube choice, align, compass flags and older saves')
 }finally{await b.close()}
})()
