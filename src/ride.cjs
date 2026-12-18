const api={}
const src=require('esbuild').buildSync({stdin:{contents:"export {floatShip,settleHull} from './fleet'; export {spectrum} from './ocean'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false})
new Function('module',src.outputFiles[0].text)(api)
const {floatShip,settleHull,spectrum}=api.exports
const field=spectrum()
for(const storm of [0,1]){
 let ride,prev,older,d2=0,e2=0,n=0
 for(let i=0;i<540;i++){
 const t=i/15,x=148.2+t*7.2,z=53.1
 field.update(t,storm)
 const fit=floatShip({x,z,course:90},t,storm,.61,field.height)
 ride=settleHull(ride,fit,t,.61)
 const now=ride.pose.rise
 if(i>60){
 e2+=(now-fit.rise)**2;d2+=((now-2*prev+older)*225)**2;n++
 }
 older=prev;prev=now
 }
 console.log({storm,heaveError:Math.sqrt(e2/n),acceleration:Math.sqrt(d2/n)})
}
