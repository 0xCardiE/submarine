import {storage as localStorage} from './sandbox'
import {hydro} from './patrol'
let nextScrew=0,nextFly=0
import {dist,ports} from './world'
import effects from './effects.json'
import {duration} from './encounter'
import clips from './voices.json'
import {conditions} from './conditions'
let ambience,ac,bus,motor,gain,rumble,water,rainBus,nextWave=0,nextRain=0
// Fresh, overlapping stereo breakers with independent swells, spray and rain.
function wash(output,now,dur,cut,volume,pan,drizzle=false){
 const src=ac.createBufferSource(),buf=ac.createBuffer(1,Math.ceil(ac.sampleRate*dur),ac.sampleRate),d=buf.getChannelData(0)
 let drop=0
 for(let i=0;i<d.length;i++){
 if(drizzle){drop*=.96;if(Math.random()<.028)drop=Math.random()}
 d[i]=(Math.random()*2-1)*(drizzle?.23+drop:1)
 }
 src.buffer=buf
 const f=ac.createBiquadFilter(),v=ac.createGain(),lr=ac.createStereoPanner()
 lr.pan.value=pan;f.frequency.setValueAtTime(cut*.6,now);f.frequency.linearRampToValueAtTime(cut,now+dur*.36);f.frequency.exponentialRampToValueAtTime(cut*.42,now+dur)
 v.gain.setValueAtTime(0,now);v.gain.linearRampToValueAtTime(volume,now+dur*(.17+.24*Math.random()));v.gain.linearRampToValueAtTime(0,now+dur)
 src.connect(f);f.connect(v);v.connect(lr);lr.connect(output);src.start(now)
}
export let audible=true
export function startSound(){
 if(ac){ac.resume();return}
 ac=new AudioContext()
 for(const [name,base64] of Object.entries(effects)){
 const bytes=Uint8Array.from(atob(base64),s=>s.charCodeAt(0))
 sounds.set(name,ac.decodeAudioData(bytes.buffer).catch(()=>null))
 }
 bus=ac.createGain();bus.gain.value=audible?.55:0;const limiter=ac.createDynamicsCompressor()
 limiter.threshold.value=-14;limiter.knee.value=12;limiter.ratio.value=5
 bus.connect(limiter);limiter.connect(ac.destination)
 ambience=ac.createGain();filter=ac.createBiquadFilter();filter.frequency.value=12000
 ambience.connect(filter);filter.connect(bus)
 scoreBus=ac.createGain();scoreBus.gain.value=0;scoreBus.connect(bus)
 motor=ac.createBufferSource()
 const engine=ac.createBuffer(1,ac.sampleRate*6,ac.sampleRate),arr=engine.getChannelData(0)
 let bass=0,rough=0
 for(let i=0;i<arr.length;i++){
 const t=i/ac.sampleRate,pulse=(t*12+.037*Math.sin(t*7.33))%1
 const weight=(.62+.38*Math.cos(2*Math.PI*3*t))*(.2+.8*Math.exp(-pulse*5))
 rough=rough*.88+.12*(Math.random()*2-1);bass=bass*.991+rough*.009
 arr[i]=bass*3+weight*(rough*.42+.47*Math.sin(t*301.593)+.16*Math.sin(t*502.655))
 }
 motor.buffer=engine;motor.loop=true;gain=ac.createGain();gain.gain.value=0;motor.connect(gain);gain.connect(ambience);motor.start()
 room=ac.createConvolver()
 const ir=ac.createBuffer(2,ac.sampleRate*1.6,ac.sampleRate)
 for(let channel=0;channel<2;channel++){
 const d=ir.getChannelData(channel)
 for(let j=1300;j<d.length;j++)d[j]=(Math.random()*2-1)*Math.exp(-7*j/d.length)
 }
 room.buffer=ir;const wet=ac.createGain();bedWet=wet;wet.gain.value=.18;room.connect(wet);wet.connect(filter)
 let buf=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=buf.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 rumble=buf
 water=ac.createGain();rainBus=ac.createGain()
 water.connect(ambience);rainBus.connect(ambience)
}
export function mute(){startSound();audible=!audible;if(!audible)stopVoice();bus.gain.setTargetAtTime(audible?.55:0,ac.currentTime,.04)}
export function mix(p,playing,station='view'){
 if(!ac)return
 let now=ac.currentTime,under=p.depth>.1,throttle=Math.abs(p.speed)/15
 motor.playbackRate.setTargetAtTime((under?.68:.87)+throttle*.75+.014*Math.sin(now*3),now,.07)
 const vibration=Math.max(...(p.systems?.loss.slice(0,4)||[0]))*.002*throttle
 gain.gain.setTargetAtTime(playing?(.13+throttle*.53+vibration*Math.sin(now*13)+(p.systems?.pumps?.12:0))*(under?.58:1):0,now,.08)
 const {rain,storm}=conditions(p)
 soundscape(p,station,now,playing,storm)
 water.gain.setTargetAtTime(playing?(under?p.depth>12?.11:.35:1)*(.73+.52*storm):0,now,.08)
 rainBus.gain.setTargetAtTime(playing&&p.depth<=12?rain*(under?.13:.62):0,now,.15)
 if(!playing)return
 if(station==='sound'&&now>nextScrew){
 const q=hydro(p)[0]
 nextScrew=now+.2
 if(q?.signal>.04){
 const pan=Math.max(-1,Math.min(1,q.offset/12))
 nextScrew=now+signature(q.s,'hydro',0,pan,q.signal)
 }
 }
 if((p.raid||p.war?.planes?.length)&&now>nextFly){
 nextFly=now+.29
 const heard=[...(p.raid?.planes||[]),...(p.war?.planes||[])].map(q=>({q,d:Math.hypot(dist(p,q),q.y)})).filter(v=>v.d<2350).sort((a,b)=>a.d-b.d).slice(0,2)
 for(const {q,d} of heard){
 const amp=Math.pow(1-d/2350,1.6)*1.5*(under?.2:1),ang=q.heading*Math.PI/180
 const pass=Math.tanh(((q.x-p.x)*Math.sin(ang)+(q.z-p.z)*Math.cos(ang))/260)
 // A falling aircraft screams as it gathers speed.
 detail('plane',0,bearingPan(p,q),amp,0,(q.kind==='torpedo'?1.17:q.kind?1:1.3)*(1-pass*.19)*(q.state==='falling'?1.25+Math.min(.7,(q.fall||0)*.16):q.leg==='fall'?1.45:1))
 }
 }

 if(Math.abs(p.speed)>.3&&now>=nextProp){
 nextProp=now+(detail('screw',0,0,Math.min(.74,Math.abs(p.speed)/20),3,.62+Math.abs(p.speed)*.063,p.flood?.[4]>10)??.5)
 }
 if(!under&&storm>.24&&now>nextWind){detail('wind',0,Math.sin(now),storm);nextWind=now+2.3}
 if(station==='scope'){
 if(previous!=='scope')detail('scope')
 else if(Math.abs(p.bearing-priorAngle)>.25&&now>nextGear){detail('rotate');nextGear=now+.24}
 priorAngle=p.bearing
 }
 previous=station
 mechanical(p,now)
 quayside(p,now)
 if(now>nextCreak){
 const side=Math.random()-.5
 const pitch=230+Math.random()*180
 for(let j=0;j<6;j++)layer(pitch*(1-.027*j),24,.56,.035,.43,j*.075,side)
 layer(102,6,.83,.08,.91,.2,side)
 nextCreak=now+3+Math.random()*11
 }
 if(!under&&now>=nextSpray&&Math.abs(p.speed)>1){
 const side=Math.random()>.5?.82:-.82
 wash(water,now,1.8+storm,2900,.05+.18*throttle,side)
 layer(210,.85,.7,.13,1.35,0,side)
 nextSpray=now+.9+Math.random()*1.7
 }
 if(now>=nextWave){
 let length=2.7+Math.random()*3,pan=Math.random()*1.5-.75
 wash(water,now,length,240+Math.random()*380,.34+storm*.12,pan)
 wash(water,now+.25,length*.76,1200+Math.random()*2000,.075+Math.random()*.058,-pan)
 nextWave=now+length*(.38+.23*Math.random())
 }
 if(rain>.01&&now>=nextRain){
 for(let side of [-.65,.65])wash(rainBus,now,3.8,7300,.17,side,true)
 nextRain=now+1.5
 }
}
let room,nextField=0,nextFire=0,nextCreak=0,nextSpray=0
// From a fresh region of the noise bed, excite a resonant cavity with a short transient.
function layer(hz,q,level,attack,decay,delay=0,pan=0,bend=1){
 if(!ac||!audible)return
 const start=ac.currentTime+delay,src=ac.createBufferSource(),filter=ac.createBiquadFilter(),amp=ac.createGain(),lr=ac.createStereoPanner()
 src.buffer=rumble;src.loop=true;src.playbackRate.value=.945+Math.random()*.11
 filter.type='bandpass';filter.frequency.value=hz*(.96+.08*Math.random());filter.Q.value=q
 if(bend!==1){
 const pitch=filter.frequency.value
 filter.frequency.setValueAtTime(pitch,start)
 filter.frequency.exponentialRampToValueAtTime(pitch*1.12,start+attack)
 filter.frequency.exponentialRampToValueAtTime(pitch*bend,start+attack+decay*.78)
 }
 amp.gain.setValueAtTime(0,start);amp.gain.linearRampToValueAtTime(level,start+attack);amp.gain.exponentialRampToValueAtTime(.00001,start+attack+decay)
 lr.pan.value=pan;src.connect(filter);filter.connect(amp);amp.connect(lr);lr.connect(ambience);lr.connect(room)
 src.start(start,Math.random()*3.8);src.stop(start+attack+decay+.01)
}
export function cue(from=490,to=320,dur=.17,loud=.17,noise=false){
 if(noise){layer(from,.72,loud,.025,dur);layer(to,1.2,loud*1.3,.14,dur*1.13);return}
 layer(1400,2,.19,.003,.075);layer(380,3,.41,.005,.14,.026)
}
const sounds=new Map()
let changing,depthRevision=0
async function playEffect(name:keyof typeof effects,level:number){
 if(!ac||!audible)return
 const depth=name!=='launch',revision=depth?++depthRevision:0
 const buffer=await sounds.get(name)
 if(!buffer||!audible||(depth&&revision!==depthRevision))return
 const now=ac.currentTime
 if(depth&&changing){
 const {node,volume}=changing
 volume.gain.setTargetAtTime(0,now,.045)
 node.stop(now+.24)
 }
 const node=ac.createBufferSource(),volume=ac.createGain()
 node.buffer=buffer;node.playbackRate.value=.965+Math.random()*.07
 volume.gain.value=level;node.connect(volume);volume.connect(bus)
 if(depth)changing={node,volume}
 node.onended=()=>{
 if(changing?.node===node)changing=null
 volume.disconnect()
 }
 node.start()
}
export function depthSound(down){
 detail('vent',0,down?-.24:.24,.63)
 playEffect(down?'dive':'rise',.76)
}
export function breach(){playEffect('breach',.88)}
export function boom(){soundEvent('hit')}
// A short, inharmonic resonance makes steel distinguishable from the
// filtered noise of the gun report. Schedule on the audio clock.
function ringSteel(hz,level,delay,decay,pan){
 if(!ac||!audible)return
 const start=ac.currentTime+delay,lr=ac.createStereoPanner()
 lr.pan.value=pan;lr.connect(ambience);lr.connect(room)
 for(const ratio of [1,1.53,2.71,4.23]){
 const tone=ac.createOscillator(),amp=ac.createGain()
 const life=decay/Math.sqrt(ratio)
 tone.frequency.setValueAtTime(hz*ratio,start)
 tone.frequency.exponentialRampToValueAtTime(hz*ratio*.93,start+life)
 amp.gain.setValueAtTime(.00001,start)
 amp.gain.linearRampToValueAtTime(level/ratio,start+.004)
 amp.gain.exponentialRampToValueAtTime(.00001,start+life)
 tone.connect(amp);amp.connect(lr);tone.start(start);tone.stop(start+life+.01)
 }
}
export function soundEvent(kind,d=0,pan=0,parts:string[]=[]){
 if(!ac||!audible)return
 const a=1/(1+d/1600),lag=travel(d)
 const place=offset=>Math.max(-1,Math.min(1,pan+offset*(1-Math.abs(pan))))
 if(kind==='ping'){
 ringSteel(840,.065*a,0,.92,pan)
 ringSteel(835,.019*a,.31,1.35,pan)
 return
 }
 if(kind==='burst'||kind==='aa'){
 // Six rounds of a heavy machine gun.
 const own=kind==='aa',edge=a/(1+d/900)
 for(let i=0;i<6;i++){
 const at=lag+i*.075+Math.random()*.012
 layer(own?1450:1900,.8,(own?.75:.95)*edge,.001,.07,at,pan)
 layer(own?210:260,.9,1.5*edge,.002,.12,at,pan)
 }
 return
 }
 const strike=lag
 if(kind==='charge'||kind==='torpedo'||kind==='storm'||kind==='fire'){
 detail(kind,d,pan,1,0,1,false,lag);return
 }
 if(kind==='splash')detail('surf',d,pan,1,0,1,false,lag)
 if(kind==='collision'){
 detail('scrape',d,pan,1,0,1,false,lag)
 layer(82,1.3,7*a,.01,1.8,lag,pan,.51)
 layer(483,2,2.4*a,.015,.96,lag+.04,pan,.35)
 ringSteel(142,.27*a,lag+.03,2,pan)
 layer(1060,12,1.9*a,.13,1.25,lag+.04,pan,.38)
 return
 }
 if(kind==='flak'){
 const pitch=.93+.14*Math.random(),b=1/(1+d/260)
 layer(2900*pitch,.7,1.05*b,.001,.055,lag,pan,.42);layer(640*pitch,.7,1.9*b,.001,.1,lag,pan,.4)
 layer(150*pitch,.8,3.1*b,.003,.17,lag+.004,pan,.42);layer(1900,6,.3*b,.002,.05,lag+.06,pan)
 return
 }
 if(kind==='strikes'){layer(3300,9,.5,.001,.09,.05,pan,.5);layer(1250,7,.5,.001,.12,.06,pan,.45);return}
 if(kind==='whistle'){sweep(1850,620,2.7,.028*a,lag,pan);return}
 if(kind==='shell'){
 // The pressure front arrives first. Air absorbs the sharp edge at range.
 const pitch=.91+.18*Math.random(),edge=a/(1+d/680)
 layer(3250*pitch,.57,1.55*edge,.001,.16,strike,pan,.41)
 layer(815*pitch,.46,2.38*a,.003,.54,strike+.003,pan,.34)
 // Broad mid-bass keeps the blast audible on small speakers.
 layer(235*pitch,.63,4.4*a,.009,1.37,strike+.006,pan,.39)
 layer(101*pitch,.78,7.6*a,.016,2.13,strike+.011,pan,.48)
 layer(57*pitch,1.1,6.8*a,.042,3.18,strike+.025,pan*.73,.62)
 // Delayed buckling and scattered fragments behind the blast.
 ringSteel(151*pitch,.065*a,strike+.091,.85,pan)
 for(let i=0;i<4;i++){
 const offset=Math.random()-.5
 layer(950+Math.random()*2400,2.4,.51*edge,.003,.33,strike+.09+i*.084+.05*Math.random(),place(offset*.4),.46)
 }
 // Rolling reflections spread outward from the hit.
 for(let i=0;i<4;i++){
 const at=strike+.105+lag*.075+i*.126+.038*Math.random()
 layer((330-i*54)*pitch,.58,(2.25-i*.36)*a,.038,2.19,at,place(i%2?.38:-.38),.44)
 }
 return
 }
 if(kind==='collapse'){
 const tall=parts.some(k=>['mast','funnel','derrick'].includes(k))
 const heavy=tall||parts.some(k=>['mount','house','hatch'].includes(k))
 const delay=strike+.075,landing=delay+(tall?1.32:heavy?.89:.39)
 if(heavy){
 layer(tall?690:338,13,2.8*a,.07,1.36,delay,pan,.32)
 layer(178,4,3.3*a,.16,1.35,delay+.04,pan,.48)
 layer(1510,7,1.2*a,.02,.72,delay+.21,pan,.49)
 layer(96,.84,5.4*a,.008,1.32,landing,pan)
 ringSteel(tall?174:236,.19*a,landing,1.83,pan)
 }
 const count=heavy?8:4
 for(let j=0;j<count;j++){
 const at=delay+.08+j*(heavy?.16:.085)+Math.random()*.07
 const side=place((Math.random()-.5)*.49)
 layer(1400+Math.random()*3100,6.4,.84*a,.001,.31,at,side,.67)
 if(j%3===0)ringSteel(780+Math.random()*960,.067*a,at,.91,side)
 }
 if(tall||parts.includes('boat')||parts.includes('plate')){
 layer(387,.61,1.62*a,.04,.86,landing+.14,pan)
 layer(1950,.74,.65*a,.11,1.12,landing+.23,pan)
 }
 return
 }
 if(kind==='hit'||kind==='deck'){
 const b=kind==='deck'
 layer(b?1700:640,.54,a*2.35,.002,.37,lag,pan)
 layer(104,.9,6*a,.007,1.65,lag,pan);layer(54,1.4,8*a,.042,3.6,lag,pan*.59)
 for(let i=0;i<5;i++)layer(110+i*65,.65,1.45*a,.03,1.65,lag+.1+i*.089,place(i%2?.53:-.53))
 if(b){
 if(!d){
 layer(68,.66,5.4,.009,1.57,.013,0,.48)
 layer(240,3,1.93,.031,.61,.094,-.17,.43)
 ringSteel(1120,.042,1.17,.46,.66)
 // Breech slide, brass bouncing starboard, ram and locking block.
 layer(790,2,.74,.02,.28,.29,-.16,.44)
 for(const [delay,gain] of [[1.17,.72],[1.37,.32],[1.55,.13]]){
 layer(2470,32,gain,.002,.28,delay,.67)
 layer(4160,19,gain*.51,.002,.16,delay,.64)
 }
 layer(340,1.6,.68,.11,.44,2.45,.21,1.9)
 layer(860,4,.79,.002,.18,3.22,-.13)
 layer(195,2,1.6,.002,.28,3.39,-.08)
 }
 // A short crack, the deck vibrating, then a soft rolling echo.
 layer(3500,.8,.82*a,.001,.12,lag,pan)
 layer(73,1.6,3.8*a,.008,.53,lag+.018,pan)
 layer(315,1.1,.94*a,.045,1.05,lag+.26,place(-.46))
 layer(188,1.3,1.18*a,.065,1.43,lag+.47,place(.54))
 layer(2270,8,.63*a,.003,.38,lag+.32,pan);layer(460,4,1.1*a,.003,.26,lag+.54,pan)}
 return
 }
 if(kind==='dud'){layer(240,9,1.8*a,.007,.73,lag,pan);layer(900,.8,.58*a,.03,.35,lag,pan);return}
 if(kind==='launch'){
 playEffect('launch',1.18)
 return
 }
 layer(340,.58,1.55*a,.073,1.6,lag,pan);layer(2350,.55,.57*a,.23,2.6,lag+.2,pan)
 for(let i=0;i<12;i++)layer(480+Math.random()*1300,1.1,.29*a,.025,.32,lag+.45+Math.random()*1.25,place(Math.random()-.5))
}

