// One crew works through one list, and the captain sets the order.
const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const mod={}
new Function('module',require('esbuild').buildSync({stdin:{contents:"export * from './repairs';export * from './plant';export {standWatch,damageRoom} from './crew';export {seal} from './maintenance'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false}).outputFiles[0].text)(mod)
const {jobs,active,assign,putFirst,trouble,validOrder,plant,upkeep,standWatch,seal,stow,load,endOf,tubes,axis,aimShot,validPlant,tubeReady}=mod.exports
const none=()=>{}
const boat=(o={})=>({hull:100,depth:0,dive:0,battery:100,fuel:100,air:100,speed:0,fire:-1,until:0,party:-1,smoke:0,blackout:0,wear:0,plates:2,patch:null,flood:[0,0,0,0,0],leaks:[0,0,0,0,0],heading:0,x:0,z:0,...o})
const work=(p,seconds)=>{for(let i=0;i<seconds*4;i++){assign(p,none);upkeep(p,.25,none);standWatch(p,.25,none);seal(p,.25,none)
 if(p.party>=0){if(p.party===p.fire){p.until+=.25;if(p.until>=8){p.fire=-1;p.until=0}}else p.flood[p.party]=Math.max(0,p.flood[p.party]-.5)}}}
let p=boat();assert.equal(trouble(p),0);assert.equal(assign(p,none),undefined);assert.equal(p.party,-1)
// Left alone: fire, water, then parts.
p=boat({fire:1});plant(p).loss[0]=60;plant(p).loss[21]=60;p.leaks[3]=.3;p.flood[3]=12
assert.equal(assign(p,none).key,'fire');assert.equal(p.party,1)
// The captain can put the engine ahead of the fire. Only one job runs.
putFirst(p,'part-0');assert.equal(assign(p,none).key,'part-0');assert.equal(p.party,-1)
work(p,10);assert(p.systems.loss[0]<60&&p.fire===1&&p.leaks[3]===.3&&p.systems.loss[21]===60)
work(p,120);assert.equal(p.systems.loss[0],15);assert.equal(p.systems.loss[21],15);assert.equal(p.fire,-1);assert.equal(p.leaks[3],0);assert.equal(trouble(p),0);assert(!p.first)
// A blocked job waits its turn even when it is first.
p=boat({depth:20});plant(p).loss[4]=70;p.systems.loss[21]=50;putFirst(p,'part-4')
assert.equal(assign(p,none).key,'part-21');assert.equal(jobs(p).find(j=>j.key==='part-4').stop,'Surface first')
p.depth=0;assert.equal(assign(p,none).key,'part-4')
p.systems.loss[4]=100;assert.equal(jobs(p).find(j=>j.key==='part-4').stop,'Shipyard only');p.systems.loss[21]=0;assert.equal(trouble(p),0)
// A plate waits for an order, uses one kit and pauses for other work.
p=boat({hull:70});assert.equal(assign(p,none),undefined);assert.equal(p.plates,2)
putFirst(p,'plate');assert.equal(assign(p,none).key,'plate');assert.equal(p.plates,1);work(p,12)
const left=p.patch.left;p.leaks[p.patch.room]=.3;work(p,2);assert.equal(p.patch.left,left)
work(p,80);assert.equal(p.hull,76);assert.equal(p.plates,1);assert.equal(p.patch,null)
// Saves keep the order and drop settings from the old control room.
p=boat();plant(p).loss[2]=40;putFirst(p,'part-2');const saved=JSON.parse(JSON.stringify(p));assert(validOrder(saved.first)&&validPlant(saved.systems))
Object.assign(saved.systems,{policy:4,orders:[2,-1],tube:3,solution:{},red:true,trim:-10,vent:true});assert(validPlant(saved.systems)&&saved.systems.trim===undefined&&!saved.systems.solution&&!saved.systems.vent)
assert(!validOrder([5])&&!validPlant({...plant(boat()),air:900}))
// Most torpedoes are forward. Each end fires along its own axis.
assert.deepEqual([12,9,6,2,1,0].map(stow),[[9,3],[7,2],[4,2],[1,1],[1,0],[0,0]])
assert.deepEqual(load([2,1]),[0,0,-1,0]);assert.deepEqual([0,1,2,3].map(endOf),[0,0,0,1]);assert.equal(tubes.flat().length,4)
p=boat({heading:90});let q=aimShot(p,{from:{x:0,z:0}});assert(q.to.x>2900&&Math.abs(q.to.z)<1)
p.aft=true;assert.equal(axis(p),270);q=aimShot(p,{from:{x:0,z:0}});assert(q.to.x<-2900)
p.flood[0]=30;assert(!tubeReady(p,3)&&tubeReady(p,0))
console.log('PASS repair order, blocked work, plates, saves and both ends')
