const {chromium}=require('playwright'),assert=require('node:assert/strict')
const code=require('esbuild').buildSync({stdin:{contents:`
import {createView} from './view'
import {loadWorld,height} from './world'
import {clip} from './scenes'
window.ready=loadWorld().then(()=>{
 const canvas=document.querySelector('canvas'),render=createView(canvas,height)
 const read=document.createElement('canvas');read.width=640;read.height=360
 const ctx=read.getContext('2d',{willReadFrequently:true})
 window.compare=(mode,z,enhanced)=>{
 const bridge=mode==='bridge',v=bridge?14.7:9
 function draw(distance,speed){
 clip(26,(w,h,p,targets,spread,t,weather)=>{
 Object.assign(p,{z:11970+distance,depth:bridge?0:8,speed,heading:0,bearing:0,tilt:0})
 render(w,h,p,[],(bridge?1.23:.79)/z,t,weather,mode,0,0,false,z,true,enhanced)
 })(4,640,360,1)
 ctx.drawImage(canvas,0,0,640,360)
 return ctx.getImageData(0,0,640,360).data
 }
 // Freeze wave time so the differences come from travel alone.
 const stopped=draw(0,0),repeat=draw(0,0),start=draw(0,v),next=draw(v*.51444*(bridge?.5:.045*z),v)
 function delta(a,b,y0,y1){
 let sum=0
 for(let y=y0;y<y1;y++)for(let x=175;x<465;x++){
 const i=(640*y+x)*4+1
 sum+=Math.abs(a[i]-b[i])
 }
 return +(sum/((y1-y0)*290)).toFixed(2)
 }
 // Match the centre strip below the reticle, where forward motion
 // should move a fixed patch downwards with little lateral displacement.
 let best=Infinity,shift=0
 for(let dy=-20;dy<=20;dy++){
 let score=0
 for(let y=292;y<312;y++)for(let x=296;x<344;x++){
 const i=(640*y+x)*4+1
 score+=Math.abs(start[i]-next[i+640*4*dy])
 }
 if(score<best){best=score;shift=dy}
 }
 return [shift,delta(stopped,repeat,265,335),delta(start,next,265,335),delta(start,next,90,145)]
 }
})`,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:640,height:360}}),errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-800))})
 await page.setContent('<style>body{margin:0}</style><canvas width="640" height="360"></canvas>')
 await page.addScriptTag({content:code});await page.evaluate(()=>window.ready)
 for(const enhanced of [true,false])for(const mode of ['bridge','scope'])for(const z of mode==='bridge'?[4,2]:[4,2,1]){
 const result=await page.evaluate(args=>window.compare(...args),[mode,z,enhanced])
 console.log(enhanced,mode,z,result)
 assert.deepEqual(errors,[])
 assert(result[1]===0&&result[2]>5&&result[3]<1,'Expected travel in the water only')
 await page.screenshot({path:'/tmp/'+(process.argv[2]||'sea')+mode+z+enhanced+'.jpg',quality:96})
 }
 }finally{await b.close()}
})()
