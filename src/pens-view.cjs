const {chromium}=require('playwright'),assert=require('node:assert/strict')
const code=require('esbuild').buildSync({stdin:{resolveDir:process.cwd(),contents:`
import {createView} from './view'
import {berth,departure} from './pens'
import {loadWorld,height,land,ports} from './world'
import {conditions} from './conditions'
window.ready=loadWorld().then(()=>{
 const render=createView(document.querySelector('canvas'),height)
 window.shot=(name,t)=>{
 const site=berth(name)
 const q=departure(site,{time:20,start:6*3600,front:0,pitch:0,hull:100,mode:'career'})(t,1.8)
 const {boat,spread,orbit,rise}=q
 render(1152,640,boat,[],spread,t,{...conditions(boat),flash:0,storm:.08,fog:0},'view',orbit,rise,false,1,true,true,q)
 }
 return ports.filter(v=>berth(v.name)).map(v=>{
 const depart=departure(berth(v.name),{})
 for(let t=0;t<=14;t+=.25){
 const q=depart(t,1.8)
 if(land(q.boat.x,q.boat.z))throw Error(v.name+' meets land')
 }
 return v.name
 })
})
`},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1152,height:640}}),errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(-800));errors.push(m.text())}})
 await p.setContent('<style>body{margin:0}</style><canvas width="1152" height="640"></canvas>')
 await p.addScriptTag({content:code})
 const names=await p.evaluate(()=>window.ready)
 console.log(names);assert.equal(names.length,7)
 for(const [name,time] of [['Komiža',1],['Komiža',8],['Pula',10],['Vis',13]]){
 await p.evaluate(([n,t])=>window.shot(n,t),[name,time])
 if(process.env.CAPTURE)await p.screenshot({path:process.env.CAPTURE+time+'.jpg',quality:94})
 }
 assert.equal(errors.length,0);console.log('PASS')
 }finally{await b.close()}
})()
