const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const api={}
const src=require('esbuild').buildSync({stdin:{contents:"export {loadWorld} from './world';export * from './encounter';export * from './damage';export {marineTraffic} from './adriatic'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false})
new Function('module',src.outputFiles[0].text)(api)
const {play,sweep}=api.exports
api.exports.loadWorld().then(()=>{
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
 assert.equal(run([{...near,sunk:0}],0,step).reason,'')
 assert.equal(run([{...near,sunk:-120}],0,step).reason,'Open water')
}
console.log('PASS 54 close hull crossings and 15 obstruction / miss cases')
const {scar,casualty,marineTraffic}=api.exports
const s=ship(100)
function punch(x,time,r){
 scar(s,s.x,s.z,true,time,{x,y:5,z:-8},()=>r)
}
punch(-28,1,.05);punch(33,2,.05)
const fires=JSON.stringify(s.fires)
assert.equal(s.fires.length,2)
s.sunk=2
punch(5,3,.99)
assert.equal(s.scars.length,3)
assert.equal(JSON.stringify(s.fires),fires)
assert.equal(casualty(s).x,33)
for(let i=0;i<20;i++)punch(-31,5+i,.99)
assert.equal(casualty(s).x,33)
assert.equal(JSON.stringify(s.fires),fires)
const tanker={...ship(100,1),i:1,sunk:0,duration:100}
function through(x,rise,split){
 const p={x:-81800+x,z:8800,time:0,heading:0,bearing:0,arc:0,ships:[tanker]}
 const q=play(p,true,1)
 p.time=q.when
 const parts=(split?[-1,1]:[0]).map(side=>({side,rotation:0,y:rise}))
 return sweep(q,p,p.time,null,new Map([[1,{rise,roll:0,pitch:0,split,parts}]]))
}
assert.equal(through(0,0,1).reason,'Open water')
for(const x of [-38,38])assert.equal(through(x,0,1).ship,tanker)
assert.equal(through(0,-80,0).reason,'Open water')
const animals=marineTraffic(()=>0),boat={x:-81800,z:8800,time:0,ships:[]}
const sample=t=>animals(boat,t,{storm:0},false)
assert.equal(sample(0),null)
assert(sample(76))
boat.incoming={}
assert.equal(sample(77).leave,77)
assert.equal(sample(81),null)
assert.equal(sample(300),null)
boat.incoming=null
assert.equal(sample(310),null)
assert(sample(385))
console.log('PASS exposed, submerged and split sections, fixed fires, stable loss, quiet wildlife')
})
