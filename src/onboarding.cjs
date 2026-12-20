const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const api={}
const src=require('esbuild').buildSync({stdin:{contents:"export * from './traffic';export * from './world';export * from './encounter';export * from './endurance'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false})
new Function('module',src.outputFiles[0].text)(api)
const {loadWorld,firstWatch,advanceTraffic,dist,land,underHull,move,draft,play,sweep,fleet,populate}=api.exports
loadWorld().then(()=>{
 for(let zone=0;zone<6;zone++)for(const patrol of [1,2])for(const model of fleet){
 const p={zone,patrol,model,assignment:{},mode:'career',dayOffset:-1500,start:20400,time:(patrol-1)*86400,ships:[0,1].map(i=>({i,hp:2,sunk:null}))}
 populate(p)
 if(patrol===2)p.ships.push({i:p.ships.length,type:3,convoy:0,sunk:null,hp:2})
 firstWatch(p)
 assert.equal(p.depth,8);assert.equal(p.speed,0)
 const s=p.ships[0],range=dist(p,s)
 assert(underHull(p,p.heading)>draft+10,'Clearance '+zone)
 for(let j=0;j<range;j+=10){const q=move(p,p.bearing,j);assert(!land(q.x,q.z),'View '+zone)}
 let hit
 const shot=play(p,false,1)
 for(let j=0;j<100;j++){
 p.time+=.25;advanceTraffic(p,.25,()=>{})
 hit=sweep(shot,p,.25)
 if(hit)break
 }
 assert.equal(hit?.ship?.i,0,'Opening '+zone+' '+patrol)
 }
 console.log('PASS 36 on-station career starts')
})
const {pressure,decoy,lossScene,splashReport,sceneTime}=api.exports
const threat=()=>({time:0,x:0,z:0,pulse:0,depth:0,heading:0,decoys:2,escort:120,difficulty:1,guard:0,ships:[{x:0,z:160,sunk:null}]})
for(const kind of ['Torpedo','Depth charge','Ram']){
 for(const dodge of [true,false]){
 const p=threat()
 if(kind==='Ram')p.pass=1
 if(kind==='Depth charge')p.depth=18
 pressure(p,.25)
 assert.equal(p.incoming.kind,kind)
 if(dodge)p.x=100
 if(kind==='Ram')p.ships[0].z=28
 p.time=p.incoming.end
 assert.equal(pressure(p,.25)>0,!dodge&&kind!=='Ram')
 }
}
const q=threat()
pressure(q,.25);q.time=4
assert(decoy(q));assert.equal(q.decoys,1);assert(!q.incoming&&!q.escort)
assert.equal(q.diversion.track.from.z,80)
assert(!decoy(q))
for(const roll of [.1,.99]){
 const s={type:1}
 lossScene(s,()=>roll)
 assert.equal(s.split,roll<.65)
 assert(sceneTime(s)>s.duration)
 s.rescued=true
 assert.equal(sceneTime(s),s.duration)
}
const spot=z=>splashReport(threat(),{watch:0,from:{x:0,z:0}},{x:0,z}).along
assert.equal(spot(100),'Short of the ship');assert.equal(spot(230),'Beyond the ship')
console.log('PASS attacks, decoy, oil cargo, survivors and splash reports')
