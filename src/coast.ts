// Both town foundations and the terrain use the same low-frequency relief.
// Fade rock detail near the strand to keep quays and streets level.
export function relief(x:number,z:number,h:number){
 if(h<=0)return Math.max(-2,h)
 const ridge=Math.sin(.034*x+.021*z)*Math.cos(.027*z-.012*x)
 const crag=Math.sin(.088*x-.071*z)+Math.cos(.049*x+.074*z)
 return h+(ridge+.25*crag)*Math.min(11,Math.max(0,h-8)*.098)
}
