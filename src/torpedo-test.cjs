const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const api={}
const src=require('esbuild').buildSync({stdin:{contents:"export * from './encounter';export * from './damage';export {fracture} from './breakage';export {loadWorld} from './world'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false})
new Function('module',src.outputFiles[0].text)(api)
const {loadWorld,play,sweep,scar,fracture,controlDamage,ignite,breachShip}=api.exports
loadWorld().then(()=>{
 const base={x:-81800,z:8800,time:0,heading:0}
 const torp=play(base,false,1)
 const ship=(type,course,d=180)=>({i:0,...base,z:base.z+d,type,course,sunk:null})
 function fire(ships,dt=.25,poses=null){
 for(let t=dt;t<6+dt;t+=dt){
 const hit=sweep(torp,{...base,time:t,ships},dt,null,poses)
 if(hit)return hit
 }
 }
 for(const type of [0,1,2,3,4,5])for(const course of [0,45,90,180])for(const step of [.016,.25,3]){
 const s=ship(type,course),back=ship(0,90,290)
 const h=fire([back,s],step)
 assert.equal(h?.ship,s)
 assert.ok(h.z<s.z&&h.local.y<0)
 }
 const s=ship(0,90)
 const h=fire([s])
 const m=scar(s,h.x,h.z,false,-12,h.local,()=>1)
 fracture(s,m,h.face)
 assert.ok(Math.abs(fire([s]).z-h.z)<.1)
 Object.assign(s,{sunk:0,duration:100})
 assert.equal(fire([s]).ship,s)
 const tanker={...ship(1,90),sunk:0,duration:100}
 function split(x,y){
 tanker.x=base.x+x
 const pose={pitch:0,roll:0,split:1,parts:[-1,1].map(side=>({y,side,rotation:0}))}
 return fire([tanker],.25,new Map([[0,pose]]))
 }
 assert.ok(!split(0,0))
 assert.ok(!split(35,-80))
 for(const x of [-35,35])assert.equal(split(x,0).ship,tanker)
 // A low hit alone can sink a ship. A high fire can be controlled or
 // overwhelm an already weak hull. A save mid-repair retains progress.
 for(const fire of [true,false]){
 const test=(hp,step,resume)=>{
 let a={...ship(0,90),maxHp:11,hp}
 const mark={time:0,x:0,y:fire?10:-2,r:5.7,side:1}
 if(fire)ignite(a,mark)
 breachShip(a,mark)
 for(let i=1;i<=180/step;i++){
 controlDamage(a,i*step,step)
 if(resume&&i===15/step)a=JSON.parse(JSON.stringify(a))
 }
 return a
 }
 const fixed=test(8,.25,false)
 assert.ok(fixed.hp>0&&fixed.hp<11&&!fixed.burning&&!fixed.control.water&&!fixed.control.leak)
 assert.deepEqual(fixed,test(8,.25,true))
 assert.ok(Math.abs(fixed.hp-test(8,.02,false).hp)<.04)
 assert.equal(test(.8,.25,false).hp,0)
 }
 console.log('72 torpedo runs, breached plating, sinking and split hulls, fire, flooding and saved repairs passed')
})
