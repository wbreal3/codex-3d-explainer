const fs=require('node:fs'),path=require('node:path')
const dest=process.argv[2]
if(!dest||fs.existsSync(dest))throw Error('请指定一个尚不存在的工程目录，如 node start.cjs my-film')
fs.cpSync(path.join(__dirname,'..','assets','studio'),dest,{recursive:true,errorOnExist:true,force:false})
console.log('已生成工程',path.resolve(dest),'。进入目录运行 npm ci，再运行 npm run check 和 npm run render。')
