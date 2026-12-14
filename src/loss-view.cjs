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
 const frames=[],fire=[]
 Object.assign(s,{burning:true,hp:0,flash:0,sunk:0,course:90,type:2})
 crop.width=600;crop.height=310
 for(const t of [3,11,19,26,34,41,49,54,57,61,66,69]){
 p.time=t;s.x=p.x;s.z=p.z+980;s.bearing=0
 render(720,460,p,[s],.24,t,weather,'scope',0,0,false,4)
 ctx.drawImage(sea,60,15,600,310,0,0,600,310)
 frames.push(crop.toDataURL().split(',')[1])
 const data=ctx.getImageData(0,0,600,310).data
 let count=0,wet=0
 for(let k=0;k<data.length;k+=4){
 if(data[k]>195&&data[k]>data[k+2]+72){count++;if(k/4/600>255)wet++}
 }
 fire.push([t,count,wet])
 }
 return {frames,fire}
 })
 assert.deepEqual(errors,[])
 if(process.env.CAPTURE)result.frames.forEach((v,i)=>require('fs').writeFileSync(process.env.CAPTURE+i+'.png',Buffer.from(v,'base64')))
 console.log(result.fire)
 assert(result.fire[0][1]>10&&result.fire.at(-1)[1]===0&&result.fire.every(r=>!r[2]))
 }finally{await b.close()}
})()
