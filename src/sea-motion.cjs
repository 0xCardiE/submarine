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
 const runs=await p.evaluate(()=>{
 const el=id=>document.getElementById(id),click=(...ids)=>ids.forEach(id=>el(id).click())
 click('encounter','training','menu','saveGame','slot1')
 const q=JSON.parse(localStorage['aw2-1'])
 Object.assign(q,{depth:8,dive:8,speed:9,throttle:9,heading:174,course:174,bearing:174,start:21700,front:0,logMetres:0})
 localStorage['aw2-2']=JSON.stringify(q)
 const runs=[]
 for(let zoom=0;zoom<3;zoom++){
 click('menu','loadGame','slot2')
 el('zoom').children[zoom].click()
 const now=performance.now(),frames=[],data=[]
 for(let i=0;i<6;i++){
 window.frameStep(now+100*i)
 const c=document.createElement('canvas'),s=el('sea')
 c.width=420;c.height=158
 const ctx=c.getContext('2d')
 ctx.drawImage(s,(s.width-420)/2,Math.round(s.height*.638),420,158,0,0,420,158)
 frames.push(c.toDataURL().split(',')[1])
 data.push(ctx.getImageData(0,0,420,158).data)
 }
 let diff=0
 for(let j=1;j<data.length;j++)for(let k=1;k<data[j].length;k+=4)diff+=Math.abs(data[j][k]-data[j-1][k])
 runs.push({zoom:2**zoom,diff:diff/(5*420*158),frames})
 }
 return runs
 })
 assert.deepEqual(errors,[])
 for(const {zoom,diff,frames} of runs){
 console.log(zoom,diff)
 if(process.env.CAPTURE)frames.forEach((v,i)=>require('fs').writeFileSync(process.env.CAPTURE+zoom+'-'+i+'.png',Buffer.from(v,'base64')))
 assert(diff>15, zoom+'× water lost visible frame-to-frame detail')
 }
 }finally{await b.close()}
})()
