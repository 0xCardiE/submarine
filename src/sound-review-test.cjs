const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
 try{
 const p=await b.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 await p.addInitScript(()=>window.AudioContext=class extends OfflineAudioContext{
 constructor(){super(2,44100*6,44100);window.ctx=this}
 })
 await p.goto('http://localhost:3000/#sound')
 await p.waitForSelector('#listen',{timeout:5000})
 const keys=await p.locator('#list button').evaluateAll(bs=>bs.map(b=>b.id))
 assert.equal(keys.length,25)
 for(const id of [...keys,'shell','charge']){
 const far=id==='shell'||id==='charge'
 const data=await p.evaluate(async({id,far})=>{
 const el=s=>document.getElementById(s)
 el(id).click();el('range').value=far?1000:0;el('level').value=id==='charge'?25:0
 el('listen').click()
 const audio=await ctx.startRendering()
 let peak=0,onset=10
 for(let c=0;c<2;c++){
 const a=audio.getChannelData(c)
 onset=Math.min(onset,a.findIndex(x=>Math.abs(x)>.0005)/44100)
 for(const x of a)peak=Math.max(peak,Math.abs(x))
 }
 el('silence').click()
 return {peak,onset}
 },{id,far})
 console.log(id,data.peak.toFixed(3),data.onset.toFixed(3))
 assert(data.peak>.002&&data.peak<1,id)
 if(far)assert(Math.abs(data.onset-1000/(id==='charge'?1480:343))<.08)
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
