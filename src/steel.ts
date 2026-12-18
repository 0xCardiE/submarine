// Local plate coordinates keep the tear fixed while the vessel rolls.
// The lip is lit on exposed facets only. No concentric outlines.
export const tornSteel=`
float plateHash(vec2 q){
 vec3 h=fract(vec3(q.xyx)*vec3(.1031,.103,.0973));
 h+=dot(h,h.yzx+33.33);
 return fract((h.x+h.y)*h.z);
}
float mill(vec2 p){
 vec2 a=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(plateHash(a),plateHash(a+vec2(1.,0.)),f.x),
 mix(plateHash(a+vec2(0.,1.)),plateHash(a+1.),f.x),f.y);
}
vec3 rupture(vec3 paint,vec2 q,float seed,float strength,float pixel){
 if(abs(q.x)>2.7||q.y>4.5||q.y< -2.)return paint;
 vec2 p=q+vec2(seed,seed*.67);
 float jag=mill(p*4.)-.5, flake=mill(p*18.)-.5;
 q.y+=q.x*.26*sin(seed*4.);
 float band=floor(q.x*4.+seed);
 float bend=.16*sin(band*4.22+seed)+.26*jag+.13*flake;
 float rip=abs(q.y+bend-.16*sin(4.*q.x+seed))+.28*abs(q.x);
 float edge=max(rip-.39,abs(q.x)+.22*jag-.96);
 float aa=clamp(pixel,.012,.22);
 float cut=1.-smoothstep(-aa,aa,edge);
 float fold=(1.-smoothstep(.0,.18+abs(jag)*.31,abs(edge)))*smoothstep(-.32,.42,jag+flake*.8);
 float run=mill(vec2(p.x*23.,p.y*.65));
 float stain=length(vec2(q.x*.68,q.y*(q.y>0.?.37:.89)))+.22*jag+.09*flake;
 float soot=1.-smoothstep(.18,1.48,stain+.18*run);
 vec3 steel=paint*(1.-.86*soot);
 steel=mix(steel,vec3(.082,.036,.019),.58*soot*run);
 steel=mix(steel,vec3(.008,.009,.009)+.006*jag,cut);
 float crack=abs(abs(q.y+.21*jag)-(.5-abs(q.x)*.31+.075*sin(seed+q.x*9.)));
 steel*=1.-.76*(1.-smoothstep(.007,.017+aa,crack))*(1.-smoothstep(.6,1.7,abs(q.x)));
 vec3 metal=mix(vec3(.051,.035,.027),vec3(.46,.43,.36),smoothstep(.09,.48,flake+.31*sin(band*3.)));
 steel=mix(steel,metal,fold*.85);
 return mix(paint,steel,strength);
}
`
