import * as T from 'three'
import {RoundedBoxGeometry as Box} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const {sin,cos,PI:P}=Math, tau=2*P,cl=x=>Math.min(1,Math.max(0,x)),s=x=>cl(x)**2*(3-2*cl(x)),mix=(a,b,t)=>a+(b-a)*t
const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(1600,900)
const scene=new T.Scene, cam=new T.PerspectiveCamera(32,16/9,.1,120),white=0xf9fbff,ink=0x14203e,orange=0xff4c1b,yel=0xffb812,teal=0x06c7ae,blue=0x3652e4,coal=0x091126
let sky=new T.HemisphereLight(0xfffaff,0xb6beed,1.6);scene.add(sky)
function sun(x,y,z,c,i){let l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l);return l}
let key=sun(-5,7,5,0xffeddb,2.35),rim=sun(4,4,-4,0xffedcc,3.7),fill=sun(2,-1,3,0xd6f9ff,.54)
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
function group(p,...a){return add(p,new T.Group,...a)}
let mats={}
function mesh(p,g,c,...a){return add(p,new T.Mesh(g,c.isMaterial?c:(mats[c]??=new T.MeshStandardMaterial({color:c,roughness:.36,metalness:.07}))),...a)}
const orb=new T.SphereGeometry(1,32,20)
function ball(p,c,x,y,z,a,b=a,d=a){let m=mesh(p,orb,c,x,y,z);m.scale.set(a,b,d);return m}
function box(p,c,x,y,z,w,h,d,b=.09){return mesh(p,new Box(w,h,d,3,b),c,x,y,z)}
function tube(p,c,x,y,z,a,b,h,axis='y'){let m=mesh(p,new T.CylinderGeometry(a,b,h,48),c,x,y,z);if(axis=='x')m.rotation.z=-P/2;if(axis=='z')m.rotation.x=P/2;return m}
function ring(p,c,x,y,z,a,b,axis='z'){let m=mesh(p,new T.TorusGeometry(a,b,12,56),c,x,y,z);if(axis=='x')m.rotation.y=P/2;if(axis=='y')m.rotation.x=P/2;return m}
function arc(p,c,pts,d){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),30,d,10,false),c)}
let sh=document.createElement('canvas');sh.width=sh.height=128;let ctx=sh.getContext('2d'),gr=ctx.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#111242aa');gr.addColorStop(.55,'#1824534a');gr.addColorStop(1,'#20224c00');ctx.fillStyle=gr;ctx.fillRect(0,0,128,128)
const shadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(sh),transparent:true,depthWrite:false})
function shade(p,x,y,z,w,d){let m=mesh(p,new T.PlaneGeometry(w,d),shadowMat,x,y,z);m.rotation.x=-P/2;return m}
let glow=new T.MeshBasicMaterial({color:0x5bfffa}),pearl=new T.MeshBasicMaterial({color:0xffffff})
function robot(p){
 let root=group(p),head=group(root,0,.83,0),eyes=[],arms=[]
 box(head,white,0,0,0,2.68,1.97,1.84,.62)
 box(head,ink,0,-.02,.52,2.53,1.72,1.05,.49)
 box(head,coal,0,-.02,.7,2.4,1.54,.78,.38)
 tube(head,ink,0,1.17,0,.045,.045,.55);ball(head,orange,0,1.49,0,.177)
 box(head,orange,0,.98,.04,.54,.12,.48,.06)
 for(let k of [-1,1]){
 tube(head,ink,1.31*k,0,0,.52,.52,.24,'x');tube(head,orange,1.47*k,0,0,.44,.44,.22,'x');tube(head,yel,1.59*k,0,0,.26,.26,.05,'x')
 eyes.push(box(head,glow,.48*k,.05,1.103,.22,.51,.06,.03))
 ball(head,0xff6d56,.76*k,-.23,1.096,.139,.054,.025)
 let a=group(root,k*.92,-.52,0);arms.push(a);ball(a,ink,0,0,0,.25);tube(a,orange,0,-.35,0,.19,.22,.52);ball(a,white,0,-.68,0,.345);ball(a,white,-.25*k,-.60,.15,.143)
 tube(root,ink,k*.39,-1.45,0,.18,.2,.43)
 box(root,orange,k*.42,-1.72,.065,.72,.46,.98,.2)
 box(root,ink,k*.42,-1.917,.065,.72,.12,.96,.055)
 }
 arc(head,glow,[[-.18,-.20,1.1],[0,-.31,1.1],[.18,-.20,1.1]],.037)
 tube(root,ink,0,-.18,0,.46,.45,.32)
 box(root,white,0,-.8,0,1.74,1.25,1.27,.38)
 box(root,orange,0,-.81,.63,1,.57,.135,.06)
 for(let i=0;i<3;i++)box(root,white,-.24+i*.24,-.81,.71,.12,.29,.04,.019)
 return {root,pose(t,w=1){head.rotation.y=.21*sin(t*2);head.rotation.z=.094*cos(t*2.6);arms[0].rotation.z=-.5-.16*cos(3*t);arms[1].rotation.z=.56+w*(1.64+.4*sin(6*t));eyes.forEach(e=>e.scale.y=1-.92*Math.max(0,cos(3*t+1))**90)}}
}
let toy=group(scene),bot=robot(toy);shade(toy,0,-2.16,0,5,2.9)
function gear(p,x,y,z,c,N=12,R=.87){
 let o=group(p,x,y,z)
 let path=new T.Shape
 for(let i=0;i<N;i++)for(let j=0;j<4;j++){let a=(i+[0,.12,.46,.58][j])*tau/N,r=R+([1,2].includes(j)?.09:-.09);path[i+j?'lineTo':'moveTo'](cos(a)*r,sin(a)*r)}
 path.closePath();let hole=new T.Path();hole.absarc(0,0,R*.55,0,tau,true);path.holes.push(hole)
 mesh(o,new T.ExtrudeGeometry(path,{depth:.24,bevelThickness:.024,bevelSize:.022,bevelSegments:2}),c,0,0,-.12)
 for(let j=0;j<3;j++)box(o,c,0,0,0,R*1.31,.126,.165,.03).rotation.z=j*P/3
 tube(o,ink,0,0,0,.23,.23,.38,'z');tube(o,white,0,0,.20,.12,.12,.08,'z');return o}
