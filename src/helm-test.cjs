const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const code=require('esbuild').buildSync({stdin:{loader:'ts',resolveDir:process.cwd(),contents:fs.readFileSync('game.ts','utf8').replace("render=createView($('sea'),height)","render=(...args)=>{window.power=args.at(-1);return null}")+`
window.draw=()=>{frame(performance.now());ui()}
window.check=()=>{
 const box=main.getBoundingClientRect()
 const e={clientX:box.left+w/2+114,clientY:box.top+h/2-76}
 const point=()=>({x:(focus||p).x+114*scale/h,z:(focus||p).z+76*scale/h})
 const before=point()
 chartZoom(.68,e)
 const error=dist(before,point())
 chartZoom(.7,{clientX:box.left+w/2+(p.x-focus.x)*h/scale,clientY:box.top+h/2-(p.z-focus.z)*h/scale})
 const locked=!focus
 for(let j=0;j<20;j++)$('minus').click()
 const cap=scale===overviewScale()
 window.draw()
 return {locked,cap,error}
}
window.dockTest=()=>{
 $('moor').click();$('moor').click()
 let low=Infinity
 for(let i=0;i<1200&&!dlg.open;i++){tick(.25);low=Math.min(low,clearance(p))}
 return {low,moored:article.innerText.slice(0,40),stopped:p.speed===0}
}
window.camTest=()=>{
 dlg.close();station('view');$('stern').click();$('inLens').click();window.draw()
 const above=window.power
 p.depth=p.dive=18;$('outLens').click();window.draw()
 return [above,window.power]
}
`},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
 try{
 const page=await b.newPage({viewport:{width:1140,height:770}})
 page.on('pageerror',console.error)
 await page.route('http://localhost:3000/check',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').replace('STYLEHERE',fs.readFileSync('style.css','utf8')).replace('BUNDLE','')}))
 await page.goto('http://localhost:3000/check#trial/49')
 await page.evaluate(()=>window.requestAnimationFrame=()=>0)
 await page.addScriptTag({content:code})
 await page.waitForFunction(()=>document.body.dataset.ready,null,{polling:100})
 await page.evaluate(()=>window.draw())
 await page.screenshot({path:'/tmp/pula.jpg'})
 const result=await page.evaluate(()=>window.check())
 console.log(result)
 assert(result.locked&&result.cap&&result.error<.0001)
 await page.screenshot({path:'/tmp/chart.jpg'})
 const arrival=await page.evaluate(()=>window.dockTest())
 console.log(arrival)
 assert(arrival.low>0&&arrival.stopped&&/Pula/i.test(arrival.moored))
 assert.deepEqual(await page.evaluate(()=>window.camTest()),[1.25,1])
 }finally{await b.close()}
})()
