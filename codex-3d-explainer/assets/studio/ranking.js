import * as T from 'three'
import {RoundedBoxGeometry as Box} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {gsap} from 'gsap'
window.gsap=gsap
const scene=new T.Scene(),cam=new T.PerspectiveCamera(37,16/9,.1,120), r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
r.setSize(1600,900);window.stage=r.domElement
const mesh=(g,c,p,x,y,z)=>{let m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.78}));m.position.set(x,y,z);p.add(m);return m}
const ball=(p,c,x,y,z,a,b=a,d=a)=>{let m=mesh(new T.SphereGeometry(1,24,16),c,p,x,y,z);m.scale.set(a,b,d);return m}
scene.add(new T.HemisphereLight(0xfffaff,0xffd8e7,1.92))
for(let [x,y,z,i,col] of [[-5,8,4,2.02,0xfff4df],[4,5,-3,2.5,0xfffaff]]){
let l=new T.DirectionalLight(col,i);l.position.set(x,y,z);scene.add(l)}
let sh=document.createElement('canvas');sh.width=sh.height=128;let ctx=sh.getContext('2d'),gr=ctx.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#28205499');gr.addColorStop(1,'#28205400');ctx.fillStyle=gr;ctx.fillRect(0,0,128,128)
let dark=0x201937
let blocks=[1.22,1.72,2.3,3,4.25].map((h,i)=>{
let p=new T.Group();scene.add(p);p.position.x=(i-2)*1.54
let mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(sh),transparent:true,depthWrite:false})
let s=new T.Mesh(new T.PlaneGeometry(3.4,3.1),mat);s.rotation.x=-Math.PI/2;p.add(s)
let m=mesh(new Box(1.41,h,1.36,5,.2),[0x379eff,0x21d3a4,0xad8bff,0xff5845,0xffb51d][i],p,0,h/2,0)
for(let k of [-1,1]){
ball(m,dark,.264*k,h/2-.46,.682,.07,.115,.035)
ball(m,0xffffff,.264*k-.017,h/2-.415,.715,.022)
ball(m,0xff7872,.44*k,h/2-.61,.677,.105,.053,.021)
}
mesh(new T.TorusGeometry(.114,.025,8,24,2.65),dark,m,0,h/2-.55,.69).rotation.z=3.39
let a=document.createElement('canvas');a.width=256;a.height=128;let g=a.getContext('2d');g.font='italic 1000 100px Arial';g.textAlign='center';g.fillStyle='white';g.fillText('0'+(5-i),128,101)
let label=new T.Mesh(new T.PlaneGeometry(.85,.425),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(a)}));m.add(label);label.position.set(0,h/2-.94,.687)
if(i===4){
let shape=new T.Shape();[[-.44,0],[-.59,.55],[-.24,.32],[0,.72],[.24,.32],[.59,.55],[.44,0]].forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath()
let crown=mesh(new T.ExtrudeGeometry(shape,{depth:.28,bevelSize:.04,bevelThickness:.04,bevelSegments:4}),0xff5032,m,0,h/2+.09,-.14);crown.rotation.z=-.14
for(let x of [-.59,0,.59])ball(crown,0xffb518,x,x?.55:.72,.14,.1)
ball(crown,0xfff6b1,0,.23,.31,.102)
}
return {m,h}})
let poses=[[ -5,5.6,12,0,2,0],[-4.6,1.55,3.35,-3,.72,0],[1.52,.46,5.7,2.33,3.44,0]]
window.draw3=(t,mode='run')=>{
let ease=gsap.parseEase('power2.inOut'),cl=x=>Math.min(1,Math.max(0,x)),u=ease(cl(t-2)),v=gsap.parseEase('power1.inOut')(cl((t-3)/1.5))
if(mode==='still'||mode==='bad'||mode==='grow')u=v=0
let pos=poses[0].map((x,i)=>x+(poses[1][i]-x)*u+(poses[2][i]-poses[1][i])*(mode==='lost'&&i>=3?0:v))
cam.position.set(...pos.slice(0,3));cam.lookAt(...pos.slice(3))
blocks.forEach(({m,h},i)=>{
let k=mode==='still'?1:.08+.92*gsap.parseEase('back.out(1.45)')(cl((t-.1*i)/.84))
m.scale.y=k;m.position.y=mode==="bad"?.03:k*h/2
})
r.render(scene,cam);return r.domElement}
