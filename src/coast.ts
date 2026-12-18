// Both town foundations and the terrain use the same low-frequency relief.
// Fade rock detail near the strand to keep quays and streets level.
export function relief(x:number,z:number,h:number){
 if(h<=0)return Math.max(-2,h)
 const ridge=Math.sin(.034*x+.021*z)*Math.cos(.027*z-.012*x)
 const crag=Math.sin(.088*x-.071*z)+Math.cos(.049*x+.074*z)
 // Offset bedding planes along the folds, then erode the exposed ridges.
 const bedding=h*.068+.0038*x+.005*z+.29*ridge
 const face=Math.tanh(2.6*Math.sin(bedding*6.283))
 const outcrop=Math.max(0,.66*Math.sin(.014*x+.007*z)+.47*Math.cos(.009*z-.008*x)+.12)
 const fade=Math.min(1,Math.max(0,(h-18)/58))
 return h+(ridge+.25*crag)*Math.min(11,Math.max(0,h-8)*.098)+fade*(face*2.35+outcrop*(6+4*crag))
}
