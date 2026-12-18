import './world.js'
import './ranking.js'
const c=document.getElementById('art'),g=c.getContext('2d'),config=window.config
const ease=gsap.parseEase('power2.inOut'),ink=config.ink||'#122144'
function text(s,x,y,size,color,align='center',width=1420){
  g.font='900 '+size+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
  g.fillStyle=color;g.textBaseline='middle';g.textAlign=align;g.fillText(s,x,y,width)
}
function rect(x,y,w,h,r,color){g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function image(m,x=800,y=453,k=.86){g.drawImage(m,x-800*k,y-450*k,1600*k,900*k)}
function draw(n,clean=false){
  const a=config.scenes.find(s=>n>=s.first&&n<s.end)
  const u=(n-a.first)/Math.max(1,a.end-a.first-1),t=n/config.fps
  const grad=g.createRadialGradient(800,395,10,800,395,940)
  grad.addColorStop(0,'#faffff');grad.addColorStop(1,a.bg||config.background||'#86c7ff')
  rect(0,0,1600,900,0,grad)
  let phase=t*9.5
  switch(a.id){
    case 'ear':image(scene3('ear',t,{angle:-2.61+Math.PI*ease(u),d:9.4}),1070,451,.87);break
    case 'explode':{
      let k=ease(Math.min(u*2.4,1))
      image(scene3('ear',t,{angle:.53,d:9.4+3*k,open:k}),1070-270*k,452,.87)
      if(k>.9&&!clean){rect(728,236,6,124,3,ink);text('音圈',731,197,44,ink)}
      break
    }
    case 'driver':
      image(scene3('ear',t,{cut:true,open:.59,angle:.51+.1*Math.sin(t),d:7,vib:.125*Math.sin(phase)}))
      if(!clean)text('结构示意 · 振幅已放大',1510,725,31,ink,'right')
      break
    case 'wave':
      image(scene3('ear',t,{cut:true,open:.34,angle:.26,d:5.65,vib:.16*Math.sin(phase)}),100,463,.67)
      for(let i=0;i<34;i++)for(let j=0;j<12;j++){
        const x=390+i*30+50*Math.sin(phase-i*.45)
        g.fillStyle='#3653d1';g.beginPath();g.arc(x,284+j*30,5.5,0,Math.PI*2);g.fill()
      }
      text('→',1465,223,78,ink)
      g.save();g.translate(1492,440);g.scale(.82,.82)
      const outer=new Path2D('M -73 10 C -140 -260 126 -219 88 -46 C 65 70 25 58 16 131 C 12 225 -99 205 -76 76')
      g.lineWidth=10;g.strokeStyle=ink;g.fillStyle='#ffba8c';g.fill(outer);g.stroke(outer)
      g.stroke(new Path2D('M -34 -43 C -18 -163 82 -102 9 -2 L -22 47'));g.restore()
      break
    case 'rank':image(draw3(u*5.6),800,450,1);break
    case 'plant':case 'laptop':case 'domino':case 'toy':
      image(scene3(a.id,u,a.options||{}),800,465,.81);break
    default:throw Error('请先在 app.js 添加镜头 '+a.id)
  }
  if(!clean&&a.title) {
    if(a.id==='ear')text(a.title,90,400,91,ink,'left',660)
    else text(a.title,78,90,61,ink,'left',1150)
  }
  if(!clean&&a.caption){
    g.font='700 42px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
    let w=Math.min(1500,Math.ceil(g.measureText(a.caption).width)+100)
    rect(800-w/2,792,w,79,19,'#0d1330ee');text(a.caption,800,832,42,'white','center',w-54)
  }
}
let clock={n:0},total=config.scenes.at(-1).end
let tl=gsap.timeline({paused:true}).to(clock,{n:total,duration:total/config.fps,ease:'none',onUpdate:()=>draw(Math.min(total-1,Math.round(clock.n)))})
window.__timelines={film:tl}
window.frame=(n,clean)=>{tl.seek(n/config.fps,true);draw(Math.round(clock.n),clean);return c.toDataURL('image/jpeg',.95).split(',')[1]}
window.addEventListener('hf-seek',e=>tl.seek(e.detail.time,false))
draw(0)
