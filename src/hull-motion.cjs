const assert=require('node:assert/strict')
const api={}
const src=require('esbuild').buildSync({stdin:{contents:"export {floatShip,settleHull} from './fleet'; export {spectrum} from './ocean'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false})
new Function('module',src.outputFiles[0].text)(api)
const {floatShip,settleHull,spectrum}=api.exports
const field=spectrum()
for(const storm of [0,1]){
 const sums=[0,0,0],old=[0,0,0]
 let ride,prev,older
 for(let i=0;i<420;i++){
 const t=i/15,x=148.2+t*7.2,z=53.1
 field.update(t,storm)
 const read=(a,b)=>field.height(x+a,z+b)
 const l=51*.61,w=7*.61
 const bow=read(l,0),stern=read(-l,0),star=read(0,-w),port=read(0,w)
 const direct=[(bow+stern+star+port)/4,Math.atan2(stern-bow,2*l),Math.atan2(star-port,2*w)]
 ride=settleHull(ride,floatShip({x,z,course:90},t,storm,.61,field.height),t,.61)
 const now=[...direct,ride.pose.rise,ride.pose.pitch,ride.pose.roll]
 if(i>60)for(let k=0;k<6;k++)(k<3?old:sums)[k%3]+=(now[k]-2*prev[k]+older[k])**2
 older=prev;prev=now
 }
 const ratios=sums.map((v,i)=>Math.sqrt(v/old[i]))
 console.log(storm?'Heavy seas':'Fair','relative vertical, pitch and roll acceleration',ratios)
 assert(ratios.every(x=>x>0&&x<.5))
}
function run(fps){
 let motion=settleHull(undefined,{rise:0,pitch:0,roll:0},0,.61)
 for(let i=1;i<=fps*3;i++)motion=settleHull(motion,{rise:1,pitch:1,roll:1},i/fps,.61)
 return motion.pose
}
for(const axis of ['rise','pitch','roll'])assert(Math.abs(run(15)[axis]-run(90)[axis])<1e-8)

// A planar water surface must produce the same inclination on every hull.
for(const type of [undefined,0,1,2,3]){
 const pose=floatShip({x:0,z:0,course:0,type},1,0,1,(x,z)=>2+.04*x-.03*z)
 assert(Math.abs(pose.rise-2)<1e-8)
 assert(Math.abs(Math.tan(pose.pitch)-.03)<1e-8)
 assert(Math.abs(Math.tan(pose.roll)-.04)<1e-8)
}
