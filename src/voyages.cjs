const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:1024,height:650},deviceScaleFactor:.65}),errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-600))})
 const code=require('esbuild').buildSync({stdin:{resolveDir:process.cwd(),loader:'ts',contents:fs.readFileSync('game.ts','utf8')+';window.sim={tick,contacts,ui,cut,report,finish,station,get boat(){return p},get ready(){return !!render}}'},minify:true,bundle:true,write:false}).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').replace('barlow-condensedFONT',()=>fs.readFileSync('node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2').toString('base64')).replace('ibm-plex-monoFONT',()=>fs.readFileSync('node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2').toString('base64')).replace('STYLEHERE',()=>fs.readFileSync('style.css','utf8').replace('COVERART','')).replace('BUNDLE',()=>code.replaceAll('</script','<\\/script'))
 await page.route('http://localhost:3000/',r=>r.fulfill({contentType:'text/html',body:html}))
 await page.addInitScript(()=>{window.requestAnimationFrame=f=>{if(!window.nextFrame)window.nextFrame=f;return 1}})
 await page.goto('http://localhost:3000')
 await page.waitForFunction(()=>window.nextFrame&&document.getElementById('new')?.disabled===false,null,{polling:100})
 const click=(...ids)=>page.evaluate(ids=>ids.forEach(id=>document.getElementById(id).click()),ids)
 const shot=async label=>{await page.evaluate(()=>window.nextFrame(performance.now()));if(process.env.CAPTURE)await page.screenshot({path:process.env.CAPTURE+label+'.jpg'})}
 for(let i=0;i<9;i++){
 await click('encounter','serviceList')
 await page.evaluate(i=>document.querySelector('[data-service="'+i+'"]').click(),i)
 await click('accept','skipPen')
 const result=await page.evaluate(i=>{
 const {boat:q,tick,contacts,ui}=sim,a=q.assignment
 function step(){tick(.25);if(a.inspect)contacts(.25)}
 for(let j=0;j<12500&&!q.end&&!a.done&&!a.arrived&&q.way;j++)step()
 for(let j=0;j<220&&!q.end&&!a.done;j++){step();if(i===3&&a.found)q.dive=0}
 ui()
 if(!document.getElementById('serviceAct').hidden)document.getElementById(i===0?'extraAct':'serviceAct').click()
 if(i===0){
 if(!a.boarding)throw Error('Missing second transfer')
 for(let j=0;j<100;j++)step()
 if(q.saved!==8||!a.bonus)throw Error('Missing passengers')
 }
 if(a.done&&!q.end){
 if(!q.way)document.getElementById('returnPort').click()
 for(let j=0;j<15000&&!q.end&&q.way;j++)step()
 }
 return [a.service,q.end,Math.round(q.time),a.arrived,q.events.slice(0,2),document.getElementById('detail').textContent]
 },i)
 console.log(result)
 if(result[1]!=='Patrol complete')errors.push('assignment '+i)
 if(!result[1])await click('menu')
 // A lost boat shows its sinking scene before the report.
 if(await page.evaluate(()=>!document.getElementById('home')))await click('skipPen')
 await click('home')
 }
 await shot('title')
 await click('new','sail','accept','menu','cinema','returnGame','capture')
 await shot('film')
 await click('skipPen','menu','photo')
 await shot('photo')
 await click('skipPen')
 await page.evaluate(()=>{
 const q=sim.boat
 q.time=40;q.runs=[]
 Object.assign(q.ships[0],{x:q.x,z:q.z+108,hp:0,burning:true,sunk:0,people:6,duration:104,seed:3})
 sim.contacts(.1);sim.ui()
 })
 await click('sceneView','deepView')
 await shot('deep')
 await click('sceneView')
 await page.evaluate(()=>{sim.boat.score=600;sim.boat.cmd={standing:3,credits:20,tons:0,review:5,target:8000,fitted:{},lost:0};sim.finish('Patrol complete')})
 await click('office')
 await shot('quay')
 await page.evaluate(()=>{let tabs=document.querySelectorAll('#rooms button');tabs[2].click();document.querySelector('[data-upgrade=series]').click();document.querySelectorAll('#rooms button')[3].click();document.querySelectorAll('#story button')[1].click()})
 await click('backOffice','home','resume','again')
 assert(await page.evaluate(()=>sim.boat.history.length===1&&sim.boat.veteran&&sim.boat.paint===1&&!sim.boat.crew))
 assert.deepEqual(errors,[])
 console.log('PASS nine assignments, cameras and career continuation')
 }finally{await b.close()}
})()
