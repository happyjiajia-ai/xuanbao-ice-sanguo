import * as T from "three";
import { shops, teamReady, tripTime } from "./chapter-five-core.mjs?v=42";

let renderer;
export function mountFive(D,c,previous){
 try { renderer ||= new T.WebGLRenderer({antialias:true}); }
 catch {
  D.textContent="当前设备无法开启 3D，仍可在经营面板完成全部行动。"
  if(!c.trip)return
  const panel=D.closest('.c5')
  const timer=setTimeout(()=>{
   panel.querySelector('#c5-sailing').textContent='Welcome back! · 商船已到岸'
   panel.querySelector('#c5-distance').value=100
   panel.querySelector('[data-action="c5-unload"]').disabled=false
  },Math.max(0,c.trip.start+tripTime-Date.now()))
  return ()=>clearTimeout(timer)
 }
 const festival=!!c.pact;
const S=new T.Scene,C=new T.OrthographicCamera(),R=renderer
D.prepend(R.domElement);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap
let seed=81,r=()=> (seed=seed*16807%2147483647)/2147483647,pi=Math.PI
const sun=new T.DirectionalLight(0xffdfa2,2.7),sky=new T.HemisphereLight(0xfffaff,0xffd4ba,1.65)
sun.position.set(6,13,8);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.1,far:45});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.018;S.add(sun,sky)
const targets=[];let G=S,boat=0,street=false
function group(x=0,y=0,z=0,a=0){G=new T.Group;G.position.set(x,y,z);G.rotation.y=a;S.add(G);return G}
const geos=[new T.BoxGeometry,new T.SphereGeometry(1,9,7),new T.CylinderGeometry(1,1,1,16),new T.CylinderGeometry(.55,1,1,16)],sets=new Map
function add(i,c,x,y,z,w,h,b,A=0,B=0,H=0,order="XYZ"){
 let o=new T.Object3D;o.position.set(x,y,z);o.scale.set(w,h,b);o.rotation.set(A,B,H,order);o.updateMatrix();G.updateMatrix()
 let key=i+'-'+(c=='#ff531d'||c=='#ffcd67')+(boat?':boat'+boat:street?':street':'')
 if(!sets.has(key))sets.set(key,[])
 sets.get(key).push([new T.Matrix4().multiplyMatrices(G.matrix,o.matrix),new T.Color(c)])
}
let box=(...a)=>add(0,...a),ball=(...a)=>add(1,...a),tube=(c,x,y,z,w,h,t=2)=>add(t,c,x,y,z,w,h,w)
const wood='#733626',oak='#af5a2b',gold='#ffc357',roof='#344055',stone='#d5c6ab',hot='#ff531d',lit='#ffcd67',pink=['#ee5582','#ff96b3','#ffd2d8'],green=['#347356','#78a742','#a2bd4a'],red='#c63024',dark='#382331'
function lamp(x,y,z){tube(gold,x,y-.13,z,.022,.65);ball(hot,x,y,z,.225,.25,.225);for(let a of [-1,1])tube(gold,x,y+a*.235,z,.105,.046);tube(red,x,y-.39,z,.038,.19)}
function sign(s,offset=0){
 let a=document.createElement('canvas');a.width=512;a.height=160;let q=a.getContext('2d');q.fillStyle='#371b1a';q.fillRect(0,0,512,160);q.strokeStyle=q.fillStyle='#ffdc87';q.lineWidth=6;q.strokeRect(8,8,496,144);q.font='bold '+Math.min(106,450/s.length)+'px KaiTi,serif';q.textAlign='center';q.fillText(s,256,119)
 let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace
 let o=new T.Mesh(new T.PlaneGeometry(1.67,.52),new T.MeshBasicMaterial({map:t}));o.position.set(0,2.18+offset,2.28);G.add(o)
}
function flowers(x,y,z,n=32){
 for(let j=0;j<n;j++){
 let a=r()*6.28,b=r()*.38,t=.22*r();ball(j%3?green[j%3]:pink[j%2],x+b*Math.sin(a),y+t,z+b*Math.cos(a),.104,.102,.106)}
}
// Pairs of ornaments frame the counter, leaving the shop sign and goods clear.
function flowerStand(x){
 const z=2.53
 for(const side of [-1,1]){
  box(wood,x+side*.235,.37,z,.065,.74,.37)
  box(gold,x+side*.235,.63,z,.071,.04,.38)
 }
 for(let tier=0;tier<2;tier++){
  const y=.26+tier*.48,back=z+.15-tier*.25
  box(oak,x,y,back,.69,.085,.44)
  box('#267869',x,y+.09,back,.62,.17,.38)
  box(gold,x,y+.18,back,.66,.036,.415)
  for(let k=0;k<8;k++){
   const u=x+.26*Math.cos(k*2.4),v=y+.245+.09*Math.sin(k*2.4),w=back+.13*Math.sin(k*2.4)
   ball(green[k%3],u,v,w,.105,.045,.09,0,0,k)
   for(let f=0;f<5;f++){
    const angle=f*2*pi/5
    ball(['#fff0ae','#ff6690','#f93355','#ffe1dc'][(k+tier)%4],u+.055*Math.cos(angle),v+.065+.047*Math.sin(angle),w+.08,.052,.048,.04)
   }
   ball(lit,u,v+.065,w+.116,.039,.039,.03)
  }
 }
}
function festivalLantern(x){
 const z=2.55
 tube(wood,x,.21,z,.17,.42);tube(gold,x,.415,z,.19,.055)
 tube('#94292b',x,1.29,z,.045,1.83)
 box(wood,x,2.18,z+.14,.19,.09,.57)
 for(let j=0;j<2;j++){
  const y=1.85-j*.61
  for(let k=0;k<10;k++){
   const t=k*pi/5
   ball(k%2?'#e3281d':hot,x+.142*Math.cos(t),y,z+.36+.142*Math.sin(t),.093,.249,.093)
  }
  for(let a of [-1,1])tube(gold,x,y+a*.231,z+.36,.122,.046)
  tube(gold,x,y-.275,z+.36,.028,.12)
 }
 for(let j=-2;j<=2;j++)tube(j%2?red:gold,x+j*.027,.83,z+.36,.014,.23)
}
function iceLotus(x){
 const z=2.62
 tube('#236c86',x,.14,z,.29,.28,3)
 tube(gold,x,.27,z,.21,.046)
 tube('#9aeafb',x,.43,z,.18,.32)
 tube('#2a94ac',x,.59,z,.31,.1)
 tube(gold,x,.65,z,.32,.03)
 for(let tier=0;tier<3;tier++){
  const n=10-tier*2,rad=.29-tier*.088
  for(let k=0;k<n;k++){
   const t=2*pi*k/n+tier*.3
   ball(['#5dbcea','#90f3fd','#efffff'][tier],x+rad*Math.sin(t),.75+tier*.12,z+rad*Math.cos(t),.094,.29,.078,1.19-tier*.43,t,0,'YXZ')
  }
 }
 ball(lit,x,1.15,z,.113,.135,.113)
}
function shop(x,z,a,i){
 const building=group(x,0,z,a)
 const hit=new T.Mesh(geos[0],new T.MeshBasicMaterial({visible:false}))
 hit.scale.set(3.9,3.4,3.64);hit.position.set(0,1.7,.54);hit.userData.shop=i;building.add(hit);targets.push(hit)
 let store=c.stores[i],level=store.level,h=level>=3||i%2===0?4.36:2.7
 box('#ffebca',0,h/2,0,3.85,h,2.7)
 for(let b of [-1,1]){
 for(let f of [-1,1])box(wood,b*1.89,h/2,f*1.35,.17,h,.18)
 if(level&&store.decor!==2)lamp(b*1.55,2.01,2.23)
 if(level>1){box(red,b*1.84,1.31,2.23,.1,2.62,.1);tube(gold,b*1.84,.22,2.23,.12,.3)}
 for(let y=1;y<h-.4;y+=1.68){
 box(wood,b*1.97,y,0,.07,1.08,1.44)
 for(let j=-4;j<=4;j++)box(level?lit:oak,b*2.01,y,j*.148,.03,.83,.116)
 for(let j of [-1,1]) box(wood,b*2.04,y+j*.28,0,.06,.05,1.42)}
 if(h>3){
 box(wood,0,2.86,1.63,3.97,.14,.65)
 box(oak,0,3.28,1.89,3.99,.06,.06)
 for(let k=0;k<12;k++)box(wood,b*k*.168,3.06,1.89,.048,.42,.05)}
 ball(gold,b*2.25,h+1.1,0,.095,.115,.095)
 for(let j=0;j<5;j++)box(wood,b*1.94,h*.55,-1+j*.5,.06,h*.9,.06)
 }
 for(let y of h>3?[1.32,3.46]:[1.32]){
 box(wood,0,y,1.37,3.7,1.54,.1)
 for(let j=-10;j<=10;j++)box(level?lit:'#885746',j*.163,y,1.43,.135,1.14,.04)
 for(let j of [-.44,.41])box(oak,0,y+j,1.48,3.58,.054,.075)
 }
 for(let f of [-1,1])for(let j=-16;j<=16;j++){
 let u=j*.14,lift=.37*(j/16)**6
 for(let k=0;k<2;k++){
 let slope=k?.22:.58
 box(roof,u,h+(k?.13:.58)+lift,f*(k?1.43:.48),.145,.12,1.18,f*slope)
 add(2,j%3?'#46516a':roof,u,h+(k?.22:.67)+lift,f*(k?1.43:.48),.065,1.19,.065,pi/2+f*slope)
 if(k){add(2,roof,u,h+.09+lift,f*1.99,.079,.1,.079,pi/2);if(j%6===0)ball(gold,u,h+.09+lift,f*2.05,.036,.036,.036)}
 }}
 box(roof,0,h+1,0,4.59,.19,.23)
 for(let j=-10;j<=10;j++)box(j%4==0?'#ffe2a7':['#b63728','#277c75','#cf6727','#5e8193','#ae3756','#467669'][i],j*.18,2.54,1.75,.182,.11,1,-0+.26)
 sign(shops[i][0])
 if(!level){
  for(let j=-10;j<=10;j++)box(j%2?wood:'#894529',j*.17,1,1.52,.165,2,.08)
  box(oak,0,.25,1.79,3.7,.46,.5)
  return
 }
 if(store.decor){
  const ornament=[null,flowerStand,festivalLantern,iceLotus][store.decor]
  for(const side of [-1,1])ornament(side*1.67)
 }
 if(level>=2){box(gold,0,.71,2.26,3.6,.05,.035);box(gold,0,.12,2.26,3.6,.05,.035)}

 box(oak,0,.39,1.86,3.58,.78,.74);box(wood,0,.77,1.86,3.73,.09,.83)
 for(let j=-8;j<=8;j++)box(wood,j*.2,.39,2.24,.023,.72,.04)
 const visibleStock=Math.min(6,store.stock+(store.special||0))
 for(let j=0;j<visibleStock;j++){
 let u=(j-(visibleStock-1)/2)*.59
 tube(oak,u,.92,1.95,.316,.23);tube(gold,u,1,1.95,.32,.026)
 if(i===0){tube(oak,u,1.055,1.95,.304,.09);tube(gold,u,1.114,1.95,.313,.02)}
 if(i==5)flowers(u,1.06,1.95)
 else if(i==3)add(2,[red,gold,'#4ea495','#b370a0','#4981a1'][(j+2)%5],u,1.16,1.95,.19,.59,.19,pi/2)
 else if(i==4){for(let k=-1;k<=1;k++){tube(gold,u+k*.153,1.32,2,.012,.67);for(let t=0;t<4;t++)ball(red,u+k*.153,1.25+t*.133,2,.073,.073,.073)}}
 else if(i==1){tube('#8dbbb0',u,1.19,2,.18,.29);tube(gold,u,1.34,2,.15,.05)}
 else for(let k=0;k<7;k++)ball(i?[red,'#ffa61f','#98b348'][(j+3)%3]:'#ffefcb',u+.18*Math.cos(k),1.1+(k==6?.15:0),1.95+.18*Math.sin(k),.115,.115,.115)
 }
}
function person(x,y,z,a,i){
 group(x,y,z,a);let c=[red,'#297884','#da7894','#558acc','#ee9728'][i%5]
 tube(c,0,.35,0,.237,.61,3);tube(gold,0,.4,0,.176,.069)
 ball(dark,0,.876,-.022,.294,.309,.277);ball('#ffcca2',0,.83,.069,.268,.234,.237)
 ball(dark,0,1.18,-.04,.126,.135,.13);tube(c,0,1.139,-.04,.13,.045)
 for(let j of [-1,1]){
 ball(dark,.098*j,.836,.285,.027,.041,.019);ball('#f59286',.15*j,.782,.255,.039,.022,.016)
 ball(c,.183*j,.49,.081,.097,.165,.118);ball('#ffd3ad',.18*j,.432,.167,.064,.064,.064)}
}
for(let a of [-1,1]){
 group(a*5.8,0,0);box('#907568',0,-.67,0,6.6,1.17,15.6)
 for(let j=0;j<11;j++)for(let k=0;k<20;k++)box(['#e2ccb2','#dfc7ae','#cdbfaa'][Math.floor(r()*3)],(j-5)*.6,-.058,(k-9.5)*.78,.588,.114,.77)
 for(let k=0;k<24;k++)for(let j=0;j<4;j++)box(j==0?stone:'#948886',-a*3.28,-.06-j*.304,(k-11.5)*.65,.29,.295,.638)
 for(let i=0;i<3;i++)shop(a*7.25,(i-1)*4.91,-a*pi/2,i+(a==1?3:0))
 street=true
 for(let j of [-7,-2.7,3.2,7]){
 group(a*2.99,0,j);tube(wood,0,1.25,0,.13,2.5)
 for(let b of [-1,1])add(2,wood,b*.39,1.93,0,.082,1.4,.082,0,0,-b*.66)
 for(let k=0;k<156;k++){
 let u=r()*6.28,v=r()**.5,w=.058+r()*.134
 ball((j==3.2||j==-7?pink:green)[k%3],v*1.22*Math.cos(u),2.65+r()*.7-v*.57,v*.96*Math.sin(u),w*1.2,w*.7,w,0,r()*3,r()-.5)}
 flowers(0,.04,0,54)
 for(let f=0;f<24;f++){let t=r()*6.28;ball(pink[f%3],r()*2-1,.024,r()*1.5-.75,.045,.012,.03,0,t)}
 for(let u of [-1,1]){add(2,wood,u*.62,2.24,.1,.044,1,.044,.3,0,-u*.87);flowers(u*.48,.015,.03,15)}
 }
 street=false
 for(let i=0;i<3;i++)if(c.stores[i+(a===1?3:0)].level)person(4.53*a,0,(i-1)*4.91+.64,a*1.52,i+2)
 street=true
 for(let j of [-6,-4,-1.7,1.6,4.45,5.61].slice(0,2+Math.min(c.sales,4)))person(a*(3.68+r()*.81),0,j,r()*5,j*100+704)
 street=false
}
group()
for(let i=-12;i<=12;i++){
 let x=i*.268,y=1.13-.0078*i*i
 box(stone,x,y-.139,0,.273,.28,1.86)
 for(let a of [-1,1]){
 box('#c5b59e',x,y+.12,a*.86,.27,.31,.128)
 box('#f5dec2',x,y+.319,a*.86,.29,.113,.167,0,0,-.058*i)
 if(i%4==0){box(stone,x,y+.257,a*.86,.195,.56,.195);ball('#f1d4a5',x,y+.56,a*.86,.124,.125,.124)}
 }
}
for(let i=-12;i<=12;i++){
 let t=i*.123;box('#b6a895',2.55*Math.sin(t),-1.27+1.95*Math.cos(t),0,.34,.69,1.76,0,0,-t)
}
person(-.76,1.07,0,.7,0);person(.75,1.07,0,-.8,1)
group(-3.9,0,-7.12)
for(let k=-1;k<=1;k++){tube(oak,k*.52,.32,0,.25,.65);ball('#fff5c2',k*.52,.64,0,.24,.08,.24)}
sign('粮栈',-1.06);G.children.at(-1).position.z=.28
for(let u of [-1,1])box(wood,u*.78,.57,.22,.06,1.14,.06)
// A small ginger cat at the landing.
group(3.64,0,6.22,-.8)
ball('#e49734',0,.24,0,.23,.25,.19);ball('#fff0c6',0,.24,.09,.15,.2,.125)
ball('#eea642',0,.55,.03,.257,.228,.225)
for(let a of [-1,1]){
 tube('#e6903e',.157*a,.735,.045,.082,.178,3)
 ball(dark,.095*a,.567,.236,.026,.032,.018)
 ball('#fff2ce',.065*a,.487,.232,.077,.051,.031)
}
ball('#d35649',0,.518,.255,.032,.026,.022)
for(let j=0;j<10;j++)ball(j>6?'#fff5df':'#dd822e',.13+.245*Math.sin(j*.31),.135+.04*j,-.145,.066,.069,.072)
// The captain, trader and bookkeeper can be found before recruitment.
person(3.18,0,5.45,-1.3,1)
person(-4.25,0,2.06,.7,4)
person(-3.15,0,-6.42,.28,2)
if(c.settle==='jobs'){
 person(3.9,0,6.76,-1,3)
 group(3.43,.66,6.76);box(oak,0,0,0,.47,.42,.48)
 person(-4.55,0,-.56,1.21,2)
}else if(c.settle==='food'){
 for(let i=0;i<3;i++){
  const x=-3.95+i*.52
  person(x,0,-5.18,.1,i)
  group(x,.47,-4.93);tube('#a7eeee',0,0,0,.149,.13);tube('#fff1ba',0,.07,0,.127,.02)
 }
}
group(.8,0,6.99)
if(c.stage==="done"&&teamReady(c)){
 for(let i=0;i<3;i++){
  ball('#ffe8b5',.26+i*.34,-.31,.02,.19,.21,.22)
  tube(oak,.26+i*.34,-.13,.02,.08,.05)
  box(oak,.55,-.36+i*.092,.43,1.04,.086,.14)
 }
}
for(let j=0;j<10;j++)box(oak,j*.18,-.55,0,.175,.14,1.23)
for(let u of [-1,1])tube(wood,0,-.56,u*.56,.074,.95)
group(0,0,-7.32)
for(let u of [-1,1]){tube(red,u*2.76,.8,0,.15,3.7);lamp(u*2.17,2.05,0)}
box(wood,0,2.43,0,6.1,.29,.34)
for(let j=-24;j<=24;j++)box(roof,j*.14,2.69+.34*(j/24)**6,0,.136,.14,.96)
group(0,0,-9.27);sign(c.name||'江陵',.19)
if(festival){
 group(0,0,-7.26)
 const ice=new T.MeshStandardMaterial({color:0x86efff,emissive:0x3279aa,metalness:.3,roughness:.16})
 for(let a of [-1,1])for(let j=0;j<9;j++){
 let plume=new T.Mesh(new T.OctahedronGeometry(1),ice)
 plume.scale.set(.145,1.36-j*.074,.155);plume.rotation.z=-a*(.64+.109*j)
 plume.position.set(a*(.88-.043*j),4.28-.147*j,.07*j);G.add(plume)}
 ball('#7bfaff',0,3.74,.2,.26,.79,.2);ball('#adffff',0,4.51,.22,.23,.24,.22)
 ball(gold,.215,4.51,.28,.18,.07,.1)
 ball(dark,.082,4.55,.433,.035,.035,.025)
 for(let j=-1;j<=1;j++){
 ball(gold,j*.083,4.81,.22,.035,.151,.04,0,0,-j*.42)
 ball('#67ddff',j*.25,3.41,.33,.103,.77,.103,0,0,j*.47)
 }
 for(let i=0;i<50;i++)ball('#fff6ab',r()*5-2.5,3+r()*2.8,.1+r(),.022,.022,.022)
}
let shipTarget
for(let z of [-5,5]){
 street=true
 group();for(let i=-10;i<=10;i++){
 let y=3.91+i*i*.004;box(wood,i*.4,y,z,.42,.022,.022,0,0,.03*i)
 if(i%2==0 && Math.abs(i)>2)lamp(.4*i,y-.31,z)
 }
 street=false;boat=z;group(z/6,-.91,z*.78,.17)
 ball(wood,0,0,0,.66,.27,1.98);ball(oak,0,.11,0,.595,.215,1.85)
 for(let i=-9;i<=9;i++){
 let t=i*.173;box(i%4? '#d69447':wood,.58*Math.sin(t),.32+.58*Math.cos(t),-.23,.111,.067,1.55,0,0,-t)
 }
 if(z>0 && teamReady(c)){
  tube(wood,0,1.26,.82,.033,2.13)
  box('#155b87',.402,2.02,.82,.81,.6,.033)
  for(let a=0;a<3;a++)box('#f6fbff',.4,2.02,.82,.044,.43,.058,0,0,a*pi/3)
  for(const y of [1.74,2.3])box(gold,.4,y,.82,.8,.025,.054)
  shipTarget=new T.Mesh(geos[0],new T.MeshBasicMaterial({visible:false}))
  shipTarget.position.set(.92,.39,4.0);shipTarget.scale.set(1.82,2.52,3.97)
  S.add(shipTarget);targets.push(shipTarget)
 }else if(!["idea","shortage","invite","prepare"].includes(c.stage)){
  tube(oak,0,.39,.97,.31,.28);for(let j=0;j<7;j++)ball(gold,.2*Math.cos(j),.56,.97+.2*Math.sin(j),.106,.106,.106)
 }
}
group()
boat=0;for(let j=0;j<224;j++)box('#63cabe',r()*4.6-2.3,-.917,r()*15-7.5,r()*.28,.009,.023)
for(let j=0;j<52;j++){
 let a=j%2?1:-1,x=a*(1.75+r()*.56),z=r()*15-7.5
 tube(green[j%3],x,-.905,z,.07+r()*.12,.028)
 if(j%6===0)for(let f=0;f<6;f++)ball(pink[f%3],x+.07*Math.cos(f),-.84,z+.07*Math.sin(f),.055,.081,.053)
}
box('#168784',0,-1.097,0,5,.342,15.6)
// Fine grain on plaster, cloth and timbers. Keep glowing windows untextured.
const surface=document.createElement("canvas");surface.width=surface.height=128
const ctx=surface.getContext("2d")
ctx.fillStyle="#fff";ctx.fillRect(0,0,128,128)
for(let n=0;n<3400;n++){ctx.fillStyle="rgba(61,39,18,"+r()*.093+")";ctx.fillRect(r()*128,r()*128,.5+5*r(),.8)}
const grain=new T.CanvasTexture(surface)
for(let [key,list] of sets){
 let mat=new T.MeshStandardMaterial({roughness:.82}),o=new T.InstancedMesh(geos[+key[0]],mat,list.length)
 if(key==='0-false')mat.map=grain; if(key.includes('-true')){mat.emissive.set('#ff701e');mat.emissiveIntensity=.68}
 if(key.endsWith(':street'))o.userData.street=true
 if(key.includes(':boat'))o.userData.boat=Number(key.split(':boat')[1]);list.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)});o.castShadow=o.receiveShadow=true;S.add(o)
}
const boats=S.children.filter(o=>o.userData.boat)
const streetscape=S.children.filter(o=>o.userData.street)
const flakes=new T.BufferGeometry()
const points=new Float32Array(300*3)
for(let i=0;i<points.length;i+=3){
 points[i]=18*r()-9;points[i+1]=r()*9;points[i+2]=16*r()-8
}
flakes.setAttribute('position',new T.BufferAttribute(points,3))
const snow=new T.Points(flakes,new T.PointsMaterial({color:0xffffff,size:2,transparent:true,opacity:.79,depthWrite:false}))
S.add(snow)
const camera=typeof previous==="object" && previous || {}
let x,z,yaw,el,size,night=camera.night??festival
function draw(){
 // Clear the line of sight when inspecting a single storefront.
 const close=Math.abs(x)===5.48&&size<4.35&&el<.65
 for(const mesh of streetscape)mesh.visible=!close
 Object.assign(camera,{x,z,yaw,el,size,night});let b=D.clientWidth/(D.clientHeight||1),w=size*Math.max(1,b/1.48)
 Object.assign(C,{left:-w,right:w,top:w/b,bottom:-w/b,near:Math.abs(x)>4?29.9:.1,far:120});C.updateProjectionMatrix()
 const aim=z===-6.5?2.1:1;C.position.set(x+35*Math.sin(yaw)*Math.cos(el),aim+35*Math.sin(el),z+35*Math.cos(yaw)*Math.cos(el));C.lookAt(x,aim,z)
 S.background=new T.Color(night?'#14253e':'#b6d9dc')
 R.render(S,C)
}
function view(i){
 const side=c.selected<3?-1:1
 const views=[[0,0,.26,.88,10.6],[-4.8,0,1.18,.46,4.9],[4.7,0,-1.19,.46,5],[0,0,.15,.41,5]]
 views.shop=[side*5.48,(c.selected%3-1)*4.91,-side*1.51,.30,3.25]
 views.boat=[1,4.7,.43,.66,4.6];views.grain=[-4,-5.3,.35,.66,4.6];views.festival=[0,-6.5,.12,.45,7.85]
 ;[x,z,yaw,el,size]=views[i]||views[0]
}
for(let a of [-1,1])for(let j of [-5,0,5]){let light=new T.PointLight(0xff882a,0,6);light.position.set(4.55*a,2.1,j);S.add(light)}
function lightScene(){
 sky.intensity=night?.94:1.65;sun.intensity=night?.48:2.35;sky.color.set(night?'#739cff':'#fffaff')
 S.children.forEach(o=>{if(o.isPointLight)o.intensity=night?12:0})
}
let P=new Map,A=R.domElement,clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
function dist(){let [a,b]=P.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)||1}
let tap;A.onpointerdown=e=>{tap=P.size?null:e;A.setPointerCapture(e.pointerId);P.set(e.pointerId,e)}
A.onpointercancel=e=>{tap=null;P.delete(e.pointerId)}
A.onpointerup=e=>{
 P.delete(e.pointerId)
 if(!tap||Math.hypot(tap.clientX-e.clientX,tap.clientY-e.clientY)>6)return
 const bounds=A.getBoundingClientRect(),ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2((e.clientX-bounds.left)/bounds.width*2-1,1-(e.clientY-bounds.top)/bounds.height*2),C)
 ray.near=C.near
 const target=ray.intersectObjects(targets,false)[0]
 if(shipTarget && target?.object===shipTarget){
  D.closest('.c5').querySelector('[data-action="c5-routes"]')?.click()
  return
 }
 if(target)D.closest('.c5').querySelectorAll('[data-action="c5-select"]')[target.object.userData.shop]?.click()
}
A.onpointermove=e=>{let a=P.get(e.pointerId);if(!a)return;let d=P.size>1?dist():0;P.set(e.pointerId,e)
if(d)size=clamp(size*d/dist(),2,19);else{yaw-=(e.clientX-a.clientX)*.007;el=clamp(el+(e.clientY-a.clientY)*.006,.16,1.48)}draw()}
A.onwheel=e=>{size=clamp(size*Math.exp(e.deltaY*.001),2,19);draw()}
const resize=()=>{R.setPixelRatio(Math.min(devicePixelRatio,1.75));R.setSize(D.clientWidth,D.clientHeight);draw()}
if(camera.size)({x,z,yaw,el,size}=camera)
else view(previous??(c.trip||c.showRoutes||c.stage==="prepared"?'boat':festival?'festival':0))
lightScene()
const observer=new ResizeObserver(resize)
observer.observe(D);resize()
R.shadowMap.autoUpdate=false
R.shadowMap.needsUpdate=true
let frame,last=0
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const panel=D.closest('.c5')
function sailing(){
 if(!c.trip)return
 const progress=Math.min(1,Math.max(0,(Date.now()-c.trip.start)/tripTime))
 const label=panel.querySelector('#c5-sailing')
 const text=progress===1?'Welcome back! · 商船已到岸':progress<.22?'Off we go! · 商队出发':progress<.66?'On the river · 航行中':'Going home · 商船返航'
 if(label.textContent!==text)label.textContent=text
 panel.querySelector('#c5-distance').value=progress*100
 panel.querySelector('[data-action="c5-unload"]').disabled=progress<1
 if(!reduced)for(const mesh of boats)if(mesh.userData.boat>0){
  mesh.position.z+=4.5*Math.sin(pi*progress)**2
 }
}
const timer=c.trip&&reduced?setInterval(sailing,250):null
function animate(time){
 frame=requestAnimationFrame(animate)
 if(document.hidden || time-last<65)return
 last=time
 for(const boat of boats){
   const phase=time*.001+boat.userData.boat
   boat.position.y=.038*Math.sin(phase*1.53)
   boat.position.z=.34*Math.cos(phase*.49)
 }
 for(let j=1;j<points.length;j+=3){
   points[j]-=.031
   if(points[j]<0)points[j]=9
 }
 snow.position.x=.32*Math.sin(time*.0006)
 flakes.attributes.position.needsUpdate=true
 sailing()
 R.render(S,C)
}
if(!reduced)frame=requestAnimationFrame(animate)
function dispose(){
 clearInterval(timer)
 cancelAnimationFrame(frame);R.shadowMap.autoUpdate=true;observer.disconnect()
 S.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
 sun.shadow.dispose()
 A.remove()
}
dispose.camera=camera
dispose.focusView=i=>{if(i===4){night=!night;lightScene()}else view(i);draw()}
return dispose
}