const plant=group(scene)
box(plant,ink,0,-1.18,0,9,.85,2,.39);box(plant,teal,0,-1.26,.93,8.8,.64,.25,.12)
let wheels=Array.from({length:13},(_,j)=>{let root=group(plant,(j-6)*.65,-1.22,1.1);tube(root,ink,0,0,0,.244,.244,.12,'z');box(root,white,0,0,.085,.33,.063,.04,.02);return root})
let belt=Array.from({length:27},()=>box(plant,0x445477,0,-.74,0,.28,.14,1.98,.045))
for(let k of [-1,1]){box(plant,orange,3.47*k,-1.92,0,.65,.9,1.48);box(plant,ink,3.47*k,-2.31,0,1,.2,1.74)}
shade(plant,0,-2.43,0,13,5)
let gears=[gear(plant,-3,1.32,-1.5,orange),gear(plant,-1.63,2.39,-1.5,yel),gear(plant,3.44,.96,-1.5,teal)]
let small=robot(plant);small.root.scale.setScalar(.57)
let parcel=box(plant,yel,0,-.24,0,.83,.85,.89);box(parcel,orange,0,.02,0,.18,.86,.91)
let shoulder=group(plant,2.95,-.65,-.67);tube(plant,ink,2.95,-.45,-.67,.59,.78,.53)
function link(a,h){box(a,yel,0,h/2,0,.55,h,.61,.17);box(a,orange,0,h/2,.312,.25,h*.61,.07);tube(a,ink,0,0,0,.39,.39,.82,'z');tube(a,white,0,0,.45,.24,.24,.1,'z');return group(a,0,h,0)}
let elbow=link(shoulder,2.54),claw=link(elbow,1.76);tube(claw,ink,0,0,0,.33,.33,.73,'z')
for(let k of [-1,1])box(claw,orange,.28*k,-.41,0,.155,.6,.38).rotation.z=-.38*k
const laptop=group(scene),lid=group(laptop,0,-1.31,-1.5)
box(laptop,0x97a4c5,0,-1.47,0,5.82,.24,3.43,.11);box(laptop,ink,0,-1.36,-.44,5.18,.05,1.85)
for(let j=0;j<5;j++)for(let k=0;k<14;k++)box(laptop,0x414762,(k-6.5)*.36,-1.315,(j-2)*.34-.44,.32,.06,.28,.025)
box(laptop,0xbdc8d9,0,-1.34,1,1.95,.03,1)
box(lid,ink,0,1.79,0,5.82,3.58,.21,.105)
box(lid,blue,0,1.79,.109,5.47,3.23,.035)
let doc=group(laptop);box(doc,white,0,0,0,1.3,1.66,.14)
for(let j=0;j<4;j++)box(doc,j===0?orange:ink,-.09,.45-j*.28,.09,j===0?.8:.88,.11,.06)
shade(laptop,0,-1.65,0,9,6)
let ear=group(scene),shell=group(ear),mag=group(ear),coil=group(ear),dia=group(ear),tip=group(ear)
ball(shell,white,-.27,0,0,.92,1.18,1.18)
tube(shell,teal,.03,0,0,1.148,1.15,.078,'x')
tube(shell,ink,.081,0,0,1.06,1.06,.075,'x')
ball(shell,ink,-.64,.17,.966,.18,.07,.035).rotation.y=-.47
box(shell,white,-.62,-1.36,.07,.84,2.96,.81,.39).rotation.z=-.117
tube(shell,teal,-.77,-2.59,.07,.366,.36,.088).rotation.z=-.117
ball(shell,ink,-.69,-1.48,.48,.09,.28,.035)
tube(mag,ink,0,0,0,.96,.96,.38,'x')
tube(mag,0x586986,.222,0,0,.813,.813,.12,'x')
tube(mag,coal,.291,0,0,.686,.686,.05,'x');tube(mag,0x95a9d5,.341,0,0,.46,.46,.19,'x')
for(let i=0;i<11;i++)ring(coil,i%2?0xff7b13:0xeb480d,i*.044-.22,0,0,.578,.035,'x')
tube(dia,teal,0,0,0,.898,.92,.067,'x');ring(dia,ink,0,0,0,.887,.062,'x')
for(let i=0;i<3;i++)ring(dia,0x62ffe9,.036,0,0,.61+i*.087,.03,'x')
ball(dia,0x65fff4,.04,0,0,.2,.581,.581)
tube(tip,white,.37,0,0,.55,1.106,.71,'x')
ring(tip,0xb8ccd2,.03,0,0,1.042,.095,'x');tube(tip,ink,.8,0,0,.52,.52,.31,'x');ring(tip,teal,.99,0,0,.545,.217,'x')
tube(tip,0x192948,1.14,0,0,.369,.369,.084,'x')
for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(i*i+j*j<12)ball(tip,0x637997,1.19,i*.095,j*.095,.022)
let former=tube(ear,new T.MeshStandardMaterial({color:0xffebbb,transparent:true,opacity:.48}),0,0,0,.54,.54,1,'x')
let domino=group(scene),tiles=Array.from({length:10},(_,i)=>{
 let d=group(domino,i*.89-3.5,0,0);box(d,[teal,orange,yel,blue,white][i%5],0,1,0,.255,2,1.04,.085)
 for(let j of [-1,1])for(let k of [-1,1])tube(d,ink,.135,1+j*.49,.2*k,.086,.086,.02,'x')
 shade(domino,d.position.x,0,0,1.8,2);return d})