let voiceOn=true,voiceTime=0,nextBeat=0
export function voice(enabled?:boolean){
 if(enabled!==undefined)voiceOn=enabled
 if(!voiceOn)stopVoice()
 return voiceOn
}
let active,revision=0
const decoded=new Map<string,Promise<AudioBuffer>>()
function stopVoice(){
 revision++;active?.stop();active=null;voiceTime=0
 if(ac)ambience.gain.setTargetAtTime(1,ac.currentTime,.12)
}
let nextDistantVoice=0
export async function reply(text,range=0){
 const distant=['Help! Over here!','Over here!','Help us!'].includes(text)
 const urgent=['Depth charges!','Collision warning!','Incoming!','We have been spotted!','Damage reported!'].includes(text)
 if(!ac||!audible||!voiceOn||!clips[text]||(!urgent&&ac.currentTime<voiceTime))return
 if(distant&&ac.currentTime<nextDistantVoice)return
 const id=++revision
 voiceTime=ac.currentTime+1.35
 try{
 if(!decoded.has(text))decoded.set(text,ac.decodeAudioData(Uint8Array.from(atob(clips[text]),s=>s.charCodeAt(0)).buffer))
 const buf=await decoded.get(text)
 if(id!==revision)return
 active?.stop()
 const src=active=ac.createBufferSource(),g=ac.createGain()
 src.buffer=buf
 if(distant){
 // Real seconds keep fast-forward quiet. Crew messages can interrupt.
 nextDistantVoice=ac.currentTime+55
 voiceTime=0
 const fade=Math.max(0,1-range/450)
 g.gain.value=.085*fade
 const filter=ac.createBiquadFilter()
 filter.type='lowpass';filter.frequency.value=950+850*fade
 src.connect(filter);filter.connect(g)
 }else{
 voiceTime=ac.currentTime+buf.duration+.12
 ambience.gain.setTargetAtTime(.42,ac.currentTime,.04)
 g.gain.value=.93;src.connect(g)
 }
 g.connect(bus)
 const send=ac.createGain();send.gain.value=.18;g.connect(send);send.connect(room)
 src.onended=()=>{g.disconnect();send.disconnect();if(active===src){active=null;ambience.gain.setTargetAtTime(1,ac.currentTime,.22)}}
 src.start()
 }catch{decoded.delete(text)}
}
// Trigger from patrol time, so loading a save resumes at the current stage.
const lastStage=new WeakMap()
function strain(s,progress,gain,pan){
 const stage=[0,.09,.19,.28,.39,.5,.61,.69,.75,.81,.86,.92].findLastIndex(k=>progress>=k)
 if(stage<0||progress>=1||lastStage.get(s)===stage)return
 lastStage.set(s,stage)
 const force=gain*(.65+progress)
 if([2,5,8,11].includes(stage))detail('sink',0,pan,force)
 if(stage<10){
 const pitch=[197,263,178,225][stage%4]
 for(const ratio of [1,1.51,2.04,3.83]){
 layer(pitch*ratio,39,force*2.7/Math.sqrt(ratio),.38,3.35,.04*ratio,pan,.51)
 }
 layer(87,7,force*4,.23,4.6,.24,pan,.65)
 for(let j=0;j<4;j++)layer(640+j*43,22,force*.67,.012,.51,.73+j*.115,pan,.72)
 }
 if([4,7,9,10,11].includes(stage)){
 layer(67,1.6,force*6,.15,4.8,0,pan)
 layer(420,.72,force*1.54,.8,4.6,.11,pan)
 layer(1650,.83,force*.84,1.2,3.5,.28,pan)
 }
}
function mechanical(p,now){
 if(now>=nextBeat){
 const rate=.72+Math.abs(p.speed)*.054
 nextBeat=now+(p.depth>.1?.51:detail('diesel',0,0,.26+Math.min(.5,Math.abs(p.speed)*.035),0,rate)??.5)
 }
 if(now<nextField)return
 nextField=now+.34
 const under=p.depth>12?.31:1
 const close=p.ships.filter(s=>dist(s,p)<3200).sort((a,b)=>dist(p,a)-dist(p,b))
 let heard=0
 for(const s of close){
 const d=dist(s,p),gain=1/(1+(d/785)**2),pan=bearingPan(p,s)
 if(s.sunk!=null)strain(s,(p.time-s.sunk)/duration(s),Math.sqrt(gain)*under,pan)
 if(!s.docked&&s.hp>0&&Math.abs(s.lastDrive??s.pace??0)>.05&&heard++<3&&now>=(engines.get(s)||0)){
 engines.set(s,now+signature(s,'ship',d,pan,.83*under))
 }
 if(s.people&&!s.rescued&&s.sunk!=null&&p.time-s.sunk>12&&p.time-s.sunk<900&&p.depth<1&&d<490&&now>nextCall){
 detail('rescue',d,pan,1-d/500);nextCall=now+4+Math.random()*6
 }
 }
 if(now>=nextFlame){
 const source=[...close.filter(s=>s.burning&&(s.hp||p.time-s.sunk<.58*duration(s))),...(p.slicks||[]).filter(v=>v.lit!=null)].sort((a,b)=>dist(p,a)-dist(p,b))[0]
 if(source&&dist(p,source)<1900)detail('fire',dist(p,source),bearingPan(p,source),under)
 nextFlame=now+.65
 }
 const q=p.runs?.findLast(r=>!r.gun)
 if(q){
 const fade=Math.max(.08,1-(p.time-q.start)/(q.when-q.start))
 layer(273,3,.84*fade,.18,1.6);layer(960,.72,.56*fade,.26,1.36)
 }
 if(p.depth<12&&Math.random()<.54){
 let side=Math.random()*1.6-.8
 layer(770,.72,.27,.15,1.6,0,side)
 for(let j=0;j<7;j++)layer(400+Math.random()*1900,5,.25,.006,.12+Math.random()*.28,Math.random()*.32,side)
 }
}

