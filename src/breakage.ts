import {isEscort} from './ships'
import * as T from 'three'
import {layouts,shipModel,hullWidth,deckHeight,sizeOf} from './fleet'

// Damage records contain section IDs and onset times only. The shared class
// geometry is immutable. Replay and save files never carry triangle buffers.
export function plan(type){
 if(!layouts.has(type))shipModel(type)
 return layouts.get(type)
}
const tower=new Set(['mast','funnel','derrick'])
const heavy=new Set(['mount','turret','hatch','house'])
// Tall fittings on a superstructure settle on whatever still stands below:
// [lost support, resting height], lowest support first.
const perches={
 6:{mast:[['house -3 15',12.5],['house -3 16',17.5],['house -5 19',20.5]]},
 7:{mast:[['house -19 9',10],['house -15 12',13],['house -16 16',16.5]],'mast 21':[['house 19 9',10],['house 24 12',13],['house 24 16',16.5]],funnel:[['house 0 9',9.5]]},
 8:{mast:[['house -18 9',10],['house -16 12',13],['house -17 16',16.5]],'mast 23':[['house 18 9',9.5]],'funnel 5':[['house 0 9',9.5]],'funnel 19':[['house 18 9',9.5]]},
 3:{'mast -11':[['house 0 9',9.5]],'mast 39':[['house 45 9',9.5]],'funnel 10':[['house 18 9',9.5]]}
}
perches[9]={...perches[3],'funnel 25':[['house 18 9',9.5]]}
perches[6].funnel=perches[6].mast
// Elsewhere the lowest crushed deckhouse beneath the foot sets the height.
function floorLeft(s,sections,v){
 let rest=null
 for(const e of s.breakage)for(const id of e.ids){
 const q=sections[id]
 if(q?.kind!=='house'||q.bounds.min.y>v.bounds.min.y-1||q.bounds.min.x>v.center.x+.5||q.bounds.max.x<v.center.x-.5)continue
 rest=Math.min(rest??99,q.bounds.min.y+.6)
 }
 return rest
}
export function fracture(s,mark,face=-1,blast=false){
 const {sections,ids}=plan(s.type)
 const point=new T.Vector3(mark.x,mark.y,mark.z??mark.side*7)
 const prior=new Set((s.breakage||[]).flatMap(e=>e.ids))
 const broken=new Set<number>()
 const direct=ids[face]
 // Closely spaced strikes progressively undermine the fittings above them.
 const repeated=(s.scars||[]).filter(m=>m.time<mark.time&&Math.abs(m.x-point.x)<9).length
 const power=blast?16:mark.r>4?mark.r*1.85:4.7+Math.min(3,repeated*1.35)
 const add=v=>{if(!prior.has(v.id))broken.add(v.id)}
 for(const v of sections){
 const {kind,bounds,center,size}=v
 if(prior.has(v.id)||kind==='sternframe')continue
 if(v.id===direct){add(v);continue}
 const d=bounds.distanceToPoint(point)
 if(kind==='plate'||kind==='deck'){
 if((center.y> -3||mark.r>4)&&center.distanceTo(point)<mark.r*(blast?1.6:mark.r>4?1.16:.74))add(v)
 continue
 }
 // Tall assemblies give way at their feet. Do not select a whole derrick
 // just because a shot passed through the empty space between its stays.
 const dx=Math.abs(point.x-center.x)
 if(tower.has(kind)){
 const foot=kind==='derrick'?Number(v.name.split(' ')[1]):center.x
 if(Math.abs(foot-point.x)<power*1.45&&point.y>=bounds.min.y-power*1.75&&
 (d<power*1.1||blast||mark.r>4||Math.abs(point.z)<11&&point.y>=4.5-repeated))add(v)
 continue
 }
 if(kind==='house'){
 if(d<power*.62||blast&&d<power)add(v)
 continue
 }
 if(kind==='fitting'&&Math.max(size.x,size.y,size.z)>12){
 if(center.distanceTo(point)<power)add(v)
 continue
 }
 if(d<power||dx<power&&d<power*1.5&&kind==='rail')add(v)
 }
 // Support failure. Drop attached loads, both ends of a broken stay and
 // successive storeys. Iterate to include equipment carried on those decks.
 for(const id of broken){
 const v=sections[id],key=v.name.split(' ')[1]
 if(!['mast','house','davit','funnel'].includes(v.kind))continue
 for(const q of sections){
 if(prior.has(q.id)||broken.has(q.id))continue
 if(v.kind==='davit'&&q.name===v.name.replace('davit','boat'))add(q)
 if(v.kind==='mast'&&q.name.startsWith('derrick '+key+' '))add(q)
 if(v.kind==='mast'&&q.kind==='aerial'&&q.name.split(' ').slice(1,3).some(x=>Math.abs(Number(x)-Number(key))<1.6))add(q)
 if(q.kind==='fitting'&&q.bounds.distanceToPoint(v.center)<=v.size.length()*.54&&
 q.bounds.intersectsBox(v.bounds)&&q.center.y>v.bounds.min.y+.3)add(q)
 if(v.kind==='mast'&&q.kind==='fitting'&&q.size.x>12&&q.bounds.max.y>v.bounds.max.y-2&&
 (Math.abs(q.bounds.min.x-v.center.x)<3||Math.abs(q.bounds.max.x-v.center.x)<3))add(q)
 if(v.kind==='house'&&q.center.y>v.bounds.max.y-1.6&&
 Math.abs(q.center.x-v.center.x)<v.size.x/2+1&&q.kind!=='plate'&&q.kind!=='deck')add(q)
 }
 }
 // A torn-off blade takes its straps with it. The stock stays in the hull.
 if([...broken].some(id=>sections[id].kind==='rudder')){
 for(const v of sections)if(v.kind==='rudder')add(v)
 }
 if(!broken.size)return []
 const kinds=[...new Set([...broken].map(id=>sections[id].kind))]
 if(kinds.includes('funnel'))s.engineDamage=true
 if(kinds.includes('house'))s.bridgeDamage=true
 // The surrounding bands remain attached but buckle toward the breach.
 const rim=[]
 for(const v of sections){
 if(v.kind!=='plate'&&v.kind!=='deck'||prior.has(v.id)||broken.has(v.id))continue
 if(v.bounds.distanceToPoint(point)<mark.r*1.48)rim.push(v.id)
 }
 const event={ids:[...broken],time:mark.time,side:mark.side||1,rim,origin:point.toArray(),radius:mark.r}
 s.breakage=[...(s.breakage||[]),event]
 return kinds
}
export function lost(s,kind,x=null){
 const layout=layouts.get(s.type)
 return !!layout&&s.breakage?.some(e=>e.ids.some(id=>{
 const v=layout.sections[id]
 return v?.kind===kind&&(x==null||Math.abs(v.center.x-x)<5)
 }))
}

