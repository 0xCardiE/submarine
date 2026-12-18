const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const api={}
const src=require('esbuild').buildSync({entryPoints:['encounter.ts'],bundle:true,platform:'node',write:false})
new Function('module',src.outputFiles[0].text)(api)
const {play,sweep}=api.exports
const ship=(z,type=0,course=90,x=0)=>({x:-81800+x,z:8800+z,course,sunk:null,type})
function run(ships,arc,step){
 const p={x:-81800,z:8800,time:0,heading:0,bearing:0,arc,ships}
 const shot=play(p,true,1)
 for(let i=0;i<200;i++){
 p.time+=step
 const hit=sweep(shot,p,step)
 if(hit)return hit
 }
 throw Error('Shot stayed live')
}
for(const step of [1/60,.25,1.8]){
 for(let type=0;type<6;type++)for(const course of [0,45,90]){
 const s=ship(100,type,course)
 assert.equal(run([s],0,step).ship,s)
 }
 const near=ship(100),far=ship(670)
 assert.equal(run([far,near],30,step).ship,near)
 assert.equal(run([ship(100,0,90,120)],0,step).reason,'Open water')
 assert.equal(run([ship(400)],0,step).reason,'Open water')
 assert.equal(run([ship(450)],100,step).reason,'Open water')
 assert.equal(run([{...near,sunk:0}],0,step).reason,'Open water')
}
console.log('PASS 54 close hull crossings and 15 obstruction / miss cases')
