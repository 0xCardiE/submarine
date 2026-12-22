import {isEscort} from './ships'
import {admit,pump} from './flood'
import {classes} from './ships'
import {clamp,rad} from './world'

// Record impact stations in model space. Old saves have no impact history.
export function fireSites(s){
 if(s.fires)return s.fires
 if(!s.burning)return []
 const mark=casualty(s)
 return [{...mark,y:Math.max(mark.y,s.type===1?7:9),time:s.ignition??mark.time}]
}
export function ignite(s,mark){
 const sites=s.fires??=fireSites(s)
 const old=sites.find(v=>Math.hypot(v.x-mark.x,v.y-mark.y,(v.z??v.side*6)-(mark.z??mark.side*6))<6)
 if(!old&&sites.length<8)s.fires=[...sites,{...mark}]
 s.burning=true
 s.ignition??=mark.time
}
export function scar(s,x,z,gun,time,local=null,rng=Math.random){
 const a=s.course*rad,scale=classes[s.type].span
 const along=-((x-s.x)*Math.sin(a)+(z-s.z)*Math.cos(a))/scale
 const side=Math.sign(local?.z??(-(x-s.x)*Math.cos(a)+(z-s.z)*Math.sin(a)))||1
 // Preserve the original breach when adding marks to an old saved wreck.
 if(s.sunk!=null){
 s.lossMark??={...casualty(s)}
 s.lossCount??=s.scars?.length||0
 }
 s.fires??=fireSites(s)
 const mark={anchor:local?.anchor,x:local?.x??clamp(along,-66,66),y:local?.y??(gun?4.7:1.2),z:local?.z??side*classes[s.type].beam*.9,
 r:gun?1.9+rng()*1.25:5.7,side,time}
 s.scars=[...(s.scars||[]).slice(-15),mark]
 const machinery=Math.abs(mark.x-([10,51,14,10,47,8,4,8,5,10][s.type]))<13
 const oil=s.type===1&&Math.abs(mark.x)<42
 const chance=(oil?.67:machinery?.44:Math.abs(mark.x)>53?.055:mark.y>9?.14:.23)*(gun?1:1.4)
 if(rng()<chance)ignite(s,gun?mark:{...mark,y:s.type===1?7:9})
 return mark
}
export function casualty(s){
 const hit=s.lossMark??s.scars?.at(-1)
 return hit||{x:[-27,-15,-28,-20,-34,-36,-24,-35,-30,-20][s.type],y:3,r:4,side:-1,time:s.sunk??s.flash}
}
const ease=(x,a,b)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)}
export function flooding(s,f){
 const hit=casualty(s),bias=Math.sin((s.seed??s.i??0)*17.31+s.type)
 const c=s.control
 const trim=c?.trim||0,heel=c?.list||0
 const stern=Math.abs(trim)>.045?trim<0:hit.x>12,side=Math.abs(heel)>.025?Math.sign(heel):hit.side
 const capsize=Math.abs(heel)>.18&&Math.abs(trim)<.075||Math.abs(hit.x)<18&&Math.abs(trim)<.045&&(isEscort(s)||bias>.14)
 const early=ease(f,0,.36),late=ease(f,.16,.78),slide=ease(f,.60,.965)
 const list=capsize?1.31:.33+.12*bias+Math.min(.24,Math.abs(heel))
 const pitch=(stern?-1:1)*(.081*early+(capsize?.19:.68+.13*bias)*late+.22*slide)
 const roll=side*(list*(.41*early+.59*late)+.12*slide)
 const drop=4.2*early+(capsize?11:16)*late+85*slide
 return {pitch,roll,drop}
}

// Persistent damage control on surface ships. Breaches compete with fire
// for the same repair capacity. All rates are per simulation second.
export function breachShip(s,mark){
 const c=s.control??={leak:0,water:0,work:0,patch:0,side:mark.side}
 // A high strike can start a fire but only a low opening admits water.
 const opening=clamp((mark.r+.7-mark.y)/mark.r,0,1)
 const leak=opening*(mark.r/5.7)**2
 if(leak>0){
 if(leak>=c.leak*.5)c.side=mark.side
 admit(c,mark,leak)
 c.leak+=leak
 }
 c.patch=Math.min(.75,c.patch+.23+leak*.28)
 c.ready=mark.time+8
}

export function damageStatus(s){
 const c=s.control
 if(!c)return s.burning?'Fire':'Damage'
 if(c.leak>.01)return s.burning?'Fire + flooding':'Flooding'
 if(s.burning)return 'Fire'
 if(c.water>0)return 'Pumping'
 return c.patch>0?'Repairs':'Stabilized'
}

export function controlDamage(s,time,dt){
 if(s.sunk!==null||s.hp<=0)return
 if(!s.control){
 if(!s.scars?.length&&!s.burning)return
 for(const m of s.scars||[])breachShip(s,m)
 if(!s.control)breachShip(s,casualty(s))
 }
 const c=s.control
 if(!c.leak&&!c.water&&!s.burning&&!c.patch)return
 const max=s.maxHp||classes[s.type].hp
 const crew=(time>=c.ready?1:0)*(s.aidUntil>time?1.18:1)*(.36+.64*s.hp/max)*(s.bridgeDamage?.75:1)
 const sites=fireSites(s)
 const pumps=crew*(sites.length&&c.leak?.58:1)
 pump(s,c,dt,pumps)
 let heat=0
 if(sites.length){
 c.work+=dt*crew*(c.leak?.42:1)
 spread(s,sites,time)
 const effort=17+(s.type===1?10:0)
 const left=clamp(1-c.work/effort,0,1)
 heat=sites.length-1+Math.min(1,left*3)
 if(!left){
 s.fires=sites.slice(1);s.heated=(s.heated||0)>>>1;c.work=0
 s.burning=!!s.fires.length
 if(!s.burning)delete s.ignition
 }
 }
 if(c.leak||c.water||heat){
 const loss=.029*c.leak+.065*c.water+.027*heat*(s.type===1?1.42:1)
 s.hp=c.water>=1?0:Math.max(0,s.hp-dt*loss)
 }else if(c.patch>0){
 // Temporary plates recover a fraction of lost strength, never rebuild
 // broken assemblies or refill the hull to factory condition.
 const gain=Math.min(c.patch,dt*crew*.034,Math.max(0,max*.90-s.hp))
 s.hp+=gain;c.patch=s.hp>=max*.90?0:c.patch-gain
 }
}

// A crew can cool the first seat. Unattended fires can reach a nearby
// breached compartment or ignite a fuel tank. One flashover per hull.
function spread(s,sites,time){
 if(s.secondary||sites.length>=3)return
 for(const [i,m] of sites.entries()){
 const oil=s.type===1&&Math.abs(m.x)<42
 const hot=Math.abs(m.x-[10,51,14,10,47,8,4,8,5,10][s.type])<12
 const next=s.scars?.find(v=>Math.abs(v.x-m.x)>7&&Math.abs(v.x-m.x)<22&&
 !sites.some(a=>Math.abs(a.x-v.x)<6))
 if(!oil&&!hot&&!next)continue
 if(time-m.time<(oil?17:hot?22:26)||(!i&&s.control.work>(oil?12:9)))continue
 const x=next?.x??m.x+(m.x>0?-10:10)
 const burst={x,y:s.type===1?7:9,z:next?.z??m.side*3,side:next?.side??m.side,r:oil?4.6:3.3,time}
 s.secondary=burst
 ignite(s,burst)
 s.hp=Math.max(0,s.hp-(oil?1.35:.65))
 return
 }
}
