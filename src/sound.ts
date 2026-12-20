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
 room.buffer=ir;const wet=ac.createGain();bedWet=wet;wet.gain.value=.18;room.connect(wet);wet.connect(bus)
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
 gain.gain.setTargetAtTime(playing?(.13+throttle*.53)*(under?.58:1):0,now,.08)
 const {rain,storm}=conditions(p)
 soundscape(p,station,now,playing,storm)
 water.gain.setTargetAtTime(playing?(under?p.depth>12?.11:.35:1)*(.73+.52*storm):0,now,.08)
 rainBus.gain.setTargetAtTime(playing&&p.depth<=12?rain*(under?.13:.62):0,now,.15)
 if(!playing)return
 if(station==='sound'&&now>nextScrew){
 const q=hydro(p)[0]
 nextScrew=now+.2
 if(q?.signal>.04){
 const beat=[.39,.46,.24,.17,.48,.33][q.s.type]
 nextScrew=now+beat
 const pan=Math.max(-1,Math.min(1,q.offset/12))
 for(let i=0;i<3;i++)layer(61+22*i+q.s.type*4,5+i,.68*q.signal/(i+1),.027,beat,.022*i,pan,.83)
 }
 }
 if(p.flight?.at&&now>nextFly){
 nextFly=now+.29
 const d=dist(p,p.flight.at)
 const amp=Math.max(0,1-d/2350)*(under?.22:1)
 for(let i=1;i<=4;i++)layer((p.time-p.flight.start<46?91:72)*i,16,amp*.74/i,.12,.43,0,Math.tanh((p.time-p.flight.start-46)*.11))
 }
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
// A struck plate has several closely spaced bending modes. Paired modes
// beat against each other while the high edge chatter dies out first.
function plateStrike(delay,pan,level,pitch){
 const start=ac.currentTime+delay,lr=ac.createStereoPanner()
 lr.pan.value=pan;lr.connect(ambience);lr.connect(room)
 for(const [hz,amp,tail] of [
 [174,.17,1.22],[312,.12,1.68],[511,.105,1.98],[517,.066,1.68],
 [866,.12,2.25],[875,.076,1.95],[1327,.11,1.75],[1673,.086,1.22],
 [2134,.099,1.34],[2151,.065,.97],[3089,.067,.83],[3992,.052,.59],[5321,.041,.37]
 ]){
 const tone=ac.createOscillator(),v=ac.createGain()
 const t=start+Math.random()*.004,peak=amp*level*(.79+.41*Math.random())
 tone.frequency.value=hz*pitch
 v.gain.setValueAtTime(0,t)
 v.gain.linearRampToValueAtTime(peak,t+.001)
 v.gain.exponentialRampToValueAtTime(peak*.26,t+tail*.145)
 v.gain.exponentialRampToValueAtTime(peak*.001,t+tail)
 tone.connect(v);v.connect(lr);tone.start(t);tone.stop(t+tail)
 }
}
export function soundEvent(kind,d=0,pan=0,parts:string[]=[]){
 if(!ac||!audible)return
 const a=1/(1+d/1600),lag=Math.min(3.2,d/510)
 const place=offset=>Math.max(-1,Math.min(1,pan+offset*(1-Math.abs(pan))))
 // Compress the acoustic delay for the visual impact, leaving a later echo.
 const strike=Math.min(.18,d/2600)
 if(kind==='collision'){
 layer(82,1.3,7,.01,1.8,0,pan,.51)
 layer(483,2,2.4,.015,.96,.04,pan,.35)
 ringSteel(142,.27,.03,2,pan)
 layer(1060,12,1.9,.13,1.25,.04,pan,.38)
 return
 }
 if(kind==='shell'){
 const pitch=.87+.25*Math.random()
 layer(4380*pitch,.92,1.93*a,.0006,.135,strike,pan,.83)
 layer(1910*pitch,2.9,1.83*a,.002,.32,strike+.003,pan,.67)
 plateStrike(strike+.003,pan,1.52*a,pitch)
 layer(129,1.1,5.6*a,.008,1.06,strike+.013,pan,.51)
 layer(65,1.4,4.6*a,.024,1.67,strike+.027,pan,.63)
 // Steel tearing away and the reflection from the rest of the ship.
 layer(3340*pitch,15,1.3*a,.033,.69,strike+.035,place(.13),.42)
 layer(683,1.3,1.04*a,.04,.89,strike+.16+lag*.14,place(-.24),.83)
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
 layer(3500,.8,.82,.001,.12)
 layer(73,1.6,3.8,.008,.53,.018)
 layer(315,1.1,.94,.045,1.05,.26,-.46)
 layer(188,1.3,1.18,.065,1.43,.47,.54)
 layer(2270,8,.63,.003,.38,.32);layer(460,4,1.1,.003,.26,.54)}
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
export async function reply(text){
 const distant=['Help! Over here!','Over here!','Help us!'].includes(text)
 const urgent=['Depth charges!','Collision warning!','Incoming!','We have been spotted!','Damage reported!'].includes(text)
 if(!ac||!audible||!voiceOn||!clips[text]||(!urgent&&ac.currentTime<voiceTime))return
 const id=++revision
 voiceTime=ac.currentTime+1.35
 try{
 if(!decoded.has(text))decoded.set(text,ac.decodeAudioData(Uint8Array.from(atob(clips[text]),s=>s.charCodeAt(0)).buffer))
 const buf=await decoded.get(text)
 if(id!==revision)return
 active?.stop()
 const src=active=ac.createBufferSource(),g=ac.createGain()
 voiceTime=ac.currentTime+buf.duration+.12
 ambience.gain.setTargetAtTime(.42,ac.currentTime,.04)
 src.buffer=buf;g.gain.value=distant?.41:.93;src.connect(g);g.connect(bus)
 const send=ac.createGain();send.gain.value=distant?.57:.18;g.connect(send);send.connect(room)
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
 const quiet=p.depth>0
 layer(quiet?79:145,2.3,.45,.012,.4)
 if(Math.random()<.24)layer(250+Math.random()*120,19,.52,.06,.64,.06,.47)
 nextBeat=now+(quiet?.66:.26)+Math.random()*.14
 }
 if(now<nextField)return
 nextField=now+.34
 const under=p.depth>12?.31:1
 let roar=0,fire=0,side=0,pan=0
 for(const s of p.ships){
 const d=Math.hypot(s.x-p.x,s.z-p.z)
 if(d>3200)continue
 const gain=1/(1+(d/785)**2)
 if(s.sunk!=null)strain(s,(p.time-s.sunk)/duration(s),Math.sqrt(gain)*under,Math.sin(Math.atan2(s.x-p.x,s.z-p.z)-p.bearing*Math.PI/180))
 if(!s.docked&&s.hp>0){roar+=gain;pan+=gain*Math.sin(Math.atan2(s.x-p.x,s.z-p.z)-p.bearing*Math.PI/180)}
 if(s.burning&&(s.hp||p.time-s.sunk<.58*duration(s))&&gain>fire){
 fire=gain;side=Math.sin(Math.atan2(s.x-p.x,s.z-p.z)-p.bearing*Math.PI/180)
 }
 }
 if(roar>.02){pan/=roar;layer(81,2,Math.min(1,roar)*.82,.31,1.65,.01,pan);layer(176,4,Math.min(1,roar)*.45,.24,1.37,0,pan)}
 if(fire>.01){
 layer(330,.76,fire*under*1.14,.18,1.8,0,side)
 for(let j=0;j<8;j++)layer(740+Math.random()*3100,.7,fire*under*(.13+Math.random()*.49),.002,.04+Math.random()*.19,Math.random()*.36,side)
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
 const inside=['boat','engine','sound','chart','scope'].includes(station)
 const submerged=p.depth>1
 const low=station==='sound'?720:submerged?1450:inside?3100:14700
 filter.frequency.setTargetAtTime(low,now,.19)
 bedWet.gain.setTargetAtTime(inside?.26:.08,now,.24)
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
 if(now>=nextWork&&(p.patch||p.leaks?.some(q=>q>.05)||p.fire>=0)){
 const side=p.party<2?-.58:.58
 if(p.patch)for(const d of [0,.38,.84]){
 layer(185,8,.64,.005,.35,d,side)
 layer(1270,23,.38,.004,.61,d,side)
 }
 if(p.leaks?.some(q=>q>.05))wash(water,now,2.4,2900,.16,-side)
 if(p.fire>=0)layer(510,.84,.35,.19,1.97,0,side)
 nextWork=now+1.6+Math.random()*.6
 }
 if(p.depth>20&&now>=nextPressure){
 const side=Math.sin(now*.63)
 layer(98,12,.73,.11,2.8,0,side,.67)
 layer(423,37,.36,.15,1.8,.22,-side,.82)
 nextPressure=now+Math.max(3,14-p.depth*.12)+Math.random()*6
 }
}
