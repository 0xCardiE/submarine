const api={}
const src=require('esbuild').buildSync({entryPoints:['checks.ts'],bundle:true,platform:'node',write:false})
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
new Function('module',src.outputFiles[0].text)(api)
const {checks}=api.exports
require('node:assert').equal(new Set(checks.map(q=>q[1])).size,checks.length)
const clips=checks.filter(q=>q[3]).length
let out='# Eternal Patrol: Adriatic • Simulation review\n\n'+checks.length+' checks, including '+clips+' silent 3D clips and '+(checks.length-clips)+' interactive exercises. Use Simulation review on the title screen to record Pass or Fix and add notes. Clip timing and camera positions are staged. Select an exercise to start an isolated game inside the review page. Expand it or restart it at any time. Lifeboats stay on their cradles. Only swimmers enter the water.\n'
let group=''
checks.forEach(([g,title,note,seconds],i)=>{
 if(group!==g){out+='\n## '+g+'\n\n';group=g}
 out+='- [ ] '+(i+1)+'. **'+title+'** ('+(seconds?seconds+' s clip':'live exercise')+') — '+note+'\n'
})
require('fs').writeFileSync('../output/Review.md',out)