// Fictional crew signals, all routed through the existing mute and limiter.
export function signal(event:'dive'|'launch'|'alert'){
 if(!ac||!audible)return
 const dive=event==='dive',alert=event==='alert'
 const notes=dive?[144,139]:alert?[510,670,510]:[173,172]
 const gap=dive?1.02:alert?.23:.48
 const duration=dive?.88:alert?.18:.34
 const horn=ac.createPeriodicWave(new Float32Array(9),new Float32Array([0,1,.62,.36,.19,.28,.14,.08,.04]))
 notes.forEach((pitch,i)=>{
 const start=ac.currentTime+.035+gap*i
 for(const detune of [1,1.016]){
 const src=ac.createOscillator(),env=ac.createGain()
 src.setPeriodicWave(horn)
 const hz=pitch*detune
 src.frequency.setValueAtTime(hz*(dive?.58:.93),start)
 src.frequency.exponentialRampToValueAtTime(hz,start+duration*.24)
 src.frequency.exponentialRampToValueAtTime(hz*(dive?.68:.96),start+duration)
 env.gain.setValueAtTime(0,start)
 env.gain.linearRampToValueAtTime(dive?.134:alert?.18:.076,start+.033)
 env.gain.setValueAtTime(dive?.095:alert?.14:.05,start+duration*.67)
 env.gain.exponentialRampToValueAtTime(.0001,start+duration+.08)
 src.connect(env);env.connect(ambience);env.connect(room)
 src.start(start);src.stop(start+duration+.1)
 }
 layer(390,3,.32,.017,duration,start-ac.currentTime)
 })
}