const instances=new WeakMap()
const vertex=new T.Vector3(),normal=new T.Vector3(),pivot=new T.Vector3(),axis=new T.Vector3()
const spin=new T.Quaternion(),offset=new T.Vector3()
const smooth=T.MathUtils.smoothstep

// Identical deformations for the camera, gun collision mesh and seabed wreck.
// Only moving sections need new positions between impacts.
export function damagedMesh(owner,s,time){
 const {geometry,sections}=plan(s.type)
 if(!s.breakage?.length)return geometry
 let state=instances.get(owner)
 if(!state||state.source!==geometry){
 const geo=geometry.clone()
 geo.boundingSphere=new T.Sphere(new T.Vector3(),125)
 geo.boundingBox=null
 state={geo,source:geometry}
 instances.set(owner,state)
 }
 const {geo}=state,src=geometry.attributes,dst=geo.attributes
 const reset=state.events!==s.breakage||time<state.time
 if(!reset&&state.done)return geo
 if(reset){
 for(const k of ['position','normal','color'])dst[k].array.set(src[k].array)
 }
 let active=false
 for(const e of s.breakage){
 const age=time-e.time
 if(age<0){active=true;continue}
 if(!reset&&state.time-e.time>=4&&!active)continue
 if(age<4)active=true
 // Apply the same displacement to coincident vertices along panel seams.
 if(e.rim?.length&&e.origin){
 const [x,y,z]=e.origin,r=e.radius
 const travel=smooth(age,0,.37)
 for(const id of e.rim){
 const band=sections[id]
 if(!band)continue
 for(const [a,b] of band.runs)for(let j=a;j<b;j++){
 vertex.fromBufferAttribute(src.position,j)
 const d=Math.hypot(vertex.x-x,vertex.y-y,vertex.z-z)
 const fold=travel*(1-smooth(d,r*.45,r*1.48))
 if(!fold)continue
 const crease=Math.sin(vertex.x*2.7+vertex.y*1.9+vertex.z*.71)
 const lip=fold*r*Math.max(0,crease)*smooth(d,r*.45,r*.8)
 if(band.kind==='deck')vertex.y+=lip*.61-fold*r*(.28+.09*crease)
 else vertex.z+=e.side*(lip*.64-fold*r*(.22+.12*crease))
 vertex.x+=Math.sign(vertex.x-x)*lip*.16
 dst.position.setXYZ(j,vertex.x,vertex.y,vertex.z)
 const shade=1-.73*fold
 dst.color.setXYZ(j,src.color.getX(j)*shade,src.color.getY(j)*shade,src.color.getZ(j)*shade)
 }
 }
 }
 for(const id of e.ids){
 const v=sections[id]
 if(!v||v.kind==='sternframe')continue
 const {kind,center,size,bounds}=v
 // A derrick carried away by its mast follows that mast's hinge,
 // including the delay and axis. An isolated boom can still fall alone.
 const mast=kind==='derrick'?e.ids.map(i=>sections[i]).find(q=>q.name==='mast '+v.name.split(' ')[1]):null
 const hinge=mast||v
 const seed=kind==='rudder'?.5:Math.sin(hinge.id*39.13),side=Math.sign(hinge.center.z)||e.side
 const u=Math.max(0,age-.16*(1+seed))
 const fall=smooth(u,0,1.3+.38*seed)
 const tall=tower.has(kind),fixed=heavy.has(kind)
 const plate=kind==='plate'||kind==='deck'
 const fly=!fixed&&!tall
 const stay=(kind==='fitting'||kind==='aerial')&&size.length()>12
 const gone=fly&&(u>2.6||plate&&u>.46||stay&&u>.29)
 pivot.copy(center);offset.set(0,0,0)
 if(kind==='rudder')pivot.set(s.type===2||isEscort(s)||s.type>=6?71:73,-3.82,0)
 let squash=1,angle=0
 axis.set(1,0,.24*seed).normalize()
 if(tall){
 pivot.copy(hinge.center);pivot.y=hinge.bounds.min.y
 if(kind==='derrick'&&!mast)pivot.x=Number(v.name.split(' ')[1])
 angle=side*(1.46+.16*seed)*fall
 offset.y=-.63*fall
 const perch=perches[s.type]?.[v.name]||perches[s.type]?.[kind]
 const under=perch?null:floorLeft(s,sections,hinge)
 if(under!=null)offset.y-=Math.max(0,hinge.bounds.min.y-under)*fall
 else if(perch){
 const rest=perch.find(([name])=>s.breakage.some(q=>q.ids.some(id=>sections[id]?.name===name)))?.[1]??bounds.min.y
 offset.y-=Math.max(0,bounds.min.y-rest)*fall
 }else if(kind==='funnel'&&s.bridgeDamage)offset.y-=Math.max(0,bounds.min.y-(s.type===1?10:12))*fall
 }else if(fixed){
 pivot.y=bounds.min.y
 squash=1-(kind==='house'?.68:.53)*fall
 angle=side*fall*(kind==='house'?.074:.48)
 if(kind==='house')offset.y=-Math.max(0,bounds.min.y-(s.type===1?7:9))*.66*fall
 }else{
 axis.set(.7,seed,.45).normalize()
 angle=u*(stay?.32:2.5+seed*3)
 offset.set(seed*3*u,(plate?1.2:3.4)*u-4.9*u*u,side*(3+seed)*u)
 }
 spin.setFromAxisAngle(axis,angle)
 for(const [a,b] of v.runs)for(let j=a;j<b;j++){
 if(gone){dst.position.setXYZ(j,0,0,0);continue}
 vertex.fromBufferAttribute(src.position,j).sub(pivot)
 if(fixed){
 vertex.y*=squash
 vertex.y+=fall*.27*Math.sin(vertex.x*1.87+vertex.z*.44)
 }
 vertex.applyQuaternion(spin).add(pivot).add(offset)
 dst.position.setXYZ(j,vertex.x,vertex.y,vertex.z)
 normal.fromBufferAttribute(src.normal,j).applyQuaternion(spin)
 dst.normal.setXYZ(j,normal.x,normal.y,normal.z)
 const shade=1-(fixed?.76:.53)*smooth(u,0,.58)
 dst.color.setXYZ(j,src.color.getX(j)*shade,src.color.getY(j)*shade,src.color.getZ(j)*shade)
 }
 }
 }
 for(const k of ['position','normal','color'])dst[k].needsUpdate=true
 state.time=time;state.events=s.breakage;state.done=!active
 return geo
}

