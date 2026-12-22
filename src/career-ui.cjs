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
 const boat=f=>page.evaluate(f)
 const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.nextFrame&&document.getElementById('new')?.disabled===false,null,{polling:100});await click('resume')}
 const text=id=>page.evaluate(id=>document.getElementById(id)?.textContent,id)
 // Patrol 1, earn credits, buy an upgrade, reload.
 await click('new','sail','accept')
 await boat(()=>{sim.boat.patrol=3;sim.boat.assignment={...sim.boat.assignment,intro:false,done:true};sim.boat.tonnage=9000;sim.boat.kills=2;sim.finish('Patrol complete')})
 assert.equal(await boat(()=>sim.boat.cmd.credits),11)
 assert.equal(await text('again'),'Next patrol')
 await click('office')
 await boat(()=>{document.querySelectorAll('#rooms button')[2].click();document.querySelector('[data-upgrade=pumps]').click()})
 await shot('shop')
 assert.deepEqual(await boat(()=>[sim.boat.cmd.credits,Object.values(sim.boat.cmd.fitted).flat()]),[5,['pumps']])
 await click('backOffice','home');await reload()
 assert.deepEqual(await boat(()=>Object.values(sim.boat.cmd.fitted).flat()),['pumps'],'Upgrade survives a reload')
 if(await page.evaluate(()=>!document.getElementById('again')))await boat(()=>sim.report())
 await click('again');await shot('orders4')
 assert.equal(await boat(()=>sim.boat.patrol),4)
 assert(/Standing orders/.test(await text('standing')))
 await click('accept')
 // Lose the boat. The career goes on, without the upgrade or a free retry.
 const before=await boat(()=>{sim.boat.tonnage=7600;window.was=[sim.boat.score,sim.boat.dayOffset*86400+sim.boat.time];sim.finish('Hull breached');return window.was})
 // The sinking plays first. Skip leads to the report.
 assert.equal(await page.evaluate(()=>!!document.getElementById('verdictNotes')&&document.querySelector('dialog').open),false)
 await click('skipPen')
 assert.equal(await text('again'),'Next patrol')
 assert.match(await text('verdictNotes'),/Boat lost.*cannot be confirmed.*1 upgrade lost.*Standing −1/)
 await shot('lost')
 assert.deepEqual(await boat(()=>[sim.boat.score,sim.boat.cmd.standing,sim.boat.cmd.tons,sim.boat.cmd.lost]),[before[0],2,9000,1])
 // Reloading must neither undo the loss nor charge for it twice.
 await click('home');await reload()
 if(await page.evaluate(()=>!document.getElementById('again')))await boat(()=>sim.report())
 assert.equal(await boat(()=>sim.boat.cmd.standing),2)
 await click('again')
 assert.deepEqual(await boat(()=>[sim.boat.patrol,sim.boat.hull,Object.values(sim.boat.cmd.fitted).flat().length,sim.boat.end]),[5,100,0,''])
 assert(await boat(()=>sim.boat.dayOffset*86400+sim.boat.time)-before[1]>=44*86400)
 // Dismissal ends the career.
 await click('accept')
 await boat(()=>{sim.boat.cmd.standing=1;sim.boat.cmd.tons=0;sim.boat.tonnage=0;sim.finish('Lost on the shoal')});await click('skipPen')
 assert.match(await text('again'),/Relieved of command/);await shot('relieved')
 // A damaged command record is dropped, not trusted.
 await boat(()=>{const q=JSON.parse(localStorage.getItem('aw2-0'));q.cmd.standing=99;localStorage.setItem('aw2-0',JSON.stringify(q))})
 await reload();assert.notEqual(await boat(()=>sim.boat.cmd?.standing),99)
 // This harness serves the page without its embedded art.
 assert.deepEqual(errors.filter(e=>!/ERR_INVALID_URL/.test(e)),[])
 console.log('PASS yard shop, lost boat, replacement, dismissal and saves')
 }finally{await b.close()}
})()