// Original four-bar motif. Bowed voices drift a few cents apart over a bass pedal.
let beat=0,barTime=0,musicBus,harbourAt=0
export function overture(on){
 on=on&&music
 if(!ac)return
 if(!musicBus){musicBus=ac.createGain();musicBus.connect(bus)}
 const now=ac.currentTime
 musicBus.gain.setTargetAtTime(on?.75:0,now,.28)
 if(!on||now<barTime)return
 const chord=[[38,45,53,64],[34,41,50,62],[36,43,52,60],[33,40,49,57]][beat>>2]
 const melody=[69,72,76,74,72,69,65,67,67,64,62,60,61,64,69,67][beat]
 for(const key of (beat%4?[melody]:[...chord,melody])){
 const dur=key===melody?1.66:4.7
 for(const cents of [-5,5]){
 const src=ac.createOscillator(),v=ac.createGain(),lp=ac.createBiquadFilter()
 src.type=key<50?'triangle':'sawtooth';lp.frequency.value=key<60?540:1050
 src.frequency.value=440*2**((key-69)/12);src.detune.value=cents
 v.gain.setValueAtTime(0,now);v.gain.linearRampToValueAtTime(key<50?.048:.016,now+.36)
 v.gain.exponentialRampToValueAtTime(.0001,now+dur)
 src.connect(lp);lp.connect(v);v.connect(musicBus);src.start();src.stop(now+dur)
 }
 }
 beat=(beat+1)%16;barTime=now+.94
}
function quayside(p,now){
 if(p.depth>1||now<harbourAt)return
 harbourAt=now+11+Math.random()*15
 if(!ports.some(port=>dist(p,port)<1500))return
 const pan=Math.sin(p.x)*.6
 detail("dock",0,pan,.68)
 for(const ratio of [1,2.01,2.64,4.14]){
 for(let j=0;j<2;j++)layer(330*ratio,110,.63/ratio,.025,4.6,j*1.6,pan)
 }
 layer(105,12,1.24,.38,2.4,6,-pan)
 layer(212,21,.78,.26,2,6,-pan)
 for(let j=0;j<3;j++)layer(1430,43,.23,.09,.55,3.8+j*.47,pan,.51)
}

