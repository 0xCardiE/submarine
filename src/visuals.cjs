const {chromium}=require('playwright')
const code=require('esbuild').buildSync({stdin:{contents:`import {createView} from './view';import {loadWorld,height,ports,move,az,dist,bottom} from './world';import {docks,sector} from './traffic';import {waterfront} from './harbour';import {conditions} from './conditions'
import {setLevel} from './graphics';setLevel(3);window.ready=loadWorld().then(()=>{
const render=createView(document.querySelector('canvas'),height)
window.shot=(id,hour,distance,zoom)=>{let port=ports.find(a=>a.id==='komiza'),dock=docks.komiza
const coast=waterfront(port)
let p={time:350,start:hour*3600,heading:0,depth:0,mode:'career',speed:0,front:0,pitch:0,runs:[],gunReady:0,hull:100,...move(coast,180-coast.angle*180/Math.PI,distance)}
if(id==='pier')Object.assign(p,move(p,90-coast.angle*180/Math.PI,95));p.bearing=az(p,coast)
let station='scope',angle=0,rise=.19,spread=1.23/zoom,targets=[]
if(id==='under'){
 for(let j=160;j<700;j+=10){
 const pt=move(coast,180-coast.angle*180/Math.PI,j)
 if(bottom(pt.x,pt.z)>24&&bottom(pt.x,pt.z)<40){Object.assign(p,pt);break}
 }
 p.x=-83130;p.z=11970;p.depth=Math.max(14,bottom(p.x,p.z)-10);p.wrecks=[{type:0,x:p.x+9,z:p.z+33,time:0,course:75,span:.78}]
 console.log(p.x,p.z,p.depth);station='view';spread=1.47;angle=0;rise=.43;p.heading=112;angle-=112*Math.PI/180
}
if(['storm','dawn','night','distant'].includes(id)){
 p.x=-83130;p.z=11970;p.heading=112;p.bearing=112;p.speed=11
 station='view';angle=-1.24;rise=.18;spread=1.48
 if(id==='distant'){station='scope';spread=.20;p.bearing=180}
}
if(id==='crew'||id==='distant'){
 p.bearing=0;p.depth=0;p.pitch=0
 targets=[{x:p.x,z:p.z+distance,i:0,type:4,hp:7,sunk:null,flash:-20,visible:true,course:90,bearing:0,pace:4}]
}
if(id==='loss'||id==='plunge'){
 p.bearing=0;p.x=-83130;p.z=11970;spread=.86
 targets=[{x:p.x,z:p.z+205,i:1,type:0,hp:0,sunk:p.time-(id==='loss'?29:67),duration:105,seed:8,people:6,burning:true,flash:-20,visible:true,course:69,bearing:0,pace:4}]
}
if(id==='reef'){p.x=-83130;p.z=11970;p.depth=16;station='view';spread=1.56;angle=-.91;rise=.23}
const gl=document.querySelector("canvas").getContext("webgl2"),start=performance.now();for(let i=0;i<3;i++){render(960,540,p,targets,spread,19+i/30,{...conditions(p),flash:0,storm:id==="storm"?1:.12,fog:0},station,angle,rise,false,zoom,true,true);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));if(i===0)window.begin=performance.now()}return (performance.now()-window.begin)/2
}
})`,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
;(async()=>{let b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']});try{let p=await b.newPage({viewport:{width:960,height:540}});p.on('pageerror',console.log);p.on('console',m=>{console.log(m.text().slice(-1100))});await p.setContent('<style>body{margin:0}</style><canvas width="960" height="540"></canvas>');await p.evaluate(()=>{let seed=873;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)});await p.addScriptTag({content:code});await p.evaluate(()=>window.ready);for(let args of [['dawn',6,0,1],['storm',13,0,1],['loss',14,205,1],['plunge',14,205,1],['under',12,400,1],['pier',14,230,3],['reef',12,0,1],['coast',12,520,1]]){console.log(args[0],await p.evaluate(a=>window.shot(...a),args));await p.screenshot({path:'/tmp/'+process.argv[2]+args[0]+args[1]+'.jpg',quality:94})}}finally{await b.close()}})()
