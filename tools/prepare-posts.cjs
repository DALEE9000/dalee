const fs=require('fs'),sharp=require('sharp')
const data=require('../app/writing/cached-posts.json')
async function render(post,i){
 if(!post.image||new URL(post.image).origin!=='https://substackcdn.com')return
 let r=await fetch(post.image,{signal:AbortSignal.timeout(12000)})
 if(!r.ok)return
 let buffer=Buffer.from(await r.arrayBuffer())
 let f='scenes/post-'+i+'.webp'
 let out=await sharp(buffer).rotate().resize({width:640,withoutEnlargement:true}).webp({quality:82}).toFile('public/'+f)
 post.original=post.image
 post.image='/'+f
 console.log(buffer.length,out.size)
}
;(async()=>{for(let i=0;i<data.length;i+=3)await Promise.allSettled(data.slice(i,i+3).map((p,k)=>render(p,i+k)))
fs.writeFileSync('app/writing/cached-posts.json',JSON.stringify(data,null,2))})()
