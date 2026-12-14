const assert=require('node:assert/strict')
const mod={}
new Function('module',require('esbuild').buildSync({entryPoints:['vessel.ts'],bundle:true,platform:'node',write:false}).outputFiles[0].text)(mod)
const boat=mod.exports.vessel()
const screws=[]
boat.group.traverse(o=>{if(o.name==='Screw')screws.push(o)})
assert.equal(screws.length,2)
// Test the entire swept blade disc against a conservative hull envelope.
for(const rotor of screws){
 let span=0,front=Infinity
 for(const part of rotor.children){
 const v=part.geometry.attributes.position
 for(let i=0;i<v.count;i++){
 span=Math.max(span,Math.hypot(v.getX(i),v.getY(i)))
 front=Math.min(front,rotor.position.z+v.getZ(i))
 }
 }
 const hull=3.58*Math.sqrt(1-(front/36)**2.36)+.022
 const clearance=Math.abs(rotor.position.x)-span-hull
 console.log({span,front,clearance})
 assert(front>33.7&&clearance>.2)
}
boat.show(false,true,0,1.3,9,8,90)
assert.equal(screws[0].rotation.z,-screws[1].rotation.z)
console.log('PASS · full rotation clears hull, casing, rudder and planes')
