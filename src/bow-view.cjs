const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-400))})
 const code=require('esbuild').buildSync({stdin:{contents:"export {createView} from './view';export {height,loadWorld} from './world'",resolveDir:process.cwd()},bundle:true,format:'iife',globalName:'sceneAPI',write:false}).outputFiles[0].text
 await page.addScriptTag({content:code})
 const result=await page.evaluate(async()=>{
 let seed=873;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
 await sceneAPI.loadWorld()
 const sea=document.createElement('canvas'),render=sceneAPI.createView(sea,sceneAPI.height)
 const p={x:-81800,z:8800,time:10,depth:8,speed:9,bearing:0,heading:0,gunReady:0,pitch:0,runs:[],mode:'career'}
 const weather={day:.81,sunHeight:.42,phase:1.55,storm:.71,fog:0,flash:0}
 const s={i:0,type:3,visible:true,course:180,sunk:null,flash:-20,hp:3,flee:20}
 const crop=document.createElement('canvas');crop.width=220;crop.height=130
 const ctx=crop.getContext('2d')
 function sample(t,dx,d,zoom=4){
 Object.assign(s,{x:p.x+dx,z:p.z+d,bearing:Math.atan2(dx,d)*180/Math.PI})
 render(720,460,p,[s],.96/zoom,t,weather,'scope',0,0,false,zoom)
 ctx.drawImage(sea,250,151,220,130,0,0,220,130)
 return ctx.getImageData(0,0,220,130).data
 }
 function diff(a,b){
 let changed=0
 for(let k=1;k<a.length;k+=4)if(Math.abs(a[k]-b[k])>30)changed++
 return changed
 }
 const frames=[],flips=[],pops=[]
 for(const zoom of [2,4]){
 for(const t of [.2,.7,1.3]){
 const left=sample(t,-.001,570,zoom)
 if(zoom===4)frames.push(crop.toDataURL().split(',')[1])
 const right=sample(t,.001,570,zoom)
 if(zoom===4)frames.push(crop.toDataURL().split(',')[1])
 flips.push(diff(left,right))
 }
 for(const t of [12/7,1/.088/16])pops.push(diff(sample(t-.0001,1,570,zoom),sample(t+.0001,1,570,zoom)))
 }
 for(let i=0;i<8;i++){
 sample(4+i*.1,(i-3.5)*.09,574-i*1.1)
 frames.push(crop.toDataURL().split(',')[1])
 }
 return {frames,flips,pops}
 })
 assert.deepEqual(errors,[])
 if(process.env.CAPTURE)result.frames.forEach((v,i)=>require('fs').writeFileSync(process.env.CAPTURE+i+'.png',Buffer.from(v,'base64')))
 console.log(result.flips,result.pops)
 assert(Math.max(...result.flips,...result.pops)<20)
 }finally{await b.close()}
})()
