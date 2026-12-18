const {chromium}=require('playwright'),fs=require('fs')
const code=require('esbuild').buildSync({stdin:{resolveDir:process.cwd(),contents:`
import {createView} from './view'
import {loadWorld,height} from './world'
import {conditions} from './conditions'
import {setLevel} from './graphics'
import {shipModel} from './fleet'
setLevel(3)
window.ready=loadWorld().then(()=>{
 const canvas=document.querySelector('canvas'),render=createView(canvas,height)
 window.tris=Array.from({length:6},(_,i)=>shipModel(i).geometry.attributes.position.count/3)
 window.frame=(id,k)=>{
 const close=id==='hull',loss=id==='loss',splash=id==='splash',age=loss?3+k*2:splash?k/10:k/8
 const p={time:350+age,start:14*3600,heading:0,depth:0,mode:'career',speed:0,front:0,pitch:0,runs:[],gunReady:0,hull:100,x:-83130,z:11970,bearing:0}
 if(splash)p.splash={x:p.x,z:p.z+110,time:350,gun:true}
 const targets=[{x:p.x,z:p.z+(close?170:216),i:1,type:0,hp:loss?0:close||splash?11:3,sunk:loss?350:null,duration:105,seed:8,people:6,burning:loss||id==='fire',flash:-20,visible:true,course:69,bearing:0,pace:4}]
 const start=performance.now()
 render(768,432,p,targets,close?.42:splash?.48:loss?.96:.63,19+age,{...conditions(p),flash:0,storm:.12,fog:0},'scope',0,.19,false,1,true,true)
 const url=canvas.toDataURL('image/jpeg',.95)
 return [url.split(',')[1],performance.now()-start]
 }
})`},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-800))})
 await p.setContent('<canvas></canvas>');await p.evaluate(()=>{let seed=873;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)})
 await p.addScriptTag({content:code});await p.evaluate(()=>window.ready)
 console.log(await p.evaluate(()=>window.tris))
 for(const [id,n] of Object.entries({hull:1,fire:20,splash:32,loss:53})){
 const times=[]
 for(let k=0;k<n;k++){
 const [data,ms]=await p.evaluate(([id,k])=>window.frame(id,k),[id,k])
 if(errors.length)throw Error(errors.join())
 fs.writeFileSync('/tmp/'+process.argv[2]+id+k+'.jpg',Buffer.from(data,'base64'));times.push(ms)
 }
 console.log(id,times.sort((a,b)=>a-b)[n>>1])
 }
 }finally{await b.close()}
})()
