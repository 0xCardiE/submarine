const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const api={}
new Function('module',require('esbuild').buildSync({stdin:{contents:"export * from './world';export * from './traffic';export * from './shoals'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false}).outputFiles[0].text)(api)
const {loadWorld,sector,lineAt,underHull,dist,move,land,clearance,remember,strand,refloat,restoreStranding,draft}=api.exports
loadWorld().then(()=>{
 for(let i=0;i<6;i++){
 const a=sector(i)
 for(let d=a.offset;d<a.d;d+=3){
 const q=lineAt(a.index,d)
 assert(underHull(q,q.course)>draft+3)
 }
 }
 const a=sector(3),start=lineAt(a.index,1050)
 const heading=(start.course+180)%360
 const p={...start,heading,hull:100,speed:12,depth:0,vertical:0}
 for(let i=0;i<500;i++){
 remember(p)
 const q={...p,...move(p,heading,1)}
 if(clearance(q)<=0)break
 Object.assign(p,{x:q.x,z:q.z})
 }
 assert(clearance(p)>0&&clearance(p)<2)
 assert(!land(move(p,heading,36).x,move(p,heading,36).z))
 const hit={...p}
 const old={...p,...move(p,heading,15)}
 assert(clearance(old)<0);restoreStranding(old);assert(old.ground&&clearance(old)>0)
 strand(p,0,heading)
 assert(p.hull<100&&p.hull>0)
 const lost=structuredClone(p)
 for(let i=0;i<2000;i++)refloat(lost,.25,1)
 assert.equal(lost.hull,0)
 p.ground.working=true
 for(let i=0;i<300&&p.ground;i++)refloat(p,.25,0)
 assert(!p.ground&&clearance(p)>clearance(hit)&&dist(p,hit)>15)
 console.log('PASS · six routes, impact, hull loss, refloat',hit.x,hit.z,heading,clearance(hit),clearance(p))
})
