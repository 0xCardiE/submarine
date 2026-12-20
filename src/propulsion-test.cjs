const assert=require('node:assert/strict')
const api={}
const src=require('esbuild').buildSync({entryPoints:['propulsion.ts'],bundle:true,platform:'node',write:false})
new Function('module',src.outputFiles[0].text)(api)
const {drive,propulsion,screwAngle}=api.exports
for(let type=0;type<6;type++){
 const s={type,course:0,sunk:null,x:0,z:1}
 const rig=propulsion(type)
 const dt=.2
 drive(s,{x:0,z:0},dt)
 assert.equal(s.lastDrive,5)
 const phase=screwAngle(s,1,5)
 assert.ok(phase>0)
 rig.update(phase,true,18)
 const rotors=rig.group.children
 const twin=type===2||type===3
 assert.equal(rotors.length,twin?2:1)
 if(twin)assert.equal(rotors[0].rotation.x,-rotors[1].rotation.x)
 s.sunk=1
 const angle=t=>screwAngle(s,1+t,0)
 assert.equal(phase,angle(0))
 assert.ok(angle(1)-phase>angle(11)-angle(10))
 assert.ok(angle(11)>angle(10))
 assert.equal(angle(22),angle(60))
 s.sunk=null;s.docked=true
 drive(s,{x:0,z:0},dt)
 assert.equal(s.shaftPhase,phase)
 s.docked=false
 drive(s,{x:0,z:2},dt)
 assert.ok(Math.abs(s.shaftPhase)<1e-8)
}
console.log('PASS all six classes, rotation direction, coasting, stop and reverse')
const {machinery,trail}=api.exports
const ship={type:2,course:5,x:0,z:0,sunk:null}
drive(ship,{x:0,z:-1,course:0},.2)
assert.ok(ship.rudder>0)
machinery(ship,{x:55,y:0,side:-1,r:5})
const rig=propulsion(2)
rig.update(2,true,22,ship)
const [a,b]=rig.group.children
rig.update(3,true,22,ship)
assert.equal(a.rotation.x,-ship.lockAngle)
assert.equal(b.rotation.x,3)
machinery(ship,{x:55,y:0,side:1,r:5})
assert.ok(ship.disabled)
trail(ship,0,5,71);ship.course=48;trail(ship,1,5,71)
assert.notEqual(ship.washTrack[0].x,ship.washTrack[1].x)
console.log('PASS steering, independent shaft failure and curved wash')
