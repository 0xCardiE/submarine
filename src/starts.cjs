const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 await p.goto('http://localhost:3000')
 await p.waitForSelector('#fleetBook',{timeout:90000})
 global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
 const src=require('esbuild').buildSync({stdin:{contents:"export * from './traffic';export {pressure,decoy,alarm} from './encounter'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false})
 const api={};new Function('module',src.outputFiles[0].text)(api)
 const {advanceTraffic,updateWatch,pressure}=api.exports
 const results=await p.evaluate(()=>{
 const click=id=>document.getElementById(id).click()
 const results=[]
 for(let i=0;i<17;i++){
 if(i<11){
 click('encounter')
 document.querySelectorAll('[data-episode]')[i].click()
 }else{
 click('new');document.getElementById('area').value=String(i-11);click('sail')
 }
 const q=JSON.parse(localStorage.getItem('aw2-0'))
 results.push(q)
 click('close');click('menu');click('home')
 }
 return results
 })

 results.forEach((q,i)=>{
 const {mode,zone,depth,dive:order,escort}=q
 const tick=()=>{
 q.time+=.25
 const damage=pressure(q,.25)
 advanceTraffic(q,.25,()=>{})
 updateWatch(q,.25,()=>{},()=>{})
 return damage
 }
 assert.equal(mode,i<11?'battle':'career')
 if(i>=11)assert.equal(zone,i-11)
 assert(depth>0&&order===depth&&!escort)
 for(let j=0;j<20;j++){assert.equal(tick(),0);assert(!q.escort)}
 if(i>=11)return
 q.depth=q.dive=0
 let spotted=false,warning=false,damage=0
 for(let j=0;j<540&&!damage;j++){
 damage=tick();spotted ||= !!q.escort;warning ||= !!q.incoming
 }
 // Storm and dusk hide the starting position on these two crossings.
 // Test the separate alarm path once the passive watch has been checked.
 if(i===5||i===7){
 assert(!spotted&&!warning&&!damage)
 api.exports.alarm(q,q.ships[0],()=>{})
 for(let j=0;j<620&&!damage;j++){
 damage=tick();spotted ||= !!q.escort;warning ||= !!q.incoming
 }
 }
 console.log('Mission',i+1,{spotted,warning,damage})
 assert(spotted&&warning&&damage>0)
 q.depth=q.dive=8;tick();assert(q.escort);assert(api.exports.decoy(q));assert(!q.escort)
 })
 assert.deepEqual(errors,[]);console.log('PASS')
 }finally{await b.close()}
})()