// Long bowed tones share the menu's key. Schedule by audio time so chart
// acceleration never speeds up the performance or queues overlapping bars.
let nextChord=0,lastMood='',nextWork=0,nextPressure=0,filter,scoreBus,bedWet
export function scoreEnabled(value?:boolean){
 if(value!==undefined){
 try{localStorage.setItem('aw-score',value?'1':'0')}catch{}
 music=value
 if(!value)overture(false)
 }
 return music
}
let music=true
try{music=localStorage.getItem('aw-score')!=='0'}catch{}
function soundscape(p,station,now,playing,storm){
 perspective(station,p.depth)
 const mood=p.fire>=0||p.blackout>0||p.escort?'alarm':p.assignment?.done?'home':storm>.76?'weather':'open'
 scoreBus.gain.setTargetAtTime(playing&&music?(mood==='open'?.26:.51):0,now,.42)
 if(!playing)return
 if(music&&(now>=nextChord||mood!==lastMood)){
 const sequence=mood==='alarm'?[33,40,46,53]:mood==='home'?[38,45,54,64]:mood==='weather'?[31,38,46,57]:[38,45,53,60]
 const length=mood==='alarm'?4:9
 nextChord=now+length+(mood==='open'?18+Math.random()*22:2)
 lastMood=mood
 sequence.forEach((note,i)=>{
 const start=now+.34*i,f=440*2**((note-69)/12)
 for(const detune of [-4,4]){
 const src=ac.createOscillator(),env=ac.createGain(),tone=ac.createBiquadFilter()
 src.type='sawtooth';src.frequency.value=f;src.detune.value=detune
 tone.frequency.setValueAtTime(f*1.6,start);tone.frequency.linearRampToValueAtTime(f*4,start+length*.44)
 env.gain.setValueAtTime(0,start);env.gain.linearRampToValueAtTime(.032,start+length*.34)
 env.gain.exponentialRampToValueAtTime(.0001,start+length)
 src.connect(tone);tone.connect(env);env.connect(scoreBus);src.start(start);src.stop(start+length+.1)
 }
 })
 }
 if(now>=nextWork&&(p.blackout>0||p.patch||p.leaks?.some(q=>q>.05)||p.fire>=0)){
 const side=p.party<2?-.58:.58
 if(p.patch)for(const d of [0,.38,.84]){
 layer(185,8,.64,.005,.35,d,side)
 layer(1270,23,.38,.004,.61,d,side)
 }
 if(p.blackout>0||p.leaks?.some(q=>q>.05))detail("damage",0,side,.75)
 if(p.leaks?.some(q=>q>.05))wash(water,now,2.4,2900,.16,-side)
 if(p.fire>=0)layer(510,.84,.35,.19,1.97,0,side)
 nextWork=now+1.6+Math.random()*.6
 }
 if(p.depth>20&&now>=nextPressure){
 const side=Math.sin(now*.63)
 detail("pressure",0,side,Math.min(1,p.depth/90))
 layer(423,37,.36,.15,1.8,.22,-side,.82)
 nextPressure=now+Math.max(3,14-p.depth*.12)+Math.random()*6
 }
}