// A hit on a moving assembly stays attached to its original triangle. Plate
// breaches keep their anchors on the rim even after the centre is torn away.
export function attached(geometry,mark){
 if(!mark.anchor)return mark
 const [face,a,b,c]=mark.anchor,p=geometry.attributes.position,i=face*3
 if(i<0||i+2>=p.count)return mark
 const x=a*p.getX(i)+b*p.getX(i+1)+c*p.getX(i+2)
 const y=a*p.getY(i)+b*p.getY(i+1)+c*p.getY(i+2)
 const z=a*p.getZ(i)+b*p.getZ(i+1)+c*p.getZ(i+2)
 if(x===0&&y===0&&z===0)return null
 return {...mark,x,y,z}
}

// Separate a lasting seat of fire from flying debris. Keep fixed and
// hinged structures tied to their deformed triangle, including after reload.
export function fireRoot(s,geometry,site){
 if(site.anchor){
 const layout=plan(s.type)
 const kind=layout.sections[layout.ids[site.anchor[0]]]?.kind
 if(heavy.has(kind)||tower.has(kind))return attached(geometry,site)
 }
 const x=T.MathUtils.clamp(site.x,-69,69)
 const deck=deckHeight(s.type,x)
 const rim=Math.max(.2,hullWidth(s.type,x)-.22)
 const z=T.MathUtils.clamp(site.z??site.side*rim,-rim,rim)
 const y=site.y>=deck-1?deck:site.y
 return {...site,x,y,z}
}

