const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_BROWSERS_PATH?undefined:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1280,height:800}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.addInitScript(()=>{window.requestAnimationFrame=f=>{window.step=f;return 1}})
 await p.goto('http://localhost:3000')
 await p.waitForFunction(()=>window.step,null,{polling:100})
 const click=(...ids)=>p.evaluate(ids=>{for(let id of ids)document.getElementById(id).click()},ids)
 await click('encounter','training','menu','saveGame','slot1')
 for(const [name,start,front,depth,station] of [['dawn',20400,0,8],['midday',43200,0,8],['storm',43200,3,8],['outside',20400,0,0,'inspect'],['submerged',43200,0,32,'inspect'],['night',82800,0,8],['zoom',20400,0,8,'zoom']]){
 await p.evaluate(([start,front,depth])=>{
 const q=JSON.parse(localStorage['aw2-1'])
 Object.assign(q,{start,front,depth,dive:depth,speed:7,throttle:7})
 localStorage['aw2-2']=JSON.stringify(q)
 },[start,front,depth])
 await click('menu','loadGame','slot2')
 if(station==='zoom')await p.evaluate(()=>document.querySelector('#zoom').children[2].click())
 else if(station)await click(station)
 await p.evaluate(()=>window.step(window.now=performance.now()+360))
 let last
 for(const mode of ['spectral','light']){
 if(mode==='light'){await click('menu','oceanMode','returnGame');await p.evaluate(()=>window.step(window.now))}
 const shot=await p.screenshot({path:'ocean-'+name+'-'+mode+'.jpg',quality:94})
 if(last)assert(!last.equals(shot))
 last=shot
 }
 await click('menu','oceanMode','returnGame')
 assert.deepEqual(errors,[])
 console.log(name)
 }
 }finally{await b.close()}
})()
