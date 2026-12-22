const {chromium}=require('playwright'),assert=require('node:assert/strict')
const code=require('esbuild').buildSync({stdin:{contents:`
import {startSound,soundEvent} from './sound'
window.sample=async()=>{
 window.AudioContext=class extends OfflineAudioContext{
 constructor(){super(2,44100*6,44100);window.ctx=this}
 }
 startSound()
 soundEvent('deck')
 const ctx=window.ctx
 const pause=ctx.suspend(1.55)
 const result=ctx.startRendering()
 await pause
 soundEvent('shell',398,.09)
 soundEvent('collapse',398,.09,['plate','mast','house'])
 await ctx.resume()
 const buffer=await result
 const out=new Int16Array(buffer.length*2)
 for(let i=0;i<2;i++){
 const arr=buffer.getChannelData(i)
 for(let j=0;j<arr.length;j++)out[2*j+i]=Math.round(32767*Math.min(1,Math.max(-1,arr[j])))
 }
 let raw=''
 const bytes=new Uint8Array(out.buffer)
 for(let j=0;j<bytes.length;j+=8192)raw+=String.fromCharCode(...bytes.subarray(j,j+8192))
 return btoa(raw)
}`,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
 try{
 const p=await b.newPage()
 await p.addScriptTag({content:code})
 const data=Buffer.from(await p.evaluate(()=>window.sample()),'base64')
 const pcm=new Int16Array(data.buffer,data.byteOffset,data.length/2)
 const rms=(a,b)=>{const block=pcm.slice(a*88200,b*88200);return Math.sqrt(block.reduce((s,x)=>s+x*x,0)/block.length)/32768}
 console.log('Muzzle, pause, impact, collapse, tail',rms(0,.15),rms(1.43,1.54),rms(2.72,2.92),rms(4.1,4.35),rms(5.5,6))
 assert(rms(2.72,2.92)>rms(1.43,1.54)*2&&rms(4.1,4.35)>rms(5.5,6)*2)
 if(process.argv[2])require('node:fs').writeFileSync(process.argv[2],data)
 }finally{await b.close()}
})()
