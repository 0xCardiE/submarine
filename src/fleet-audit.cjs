const {chromium}=require('playwright')
const code=require('esbuild').buildSync({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {shipModel} from './fleet'
import {propulsion} from './propulsion'
import {fracture,damagedMesh} from './breakage'
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(480,240)
renderer.setClearColor(0x84a4b4)
const scene=new T.Scene(),sun=new T.DirectionalLight(0xffefd7,2.4)
scene.add(sun,new T.HemisphereLight(0xffffff,0xadc4d2,1.8))
const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d')
sheet.width=2400;sheet.height=1440;document.body.append(sheet)
window.sheet=damaged=>{
 for(let type=0;type<6;type++){
 const s={type,scars:[],sunk:null},body=shipModel(type),rig=propulsion(type)
 scene.add(body);body.add(rig.group)
 if(damaged){
 for(const x of [-26,12,51]){
 const m={x,y:7,z:6,side:1,r:5.7,time:1}
 fracture(s,m)
 }
 body.geometry=damagedMesh(s,s,5)
 }
 for(const [j,[x,y,z]] of [[0,1,0],[0,-1,0],[0,.14,1],[-1,.1,.09],[1,.1,.09]].entries()){
 const r=j<3?82:54,cam=new T.OrthographicCamera(-r,r,r/2,-r/2,.1,600)
 cam.position.set(x*250,y*250+12,z*250)
 if(j<2)cam.up.set(0,0,-1)
 cam.lookAt(0,12,0)
 sun.position.set(x+.3,y+.4,z+.4)
 renderer.render(scene,cam)
 ctx.drawImage(renderer.domElement,j*480,type*240)
 }
 scene.remove(body)
 }
 return sheet.toDataURL('image/jpeg',.93).split(',')[1]
}`},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
const p=await b.newPage()
p.on('pageerror',console.error)
await p.setContent('<body></body>')
await p.addScriptTag({content:code})
for(const state of ['intact','damaged']){
 const data=await p.evaluate(v=>window.sheet(v),state==='damaged')
 require('fs').writeFileSync('/tmp/'+process.argv[2]+'-'+state+'.jpg',Buffer.from(data,'base64'))
}
}finally{await b.close()}
})()
