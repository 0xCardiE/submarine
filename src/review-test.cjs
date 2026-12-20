const {chromium}=require('playwright')
const code=require('esbuild').buildSync({stdin:{contents:`import {createView} from './view';import {loadWorld,height} from './world';import {clip} from './scenes';import {checks} from './checks'
window.ready=loadWorld().then(()=>{
const render=createView(document.querySelector('canvas'),height)
window.ids=checks.flatMap((c,i)=>c[3]?[i]:[]);window.shot=(i)=>{const play=clip(i,render);play(checks[i][3]*.32,640,360,1)}
})`,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:640,height:360}})
 const errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-1100))})
 await p.setContent('<style>body{margin:0}</style><canvas width="640" height="360"></canvas>')
 await p.addScriptTag({content:code})
 await p.evaluate(()=>window.ready)
 const ids=process.argv.length>2?process.argv.slice(2).map(Number):await p.evaluate(()=>window.ids)
 for(const i of ids){
 await p.evaluate(n=>window.shot(n),i)
 await p.screenshot({path:'/tmp/review'+i+'.jpg',quality:94})
 }
 require('node:assert/strict').deepEqual(errors,[])
 console.log('PASS',ids.length,'clip renders')
 }finally{await b.close()}
})()
