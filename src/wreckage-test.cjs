// The loss scene is a pure function of age. Check its motion in every area.
const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const api={}
new Function('module',require('esbuild').buildSync({stdin:{contents:"export * from './wreckage';export * from './world'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false}).outputFiles[0].text)(api)
const {stageLoss,wreckPose,loadWorld,zones,water,move,bottom}=api.exports
loadWorld().then(()=>{
 let scenes=0,landed=0
 for(const zone of zones)for(const depth of [0,8,40,90])for(const heading of [0,75,210])for(const end of ['Hull breached','Lost on the shoal','Power lost'])for(const out of [0,900,2600]){
 const q=move(zone,heading,out),bed=bottom(q.x,q.z)
 if(bed<depth+6)continue
 const p={...q,depth,heading,end,patrol:3},w=stageLoss(p)
 assert.equal(w.split,end!=='Power lost');assert(w.end>=8&&w.end<=17)
 let last=0,both=false
 for(let t=0;t<=w.end;t+=.1){
 const pose=wreckPose(w,t)
 for(const [h,floor] of [[pose.fore,w.split?w.fore:Math.min(w.fore,w.aft)],[pose.aft,w.split?w.aft:Math.min(w.fore,w.aft)]]){
 assert([h.depth,h.pitch,h.roll,h.z].every(Number.isFinite))
 assert(h.depth>=depth-.01&&h.depth<=Math.max(floor,depth)+.01)
 // Neither end of a half may dig more than a few metres into the bottom.
 assert(h.depth+h.length*Math.abs(Math.sin(h.pitch))<=Math.max(floor,depth)+5,'Buried '+[depth,t,h.depth,h.pitch])
 }
 assert(pose.depth>=last-1.2,'Must not bounce back up');last=pose.depth
 both=pose.fore.down&&pose.aft.down
 }
 assert.deepEqual(wreckPose(w,0).fore.z,w.split?wreckPose(w,0).fore.centre:0)
 scenes++;landed+=both
 }
 assert(scenes>100&&landed>scenes*.3)
 console.log('PASS',scenes,'losses ·',landed,'reach the bottom on screen')
})
