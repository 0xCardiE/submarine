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
 if(s.sunk!==null){
 s.lossMark??={...casualty(s)}
 s.lossCount??=s.scars?.length||0
 }
 s.fires??=fireSites(s)
 const mark={anchor:local?.anchor,x:local?.x??clamp(along,-66,66),y:local?.y??(gun?4.7:1.2),z:local?.z??side*classes[s.type].beam*.9,
 r:gun?1.9+rng()*1.25:5.7,side,time}
 s.scars=[...(s.scars||[]).slice(-15),mark]
 const machinery=Math.abs(mark.x-([10,51,14,10,47,8][s.type]))<13
 const oil=s.type===1&&Math.abs(mark.x)<42
 const chance=(oil?.67:machinery?.44:Math.abs(mark.x)>53?.055:mark.y>9?.14:.23)*(gun?1:1.4)
 if(rng()<chance)ignite(s,gun?mark:{...mark,y:s.type===1?7:9})
 return mark
}
export function casualty(s){
 const hit=s.lossMark??s.scars?.at(-1)
 return hit||{x:[-27,-15,-28,-20,-34,-36][s.type],y:3,r:4,side:-1,time:s.sunk??s.flash}
}
const ease=(x,a,b)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)}
export function flooding(s,f){
 const hit=casualty(s),bias=Math.sin((s.seed??s.i??0)*17.31+s.type)
 const stern=hit.x>12,side=hit.side
 const capsize=Math.abs(hit.x)<18&&(s.type===3||bias>.14)
 const early=ease(f,0,.36),late=ease(f,.16,.78),slide=ease(f,.60,.965)
 const list=capsize?1.31:.33+.12*bias
 const pitch=(stern?-1:1)*(.081*early+(capsize?.19:.68+.13*bias)*late+.22*slide)
 const roll=side*(list*(.41*early+.59*late)+.12*slide)
 const drop=4.2*early+(capsize?11:16)*late+85*slide
 return {pitch,roll,drop}
}
