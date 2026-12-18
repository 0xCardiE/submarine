import {classes} from './ships'
import {clamp,rad} from './world'

// Record impact stations in model space. Old saves have no impact history.
export function scar(s,x,z,gun,time){
 const a=s.course*rad,scale=classes[s.type].span
 const along=-((x-s.x)*Math.sin(a)+(z-s.z)*Math.cos(a))/scale
 const side=Math.sign(-(x-s.x)*Math.cos(a)+(z-s.z)*Math.sin(a))||1
 s.scars=[...(s.scars||[]).slice(-3),{x:clamp(along,-66,66),y:gun?4.7:1.2,r:gun?2.45:5.7,side,time}]
}
export function casualty(s){
 const hit=s.scars?.at(-1)
 return hit||{x:[-27,-15,-28,-20,-34,-36][s.type],y:3,r:4,side:-1,time:s.sunk??s.flash}
}
const ease=(x,a,b)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)}
export function flooding(s,f){
 const hit=casualty(s),bias=Math.sin((s.seed??s.i)*17.31+s.type)
 const stern=hit.x>12,side=hit.side
 const capsize=Math.abs(hit.x)<18&&(s.type===3||bias>.14)
 const early=ease(f,0,.36),late=ease(f,.16,.78),slide=ease(f,.60,.965)
 const list=capsize?1.31:.33+.12*bias
 const pitch=(stern?-1:1)*(.081*early+(capsize?.19:.68+.13*bias)*late+.22*slide)
 const roll=side*(list*(.41*early+.59*late)+.12*slide)
 const drop=4.2*early+(capsize?11:16)*late+85*slide
 return {pitch,roll,drop}
}