let ball1=ball(domino,orange,-4.5,.5,0,.54);shade(domino,-4.5,0,0,2,2)
const sets={toy,plant,laptop,ear,domino}
window.scene3=(id,t,o={})=>{
 for(let k in sets)sets[k].visible=k===id
 let dark=o.dark||0
 sky.intensity=mix(1.68,.18,dark);key.intensity=mix(2.25,.36,dark);fill.intensity=mix(.52,.03,dark);rim.intensity=mix(3.45,9,dark)
 rim.color.setHex(dark?0x67c4ff:0xfff3d5)
 let view=(x,y,z,a=0,b=0,c=0)=>{cam.position.set(x,y,z);cam.lookAt(a,b,c)}
 if(id==='toy'){
 let a=o.angle??(-.48+.24*sin(t*2)),d=o.d||10.5
 view(d*sin(a),o.high??1.5,d*cos(a),0,.075)
 bot.root.position.y=.09*sin(t*3);bot.root.rotation.z=.045*sin(t*2.2);bot.pose(t)
 }
 if(id==='plant'){
 view(-4+6*t,2.3+cos(t*4)*1.2,12.6,0,.15,0)
 wheels.forEach(m=>m.rotation.z=-13*t);belt.forEach((m,i)=>m.position.x=((i+8*t)%27-13)*.32)
 gears.forEach((m,i)=>m.rotation.z=i===1?3*t+.11:-3*t)
 small.pose(3*t);small.root.position.set(-2.52+2.56*t,.465,.39)
 parcel.position.x=-.91+2.56*t
 shoulder.rotation.z=.24+.33*s(t);elbow.rotation.z=1.51-.55*sin(t*P);claw.rotation.z=-shoulder.rotation.z-elbow.rotation.z}
 if(id==='laptop'){view(-3+5*t,3.86-t*2.45,10-t*2.35);lid.rotation.x=P/2-1.75*s(t*2.2);let v=s((t-.32)*1.83);doc.position.set(-3.5*(1-v),1.15+.28*sin(v*P)-.7*v,1.26-v*2.48);doc.rotation.set(-.18*v,.6*(1-v),-.6*(1-v));doc.scale.setScalar(1.01-v*.18)}
 if(id==='ear'){
 let e=o.open??0,shift=o.vib||0,spin=o.angle??.44
 shell.position.x=-3.67*e+.17*(1-e);mag.position.x=.38-2.28*e+(o.wrong?shift:0);coil.position.x=.66-1.05*e+shift;dia.position.x=.92+.31*e+shift;tip.position.x=.98+1.97*e-.21*(1-e)
 former.visible=!!o.cut;former.scale.y=dia.position.x-coil.position.x-.16; former.position.x=(dia.position.x+coil.position.x+.16)/2;for(let m of [shell,tip])m.visible=!o.cut
 ear.rotation.z=o.tilt??(.33*(1-e));ear.position.y=0;ear.rotation.x=0
 let d=o.d??(8.95+3.2*e),u=o.cx??0
 view(u+d*sin(spin),o.high??1.55,d*cos(spin),u,o.cy??(-.57+.46*e),0)
 }
 if(id==='domino'){
 view(-4.9+5*t,3.8,12,0,.94)
 tiles.forEach((m,i)=>m.rotation.z=-(i===9?1.55:1.12)*s((t-.1-i*.078)/.16))
 ball1.position.x=-4.92+Math.min(t*8,.76);ball1.position.y=.55+Math.max(0,t-.095)*.3}
 r.render(scene,cam);return r.domElement
}
