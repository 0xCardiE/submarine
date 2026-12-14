const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{let b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:980,height:700}});p.setDefaultTimeout(28000)
p.on('pageerror',console.error)
await p.addInitScript(()=>{
const decoded=new WeakSet();const decode=AudioContext.prototype.decodeAudioData;AudioContext.prototype.decodeAudioData=async function(...args){const result=await decode.apply(this,args);decoded.add(result);return result};window.voiceCount=0; const play=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){if(decoded.has(this.buffer))window.voiceCount++;return play.apply(this,args)}
const original=AudioNode.prototype.connect
AudioNode.prototype.connect=function(destination,...args){
 if(destination===this.context.destination&&!window.meter){
 window.meter=this.context.createAnalyser()
 original.call(this,window.meter)
 }
 return original.call(this,destination,...args)
}
})
await p.goto('http://localhost:3000');let wait=ms=>p.waitForTimeout(ms),click=async id=>p.locator('#'+id).click()
await click('encounter');await click('training');await click('stations');await click('engine')
let level=async()=>p.evaluate(()=>{let a=new Float32Array(window.meter.fftSize);window.meter.getFloatTimeDomainData(a);return Math.max(...a.map(Math.abs))})
await click('deep');await wait(300);let down=await level()
await click('surface');await wait(300);let up=await level()
await click('full');await wait(1100);let run=await level()
await click('audio');await wait(900);let muted=await level()
const voices=await p.evaluate(()=>window.voiceCount);console.log({voices,down,up,run,muted});assert(voices>0&&down>.01&&up>.01&&run>.01&&muted<.001)
}finally{await b.close()}})()
