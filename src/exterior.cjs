const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1140,height:770}}),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,800))}})
 await p.goto('http://localhost:3000');await p.waitForSelector('#encounter')
 const click=(...ids)=>p.evaluate(ids=>ids.forEach(id=>document.getElementById(id).click()),ids)
 const pic=async name=>{await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(0))))));await p.screenshot({path:'sea-'+name+'.jpg'});console.log(name)}
 await click('encounter','training','menu','saveGame','slot1')
 async function start(depth,speed,hull){
 const start=await p.evaluate(({depth,speed,hull})=>{
 const q=JSON.parse(localStorage['aw2-1'])
 Object.assign(q,{depth,dive:depth,speed,throttle:speed,hull,front:0,start:40000,heading:90,course:90,bearing:90,logMetres:0})
 Object.assign(q.ships[0],{x:q.x+1500,z:q.z,course:0})
 if(speed===14){
 Object.assign(q,{mode:'battle',episode:0})
 Object.assign(q.ships[0],{breakAt:-1,flee:80,breakOrigin:0})
 }
 localStorage['aw2-2']=JSON.stringify(q)
 return q
 },{depth,speed,hull})
 await click('menu','loadGame','slot2')
 return start
 }
 await start(8,7,100);await click('inspect');await pic('mast')
 await click('stern');await pic('screws')
 const q=await start(0,13,48)
 await pic('scope')
 await p.waitForFunction(()=>document.querySelector('#detail').textContent.includes('0 kt'),null,{timeout:45000})
 await pic('report')
 await click('menu','saveGame','slot3')
 const after=await p.evaluate(()=>JSON.parse(localStorage['aw2-3']))
 const travel=Math.hypot(after.x-q.x,after.z-q.z)
 console.log({travel,dt:after.time-q.time,log:after.logMetres,kt:travel/(after.time-q.time)/.51444})
 assert(Math.abs(travel-after.logMetres)<.1&&travel>10&&Math.abs(travel/(after.time-q.time)/.51444-13)<.4)
 await click('inspect');await pic('damage')
 await click('inspect','deck');await pic('deck')
 await p.setViewportSize({width:390,height:844});await click('bridge');await pic('mobile')
 await p.setViewportSize({width:1140,height:770})
 const moving=await start(0,14,100)
 await p.waitForFunction(()=>/≈ [1-9][0-9]* kt/.test(document.querySelector('#detail').textContent),null,{timeout:45000})
 await pic('moving')
 await click('inspect');await pic('run')
 await click('menu','saveGame','slot3','slot3')
 const end=await p.evaluate(()=>JSON.parse(localStorage['aw2-3']))
 const actual=Math.hypot(end.x-moving.x,end.z-moving.z)/(end.time-moving.time)/.51444
 console.log({actual})
 assert(Math.abs(actual-14)<.4)
 assert.deepEqual(errors,[]);console.log('PASS')
 }finally{await b.close()}
})()
