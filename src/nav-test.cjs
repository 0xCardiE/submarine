const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const api={}
new Function('module',require('esbuild').buildSync({stdin:{contents:"export * from './world';export * from './traffic';export * from './navigation'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false}).outputFiles[0].text)(api)
const {loadWorld,sector,lineAt,underHull,move,draft}=api.exports
const {plan,passable,sounding}=api.exports
loadWorld().then(()=>{
 function check(a,b,depth){
 const path=plan(a,b,depth)
 assert(path?.length,'Missing path at '+depth+' m')
 for(const leg of path){
 assert(passable(a,leg,depth))
 a=leg
 }
 assert.equal(a,b)
 return path
 }
 for(let i=0;i<6;i++){
 const a=sector(i)
 let depth=8
 for(let d=a.offset;d<=a.d;d+=8){
 const q=lineAt(a.index,d)
 depth=Math.min(depth,Math.floor(underHull(q,q.course)-draft-2.1))
 }
 depth=Math.max(1,depth)
 console.log(a.name,depth,sounding(a.base.x,a.base.z))
 check(a.base,a.objective,depth)
 check(a.objective,a.base,depth)
 }
 const b=sector(0).base,a=move(b,185,5500)
 for(const depth of [0,8]){
 assert(!passable(a,b,depth))
 assert(check(a,b,depth).length>1)
 }
 assert.equal(plan(a,b,100),null)
 console.log('PASS · six career trips both ways and Komiža detours')
})
