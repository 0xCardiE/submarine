const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1040,height:940}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-500))})
 await p.addInitScript(()=>{
 let seed=873
 Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
 window.requestAnimationFrame=f=>{window.frameStep=f;return 1}
 })
 await p.goto('http://localhost:3000')
 await p.waitForFunction(()=>window.frameStep&&document.querySelector('#encounter'),null,{polling:100})
 const frames=await p.evaluate(()=>{
 const el=id=>document.getElementById(id),click=(...ids)=>ids.forEach(id=>el(id).click())
 click('encounter','training','menu','saveGame','slot1')
 const q=JSON.parse(localStorage['aw2-1'])
 Object.assign(q,{depth:0,dive:0,speed:5,throttle:5,heading:174,course:174,bearing:174,start:31500,front:0,logMetres:0})
 localStorage['aw2-2']=JSON.stringify(q)
 click('menu','loadGame','slot2','deck')
 const now=performance.now(),frames=[]
 for(const i of [0,90,160,230,300,450,630,900,1440,1980,2350]){
 if(i===90)click('capture')
 if(i===2350){
 for(let j=0;j<68;j++)el('right').click()
 window.onkeydown(new KeyboardEvent('keydown',{key:'End'}))
 }
 window.frameStep(now+i)
 const c=document.createElement('canvas'),s=el('sea')
 c.width=s.width;c.height=s.height
 const ctx=c.getContext('2d')
 ctx.drawImage(s,0,0);ctx.drawImage(el('hud'),0,0)
 frames.push(c.toDataURL('image/jpeg',.91).split(',')[1])
 }
 return frames
 })
 await p.setViewportSize({width:390,height:844})
 frames.push(await p.evaluate(()=>{
 window.frameStep(performance.now()+3000)
 return document.getElementById('sea').toDataURL('image/jpeg',.91).split(',')[1]
 }))
 assert.deepEqual(errors,[])
 assert(new Set(frames).size===frames.length)
 if(process.env.CAPTURE)frames.forEach((v,i)=>require('fs').writeFileSync(process.env.CAPTURE+i+'.jpg',Buffer.from(v,'base64')))
 console.log('PASS',frames.length)
 }finally{await b.close()}
})()
