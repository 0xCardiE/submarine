const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const mod={}
new Function('module',require('esbuild').buildSync({stdin:{contents:"export * from './traffic';export * from './encounter';export * from './warfare';export {classes} from './ships';export {plan} from './breakage';export {loadWorld,dist,move,az,delta} from './world'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false}).outputFiles[0].text)(mod)
const {advanceWar,advanceTraffic,updateWatch,pressure,decoy,lineAt,loadWorld,move,dist,classes,plan,fighting,workingMounts,restoreWar,hullGap,state}=mod.exports
let seed=7
const rng=()=>(seed=seed*16807%2147483647)/2147483647
Math.random=rng
const noop=()=>{}
function battle(types,level=1,range=1300,extra={}){
 const L=lineAt(9,9900)
 const p={mode:'battle',difficulty:level,depth:0,dive:0,start:43200,time:30,front:0,fire:-1,speed:4,hull:100,runs:[],decoys:2,model:1,dayOffset:0,...move(L,L.course+90,range),heading:L.course,...extra}
 p.ships=types.map((type,i)=>({...lineAt(9,10200-i*380),type,i,sunk:null,convoy:0,goal:L.course,flash:-25,flee:0,hp:classes[type].hp,maxHp:classes[type].hp,line:9,progress:10200-i*380,pace:6,independent:type===3||type===9?17:7,name:'S'+i,known:true}))
 return p
}
function run(p,seconds,each=noop){
 const seen={log:[],hits:{},shots:new Set(),launched:0}
 const hooks={record:v=>seen.log.push(v),call:noop,alert:noop,sound:noop,hurt(loss,q){p.hull-=loss;seen.hits[q.kind]=(seen.hits[q.kind]||0)+loss}}
 for(let t=0;t<seconds*4&&p.hull>0;t++){
 p.time+=.25;each(p,t/4)
 Object.assign(p,move(p,p.heading,p.speed*.1286))
 advanceTraffic(p,.25,noop);updateWatch(p,.25,noop,noop)
 p.hull-=pressure(p,.25);advanceWar(p,.25,hooks)
 for(const q of p.war.shells)if(q.source>=0&&['shell','light'].includes(q.kind))seen.shots.add(q.source)
 for(const a of p.war.planes)assert([a.x,a.y,a.z,a.heading,a.bank,a.pitch].every(Number.isFinite))
 assert(p.war.shells.length<=175&&p.war.planes.length<=6)
 }
 return seen
}
loadWorld().then(()=>{
 // Cruisers and battleships fight beside the destroyers.
 let seen=run(battle([7,8,9]),70)
 assert.deepEqual([...seen.shots].sort(),[0,1,2])
 assert(seen.hits.shell>0)
 // Easy, practice and the two opening watches stay calm.
 for(const calm of [{difficulty:0},{mode:'training'},{assignment:{intro:true}}])assert.equal(run(battle([7,9],1,1300,calm),60).shots.size,0)
 // Nobody can shell a boat that is under water.
 assert.equal(run(battle([7,8],1,1300,{depth:20,dive:20}),60).shots.size,0)
 // A lost turret stays silent. A sinking ship fires until its deck goes under.
 const p=battle([8]),s=p.ships[0]
 assert.equal(workingMounts(s).length,4)
 s.breakage=[{ids:[plan(8).sections.find(v=>v.name==='mount -49').id],time:1}]
 assert.deepEqual(workingMounts(s),[-34,34,49])
 // Every listed gun exists on the model, and losing one silences only that one.
 for(const [type,x] of [[3,-52],[3,58],[9,-52],[9,-37],[9,46],[9,58]]){
 const d={type},all=workingMounts(d),id=plan(type).sections.find(v=>v.name==='mount '+x)?.id
 assert(id!=null,type+' has no mount '+x);d.breakage=[{ids:[id],time:1}]
 assert.deepEqual(workingMounts(d),all.filter(v=>v!==x))
 }
 let brave=0,silent=0
 for(let i=0;i<20;i++){
 const q=battle([8,7],1,900),a=q.ships[1];a.i=1;a.line=9+i;a.sunk=q.time;a.duration=110;a.hp=0
 const early=run(q,38).shots.has(1)
 if(early)brave++;else silent++
 q.hull=100;q.time=a.sunk+45;q.war.shells=[]
 assert(!fighting(a,q.time)&&!run(q,15).shots.has(1))
 }
 assert(brave>=8&&silent>=1,brave+' of 20 sinking crews fired')
 // Carrier aircraft attack by day, stay down at night and stop with their ship.
 seen=run(battle([6,3],2),150,q=>q.hull=100)
 assert(seen.log.includes('Carrier launching aircraft')&&seen.hits.strafe>0)
 const night=battle([6,3],2);night.start=0;run(night,90,q=>q.hull=100);assert(!night.planes)
 const gone=battle([6]);gone.ships[0].sunk=0;run(gone,60);assert(!gone.planes)
 // The aft gun can shoot one down. Hold fire silences it.
 const raid=hold=>{let n=0;for(let i=0;i<6;i++){const q=battle([6,3],2,1300,{holdAA:hold});run(q,140,q=>q.hull=100);n+=q.downed||0}return n}
 assert(raid(false)>0);assert.equal(raid(true),0)
 // Staying up is fatal. Diving, turning and creeping away is survivable.
 const evade=(q,t)=>{
 q.fled??=q.escort||q.ships.some(s=>s.lastGun)?t:undefined
 if(q.fled==null)return
 const a=t-q.fled
 q.depth=q.dive=Math.min(50,Math.max(0,a-6)*.55);q.speed=a<45?7:2.6
 if(a<40)q.heading+=.7
 if(a>60&&q.decoys===2&&!q.incoming)decoy(q)
 if(a>200&&q.decoys===1&&!q.incoming)decoy(q)
 }
 let stayed=0,escaped=0,charges=0
 for(let i=0;i<12;i++){
 const up=battle([0,1,3],1,1200+i*30);run(up,360);if(up.hull>0)stayed++
 const down=battle([0,1,3],1,1200+i*30);run(down,360,evade);if(down.hull>0)escaped++
 if(down.ships.some(s=>s.racked))charges++
 }
 assert(stayed<=2&&escaped>=9,stayed+' stayed, '+escaped+' escaped')
 assert(charges>=3,'blind searches '+charges)
 // Hull distance follows the length of the boat, not a circle.
 const at={x:0,z:0,heading:0};assert.equal(hullGap(at,{x:0,z:25}),0);assert.equal(Math.round(hullGap(at,{x:25,z:0})),25)
 // A saved battle resumes. Damaged data is dropped.
 const saved=battle([6,3],2);run(saved,40,q=>q.hull=100)
 const copy=JSON.parse(JSON.stringify(saved));restoreWar(copy);assert.equal(copy.war.shells.length,saved.war.shells.length);run(copy,20)
 copy.war={shells:[{x:'a'},null],planes:[{id:1}]};restoreWar(copy);assert.deepEqual([copy.war.shells,copy.war.planes],[[],[]])
 copy.war=5;restoreWar(copy);assert(!copy.war)
 console.log('PASS warships, sinking crews, aircraft, blind searches and saves · '+escaped+'/12 escaped, '+stayed+'/12 survived on the surface')
}).catch(e=>{console.error(e);process.exit(1)})
