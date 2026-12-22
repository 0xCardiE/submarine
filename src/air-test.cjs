const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const mod={}
new Function('module',require('esbuild').buildSync({stdin:{contents:"export * from './airraid';export * from './flak';export {move,dist,az,delta} from './world'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false}).outputFiles[0].text)(mod)
const {launchRaid,airWatch,exposed,hullGap,blastLoss,intercept,strikePlane,flakTick,stores,refill,changeDrum,aimAt,shells,mount,nearest,hostiles,types,muzzleSpeed,drum,stock,highest,lowest,move,dist,az,delta}=mod.exports
// A fixed sequence keeps every run the same.
let seed=7;Math.random=()=>(seed=(seed*16807)%2147483647)/2147483647
const boat=(o={})=>({x:-83130,z:11970,time:0,start:43200,front:0,depth:0,dive:0,heading:40,bearing:0,speed:12,mode:'career',patrol:4,difficulty:1,model:1,ships:[],systems:{loss:Array(25).fill(0)},...o})
const crew=(p,log={hull:100,notes:[],hits:[]})=>({log,record:m=>log.notes.push(m),slow(){},call(){},hit(n,kind){log.hull-=n;log.hits.push(kind)}})
function fly(p,o={}){
 const h=crew(p)
 for(let i=0;i<20*400&&p.raid;i++){
 p.time+=.05;o.each?.(p,h)
 Object.assign(p,move(p,p.heading,p.speed*.514*.05));airWatch(p,.05,h)
 }
 assert(!p.raid,'raid never ends');return h.log
}
// Who is attacked, and when.
assert(!exposed(boat({patrol:2}))&&exposed(boat({patrol:3})))
assert(!exposed(boat({mode:'patrol',difficulty:0}))&&exposed(boat({mode:'patrol'}))&&!exposed(boat({mode:'training',difficulty:2})))
assert(!exposed(boat({assignment:{intro:true}})))
const night=boat({start:0,raidIn:0});airWatch(night,.25,crew(night));assert(!night.raid)
const due=boat({raidIn:.1});airWatch(due,.25,crew(due));assert(due.raid?.planes.length>=1&&due.raid.planes.length<=4)
const deep=boat({raidIn:.1,depth:40});airWatch(deep,.25,crew(deep));assert(!deep.raid)
const fast=boat({raidIn:100}),slow=boat({raidIn:100})
airWatch(fast,6,crew(fast),60);airWatch(slow,6,crew(slow),1);assert(fast.raidIn>slow.raidIn)
// Geometry of the hull and of the blast.
const p=boat({heading:0})
assert.equal(hullGap(p,{x:p.x,z:p.z+30}),0);assert(Math.abs(hullGap(p,{x:p.x+12.4,z:p.z})-10)<.01)
assert(blastLoss(p,0)>blastLoss(p,12)&&blastLoss(p,12)>0&&blastLoss(p,30)===0&&blastLoss({...p,depth:30},0)===0)
const meet=intercept({x:0,z:-500},{x:0,z:0},{x:5,z:0},20);assert(Math.abs(Math.hypot(meet.x,meet.z+500)/20-meet.t)<.05)
// Raids hurt a passive boat, spare a boat that dives early, and always finish.
let passive=0,dived=0,bombs=0,fish=0
for(let i=0;i<60;i++){
 const a=boat({holdAA:true});launchRaid(a,2,['bomber','torpedo']);const one=fly(a)
 passive+=100-one.hull;bombs+=one.hits.filter(k=>/Bomb|miss/.test(k)).length;fish+=one.hits.includes('Torpedo hit')
 const b=boat({holdAA:true});launchRaid(b,2,['bomber','torpedo'])
 dived+=100-fly(b,{each:q=>{if(q.raid.seen){q.dive=40;q.depth=Math.min(40,q.depth+.05)}}}).hull
}
assert(passive/60>12&&dived/60<passive/60*.2,passive/60+' '+dived/60);assert(bombs>20&&fish>5)
// The same raid survives a save in the middle.
const saved=boat();launchRaid(saved,3);const h=crew(saved)
for(let i=0;i<700;i++){saved.time+=.05;airWatch(saved,.05,h)}
fly(JSON.parse(JSON.stringify(saved)))
// Flak: rate, drum, aim limits and leading a crossing aircraft.
const g=boat({heading:0,speed:0});stores(g);let fired=0
for(let i=0;i<20;i++){g.time+=.05;fired+=flakTick(g,.05,true,h).fired}
assert(fired>=7&&fired<=9,'rate '+fired);assert.equal(stores(g).drum,drum-fired)
assert(changeDrum(g)&&stores(g).drum===0&&stores(g).rounds===stock+drum-fired&&!changeDrum(g))
for(let i=0;i<60;i++){g.time+=.05;flakTick(g,.05,false,h)}
assert.equal(stores(g).drum,drum);assert.equal(stores(g).rounds,stock-fired)
aimAt(g,0,9);assert.equal(stores(g).pitch,highest);aimAt(g,0,-9);assert.equal(stores(g).pitch,lowest)
g.dive=20;assert.equal(flakTick(g,.05,true,h).fired,0);g.dive=0
assert.equal(flakTick(g,.05,true,h,0).fired,0);refill(g);assert.equal(stores(g).rounds,stock)
function duel(lead){
 const p=boat({heading:0,speed:0,holdAA:true,manned:true});launchRaid(p,1,['bomber']);p.raid.seen=p.raid.warning=true;shells.length=0
 const q=p.raid.planes[0];Object.assign(q,move(move(p,90,420),0,-260),{y:80,heading:0,state:'home'});q.state='away';q.out=0;q.load=0
 const v=crew(p);let hits=0
 for(let i=0;i<150&&p.raid&&q.state!=='falling';i++){
 const m=mount(p),t=Math.hypot(dist(m,q),q.y)/muzzleSpeed*lead,at=move(q,q.heading,types.bomber.speed*t)
 p.bearing=az(m,at);stores(p).pitch=Math.atan2(q.y+4.9*t*t-m.y,dist(m,at))
 p.time+=.05;airWatch(p,.05,v);hits+=flakTick(p,.05,true,v).hits
 }
 return {hits,down:p.downed||0,p}
}
const led=duel(1),chased=duel(0)
assert(led.down===1&&led.hits>=8,'lead '+led.hits);assert(chased.hits<=1&&!chased.down,'no lead '+chased.hits)
// The same gun brings down a carrier fighter and counts it once.
{
 const p=boat({heading:0,speed:0,manned:true});p.war={shells:[],planes:[{id:1,...move(p,90,500),y:60,heading:270,leg:'in',legAt:0,mission:'strike',home:-1,passes:0,born:0,bank:0,pitch:0,gun:0,hits:0,seen:{x:p.x,z:p.z,time:0}}]}
 const a=p.war.planes[0];shells.length=0;assert.equal(hostiles(p)[0],a)
 for(let i=0;i<80&&a.leg!=='fall';i++){
 const m=mount(p),t=Math.hypot(dist(m,a),a.y)/muzzleSpeed,at=move(a,a.heading,82*t)
 p.bearing=az(m,at);stores(p).pitch=Math.atan2(a.y+4.9*t*t-m.y,dist(m,at))
 p.time+=.05;Object.assign(a,move(a,a.heading,82*.05));flakTick(p,.05,true,crew(p))
 }
 assert(a.leg==='fall'&&p.downed===1)
 const busy=boat({raidIn:.1,war:p.war});a.leg='in';airWatch(busy,.25,crew(busy));assert(!busy.raid)
}
// A shot-down aircraft falls into the sea and is counted once.
const f=boat();launchRaid(f,1,['torpedo']);const w=f.raid.planes[0];w.hp=.5
assert(strikePlane(f,w,h)&&!strikePlane(f,w,h)&&f.downed===1);fly(f)
console.log('PASS air raids, bombs, torpedoes, evasion, flak lead, drums and saves',{passive:passive/60,dived:dived/60,lead:led.hits})