// Propagation for one-shot sources. Continuous machinery is already in motion.
let listenerDepth=0
export function travel(d,depth=listenerDepth){return d/(depth>1?1480:343)}
function perspective(station,depth,instant=false){
 listenerDepth=depth
 const interior=['boat','engine','chart'].includes(station)
 const air=station==='sound'?720:station==='scope'?2550:interior?3100:station==='view'?16700:station==='deck'?15000:12700
 const wet=Math.min(1,depth/3)
 const cutoff=air*(1-wet)+wet*Math.max(420,Math.min(air,(station==='view'?2050:1380)-depth*10))
 if(instant)filter.frequency.value=cutoff
 else filter.frequency.setTargetAtTime(cutoff,ac.currentTime,.12)
 bedWet.gain.setTargetAtTime(interior?.31:station==='scope'?.18:station==='view'?.045:.09,ac.currentTime,.16)
}
// Curved harmonics for whistles, engines and voices.
function sweep(hz,end,life,level,at,side,attack=.07){
 const o=ac.createOscillator(),v=ac.createGain(),lr=ac.createStereoPanner(),t=ac.currentTime+at
 o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+life)
 v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(level,t+attack*life)
 v.gain.linearRampToValueAtTime(level*.68,t+life*.65);v.gain.exponentialRampToValueAtTime(.00001,t+life)
 lr.pan.value=side;o.connect(v);v.connect(lr);lr.connect(ambience);lr.connect(room);o.start(t);o.stop(t+life)
}
export function detail(id,d=0,pan=0,power=1,type=0,rate=1,failed=false,delay=0){
 if(!ac||!audible||power<=0)return
 const g=power/(1+d/680),edge=1/(1+d/820)
 const n=(hz,q,l,a,dur,t=0,b=1,x=pan)=>layer(hz,q,l*g*(hz>1000?edge:1),a,dur,t+delay,x,b)
 const h=(f,e,len,v,t=0,x=pan)=>sweep(f,e,len,v*g,t+delay,x)
 const rand=Math.random
 if(id==='charge'||id==='torpedo'){
 const c=id==='charge'
 n(c?320:720,.55,3,.003,.48,0,.26)
 n(c?51:76,.68,10,.012,3.8,0,.54)
 for(let i=1;i<=3;i++)n(53+i*8,1,7/i,.04,1.9,i*(c?.32:.23),.67)
 n(490,.53,1.35,.27,3.7,.3,.38)
 if(c){
 for(let i=0;i<8;i++)n(430+rand()*1200,7,.93,.002,.32,.06+rand()*.65,.75,rand()*2-1)
 }else{
 n(171,6,2.4,.15,2,.22,.38);n(97,.7,5,.013,2.8,.72+rand()*.47,.49)
 n(992,10,1.57,.14,1.6,.43,.27)
 }
 }else if(id==='sink'){
 n(119,11,3,.3,3,0,.36);n(690,21,1.5,.19,2,.23,.33)
 n(92,.84,4,.013,2,.85,.58);n(870,.61,.85,.55,3.1,.69,.38)
 for(let i=0;i<11;i++){const f=120+rand()*440;h(f,f*1.72,.1+rand()*.18,.032,.8+rand()*2)}
 }else if(id==='diesel'||id==='screw'||id==='ship'||id==='hydro'){
 const diesel=id==='diesel',hyd=id==='hydro'
 const f=(diesel?49:[58,42,76,108,88,64,46,34,52,96][type])*rate
 const step=(diesel?.092:[.31,.38,.19,.124,.24,.28,.32,.41,.22,.13][type])/rate
 h(f,f*1.01,step*4,.062);h(f*2.04,f*2,step*4,.028)
 for(let i=0;i<4;i++){
 const t=step*i
 if(failed&&i%2){n(160,6,.47,.008,.24,t,.48);continue}
 n(f*1.6,hyd?7:2,(i?1:1.55)*(diesel?.83:1.1),.012,step*2.85,t,.68)
 n(diesel?740:410,1.3,diesel?.28:.16,.006,step*1.6,t,.63)
 if(!diesel&&rate>1)n(1220,.65,.36*(rate-.85),.04,step*3,t)
 }
 return step*4
 }else if(id==='surf'){
 n(480,.49,2.5,.004,.54,0,.23);n(130,.6,3,.014,1.29)
 n(1960,.58,.84,.21,1.93,.39,.39);n(377,.7,1.61,.22,1.94,.76,.58)
 }else if(id==='fire'){
 n(141,.56,1.88,.18,2.47);n(860,.72,.65,.11,1.57)
 for(let i=0;i<10;i++)n(1100+rand()*3100,1.2,.22+rand()*.42,.002,.16,rand()*.8,.58)
 if(rand()<.24)n(79,.8,3,.013,1.55,.61,.46)
 }else if(id==='scrape'){
 n(121,6,3.2,.12,2.4,0,.38)
 for(let i=0;i<6;i++)n(560+rand()*740,18,1.16,.038,.82,i*.137,.39)
 }else if(id==='vent'||id==='lens'){
 n(id==='vent'?2260:1240,.62,.87,.065,1.84,0,.35)
 n(283,.54,1.52,.25,2.63,.18,.52)
 for(let i=0;i<6;i++)n(670+rand()*1200,3,.28,.009,.29,.55+rand()*.93)
 }else if(id==='pressure'){
 n(78,11,2,.26,3.6,0,.63)
 for(let i=0;i<5;i++)n(340-i*29,23,.82,.023,.47,.12+i*.092,.69)
 }else if(id==='storm'){
 for(let i=0;i<6;i++)n(70+rand()*160,.68,3.6-i*.43,.057,3.7,i*.27,.42)
 }else if(id==='wind'){
 n(274,.76,1.07,.62,3.9);n(854,19,.4,.55,2.74,.19,.69)
 for(let i=0;i<16;i++)n(1700+rand()*3200,11,.42,.001,.12,rand()*1.7,.67,rand()*2-1)
 n(364,.45,1.33,.16,2.36,1.12,.33)
 }else if(id==='dock'){
 for(const r of [1,2.02,3.04])h(129*r,125*r,1.85,.115/r)
 n(197,4,1.29,.17,3);n(810,21,.78,.28,1.7,.86,1.58)
 for(let i=0;i<3;i++){h(1540,823,.36,.026,1.7+i*.39,-pan);n(590,3,.71,.003,.52,.52+i*.23)}
 }else if(id==='damage'){
 n(2450,.65,.45,.12,2.2);n(346,.7,1.08,.24,2.6)
 for(let i=0;i<4;i++){n(91,4,1.34,.04,.65,.31*i,.61);n(3320,1,.33,.001,.062,rand()*.51)}
 }else if(id==='plane'){
 for(let i=1;i<=5;i++)h(89*i*rate,87*i*rate,.55,.084/i)
 n(342,.58,1.15,.12,.87,0,.82)
 }else if(id==='rescue'){
 for(let j=0;j<2;j++){
 const f=267+rand()*54
 for(let k=1;k<=8;k++)h(f*k,f*.69*k,.61,.071/Math.sqrt(k)*(k===3||k===5?1:.54),j*.83)
 n(863,3,.29,.08,.51,j*.83);n(510,.55,.94,.06,.65,j*.77+.25)
 }
 h(2240,2060,.43,.038,1.82);h(2210,2070,.23,.032,2.36)
 }else if(id==='scope'){
 n(325,8,1.22,.13,1.45,0,1.74);n(945,2,.64,.003,.33,.6);n(130,3,1.4,.003,.53,.61)
 }else if(id==='rotate'){n(419,9,.56,.05,.52,0,1.13);n(1140,11,.32,.004,.11)}
}

