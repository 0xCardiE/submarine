declare const PLAYER_BUILD:boolean
// Each embedded exercise has its own disposable store, even for audio and
// graphics preferences. No trial can read or overwrite a player's save.
export const trial=typeof PLAYER_BUILD!=='undefined'&&PLAYER_BUILD?0:typeof location==='undefined'?0:Number(location.hash.match(/^#trial\/(\d+)$/)?.[1])||0
const memory=new Map<string,string>()
export const storage={
 getItem(k){return trial?memory.get(k)??null:window.localStorage.getItem(k)},
 setItem(k,v){if(trial)memory.set(k,String(v));else window.localStorage.setItem(k,v)}
}
