const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {spawn,spawnSync}=require('node:child_process'),{once}=require('node:events')
const {chromium}=require('playwright-core')
async function run(){
 const file=process.argv[3]||'film.json',cfg=JSON.parse(fs.readFileSync(file,'utf8')),fps=cfg.fps
 if(!Number.isInteger(fps)||fps<1||fps>120||!cfg.scenes?.length)throw Error('请检查 fps 和 scenes')
 let n=0,sec=0
 for(const s of cfg.scenes){
  if(!Number.isFinite(s.seconds)||s.seconds<=0)throw Error('无效时长')
  s.first=n;sec+=s.seconds;s.end=n=Math.round(sec*fps)
  if(n<=s.first)throw Error('单镜头至少一帧')
 }
 let out=path.resolve('out',path.parse(file).name)
 fs.mkdirSync(out,{recursive:true})
 const save=(file,data)=>fs.writeFileSync(path.join(out,file),data)
 const stamp=f=>new Date(Math.round(f/fps*1000)).toISOString().slice(11,23).replace('.',',')
 save('captions.srt',cfg.scenes.filter(s=>s.caption).map((s,i)=>[i+1,stamp(s.first)+' --> '+stamp(s.end),s.caption,''].join('\n')).join('\n'))
 const code=require('esbuild').buildSync({entryPoints:['app.js'],bundle:true,write:false,platform:'browser'}).outputFiles[0].text
 save('scene.js','window.config='+JSON.stringify(cfg)+';\n'+code)
 save('index.html','<!doctype html><meta charset="utf-8"><body style="margin:0"><div data-composition-id="film" data-start="0" data-duration="'+n/fps+'" data-fps="'+fps+'" data-width="1600" data-height="900" style="width:1600px;height:900px"><canvas width="1600" height="900" id="art"></canvas></div><script src="scene.js"></script></body>')
 const b=await chromium.launch({...process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'},args:['--enable-unsafe-swiftshader']})
 let ff
 try{
  let err;const p=await b.newPage();p.on('pageerror',e=>err=e)
  await p.goto(pathToFileURL(path.join(out,'index.html')).href)
  const frame=async(i,clean=false)=>{
   if(err)throw err
   return Buffer.from(await p.evaluate(([j,c])=>window.frame(j,c),[i,clean]),'base64')
  }
  for(const [i,s] of cfg.scenes.entries()){
   let j=s.first+Math.floor(.66*(s.end-s.first))
   save('shot-'+(i+1)+'.jpg',await frame(j))
   save('clean-'+(i+1)+'.jpg',await frame(j,true))
  }
  if(process.argv[2]==='check')return
  const args=['-v','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0']
  const tracks=[cfg.voice,cfg.bed].filter(Boolean)
  for(const a of tracks){
   if(!fs.statSync(a).isFile())throw Error(a)
   const probe=spawnSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',path.resolve(a)],{encoding:'utf8'})
   if(probe.status!==0)throw Error('ffprobe 无法读取 '+a)
   if(a===cfg.voice&&Number(probe.stdout)>n/fps+.08)throw Error('旁白长于时间轴，请先按实际配音调整镜头时长')
   args.push('-i',path.resolve(a))
  }
  if(tracks.length){
   let filters=tracks.map((a,i)=>'['+(i+1)+':a]volume='+Number(a===cfg.bed?(cfg.bedGain??.5):1)+',apad,atrim=duration='+n/fps+'[s'+i+']')
   filters.push(tracks.map((_,i)=>'[s'+i+']').join('')+'amix=inputs='+tracks.length+':normalize=0,alimiter=limit=0.9:level=0:latency=1[a]')
   args.push('-filter_complex',filters.join(';'),'-map','0:v','-map','[a]','-c:a','aac','-b:a','192k')
  }
  ff=spawn('ffmpeg',[...args,'-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-preset','veryfast','-movflags','+faststart',path.join(out,'video.mp4')],{stdio:['pipe','inherit','inherit']})
  let done=once(ff,'close');ff.stdin.on('error',e=>err=e)
  for(let i=0;i<n;i++)if(!ff.stdin.write(await frame(i)))await once(ff.stdin,'drain')
  ff.stdin.end();if((await done)[0]!==0)throw Error('FFmpeg 导出失败')
  console.log(out,n,'frames',n/fps,'seconds')
 }finally{if(ff&&ff.exitCode===null)ff.kill();await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
