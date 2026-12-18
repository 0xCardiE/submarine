const assert=require('node:assert/strict')
const mod={}
new Function('module',require('esbuild').buildSync({entryPoints:['gunner.ts'],bundle:true,platform:'node',write:false}).outputFiles[0].text)(mod)
const {estimateRange}=mod.exports
for(const poor of [0,1]){
 let last=0
 for(let level=0;level<4;level++){
 let total=0
 for(let n=0;n<1000;n++){
 const value=estimateRange(600,level,n%8,n,poor)
 assert.equal(value,estimateRange(600,level,n%8,n,poor))
 total+=Math.abs(600-value)
 }
 console.log(poor?'Poor':'Clear',level,'mean absolute error at 600 m',total/1000)
 assert(total>last)
 last=total
 }
}
