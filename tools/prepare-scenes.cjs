// Convert the original artwork to native browser animations once, off the main thread.
// Re-run with node tools/prepare-scenes.cjs when a source sprite sheet changes.
const fs=require('node:fs')
const sharp=require('sharp')
const source='public/pixelart/', dest='public/scenes/'
fs.mkdirSync(dest,{recursive:true})
const options={lossless:true,effort:4}
async function frames(name,target,width){
 const {frames}=JSON.parse(fs.readFileSync(source+name+'.json'))
 const data=Object.values(frames)
 const {w,h}=data[0].frame,height=Math.round(h*width/w)
 const {data:raw,info}=await sharp(source+name+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true})
 const vertical=[]
 for(const {frame:{x,y}} of data){
  const buf=Buffer.alloc(w*h*4)
  for(let row=0;row<h;row++){
   const start=((y+row)*info.width+x)*4
   raw.copy(buf,row*w*4,start,start+w*4)
  }
  const pixels=await sharp(buf,{raw:{width:w,height:h,channels:4}}).resize(width,height,{kernel:'nearest'}).raw().toBuffer()
  vertical.push(pixels)
 }
 const img=sharp(Buffer.concat(vertical),{raw:{width,height:height*vertical.length,pageHeight:height,channels:4}})
 const out=await img.webp({...options,loop:0,delay:data.map(x=>x.duration)}).toFile(dest+target+'.webp')
 const meta=await sharp(dest+target+'.webp',{animated:true}).metadata()
 console.log(target,out.size,meta.pages,meta.pageHeight)
 // WebP coalesces identical frames, so compare the total loop time.
 if(meta.delay.reduce((s,x)=>s+x,0)!==data.reduce((s,x)=>s+x.duration,0))throw Error('duration mismatch')
 await sharp(vertical[0],{raw:{width,height,channels:4}}).webp(options).toFile(dest+target+'-still.webp')
}
;(async()=>{
 for(const name of ['day/sky1','day/sky2','day/sky3','landscape/sun1','landscape/mountains','night/mountains-night','night/moon','landscape/muggymask-day','landscape/muggymask-day-stormy',...['night','clouds'].flatMap(s=>[1,2,3].map(i=>s+'/cloud'+i))]){
  await sharp(source+name+'.png').resize(580,320,{kernel:'nearest'}).webp(options).toFile(dest+name.replace('/','-')+'.webp')
 }
 await sharp('public/images/portrait.jpeg').rotate().resize({width:840,withoutEnlargement:true}).webp({quality:79,effort:6}).toFile(dest+'portrait.webp')
 await frames('night/night-sky','night',580)
 await frames('space/spacesprites','stars-small',768)
 await frames('space/spacesprites','stars',1920)
 await frames('rain/rainy-sky-day','rain',1160)
 await frames('storm/stormy-sky-day','storm',1160)
})()
