const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1080,height:670}}),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-500))})
 await p.addInitScript(()=>{window.requestAnimationFrame=f=>{if(f.name==='frame'||!window.nextFrame)window.nextFrame=f;return 1}})
 await p.goto('http://localhost:3000')
 await p.waitForFunction(()=>window.nextFrame&&document.getElementById('new')?.disabled===false,null,{polling:100})
 const click=(...ids)=>p.evaluate(ids=>ids.forEach(id=>document.getElementById(id).click()),ids)
 await click('new','sail','accept')
 for(const level of [0,1,3,2]){
 await click('menu')
 const result=await p.evaluate(i=>{
 document.querySelector('[data-quality="'+i+'"]').click()
 if(i===3)document.querySelector('#smoothEdges').click()
 if(i===0){document.querySelector('#monitor').click();document.querySelector('#adaptive').click()}
 const label=document.querySelector('#graphics .on').textContent
 document.getElementById('returnGame').click()
 window.nextFrame(performance.now())
 return [label,localStorage['aw-graphics'],document.querySelector('#sea').width,document.querySelector('#frameStats').hidden]
 },level)
 console.log(result)
 assert.equal(result[1],String(level))
 assert.equal(result[3],false)
 if(level===3)assert(result[2]>1080)
 }
 await p.reload()
 await p.waitForFunction(()=>window.nextFrame&&document.getElementById('new')?.disabled===false,null,{polling:100})
 assert.deepEqual(await p.evaluate(()=>['graphics','monitor','adaptive','supersample'].map(k=>localStorage['aw-'+k])),['2','1','1','1'])
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