// Sustained heat can undermine the adjacent deck once per fire. The delay
// depends on the site and is reproducible after restoring a save.
export function weaken(s,time){
 if(!s.fires?.length||s.sunk!=null&&time-s.sunk>12)return false
 let failed=false
 for(let i=0;i<s.fires.length;i++){
 const site=s.fires[i]
 if((s.heated||0)&(1<<i))continue
 if(time-site.time<16+6*Math.sin(site.x*3.1+site.time))continue
 s.heated=(s.heated||0)|(1<<i)
 const deck=s.type===1?7:9
 if(site.y>deck+8||site.y<1)continue
 const affected=fracture(s,{...site,y:deck+.8,z:(site.z??site.side*6)*.72,r:4.15,time})
 if(affected.length)failed=true
 }
 return failed
}

// Saves name damaged parts by number. When the ship models change, replay the
// recorded hits against the new parts instead. Raise this with each rebuild.
export const hullRevision=2
export function refit(q){
 q.hulls=hullRevision
 if(!Array.isArray(q.ships))return
 for(const s of q.ships){
 if(!s||!s.breakage&&!s.scars&&!s.fires)continue
 const events=Array.isArray(s.breakage)?s.breakage:[]
 delete s.breakage
 for(const list of [s.scars,s.fires])if(Array.isArray(list))for(const m of list)if(m)delete m.anchor
 if(s.lossMark)delete s.lossMark.anchor
 if(!Number.isInteger(s.type)||s.type<0||s.type>=sizeOf.length)continue
 for(const e of events)if(Array.isArray(e?.origin)&&e.origin.every(Number.isFinite)&&Number.isFinite(e.radius)&&Number.isFinite(e.time))
 fracture(s,{x:e.origin[0],y:e.origin[1],z:e.origin[2],r:e.radius,side:e.side||1,time:e.time})
 }
 if(Array.isArray(q.wrecks))for(const w of q.wrecks)if(w?.breakage){
 const s=q.ships.find(s=>s?.sunk!=null&&s.sunk===w.time&&s.type===w.type)
 if(s?.breakage)w.breakage=s.breakage;else delete w.breakage
 }
}