const engines=new WeakMap()
let nextCall=0,nextFlame=0,nextProp=0,nextWind=0,nextGear=0,previous='',priorAngle=0
const bearingPan=(p,s)=>Math.sin(Math.atan2(s.x-p.x,s.z-p.z)-(p.bearing??p.heading??0)*Math.PI/180)
function signature(s,id,d,pan,gain){
 const rate=.64+Math.min(1.05,Math.abs(s.lastDrive??s.pace??0)*.087)
 return detail(id,d,pan,gain,s.type,rate,!!s.failedSide)??.5
}

export function stopSample(){
 if(ac){ac.close?.();ac=null}
}
export function sample(id,d,pan,depth,station,type,rate,failed){
 stopSample();startSound()
 perspective(station,depth,true)
 const lag=travel(d)
 if(['shell','deck','splash','charge','torpedo','collision','storm','hit','collapse'].includes(id)){
 soundEvent(id,d,pan,['mast','plate']);return ac
 }
 if(id==='plane'){
 for(let i=0;i<13;i++){
 const x=Math.tanh((i-6)*.38)
 detail(id,d,x*.93,1-.67*Math.abs(x),type,1-x*.16,false,lag+i*.29)
 }
 }else{
 let t=0
 do{
 const step=detail(id,d,pan,1,type,rate,failed,lag+t)
 if(!step)break
 t+=step
 }while(t<3)
 }
 return ac
}
