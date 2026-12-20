// Regenerate locally with "node tools/prepare-weather.cjs".
// Both weather backdrops are prepainted at the original pixel resolution.
// This work never runs in visitors' browsers.
const sharp = require('sharp')
const path = require('node:path')
const width = 580, height = 320
const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
const clamp = t => Math.max(0,Math.min(1,t))
const smooth = x => x*x*(3-2*x)
const lerp = (a,b,t) => a+(b-a)*t
const palette = codes => codes.map(code => [code>>16,(code>>8)&255,code&255])

// Broad low-frequency shapes give the cloud banks volume. The smaller scales
// break up their edges in whole pixels without animating noise over the text.
function atmosphere() {
  let seed=718
  const field = new Float32Array(256*256)
  for(let i=0;i<field.length;i++){
    seed = (Math.imul(seed,1664525)+1013904223)>>>0
    field[i]=seed/4294967296
  }
  return (x,y)=>{
    const u=Math.floor(x),v=Math.floor(y)
    const a=smooth(x-u),b=smooth(y-v)
    const p=(v&255)*256,q=((v+1)&255)*256
    const l=u&255,r=(u+1)&255
    return lerp(lerp(field[p+l],field[p+r],a),lerp(field[q+l],field[q+r],a),b)
  }
}

function paintOvercast(heavy, phase='', clear=false) {
  const data = Buffer.alloc(width*height*4)
  const noise = atmosphere()
  let sky=heavy
    ? palette([0x272441,0x343054,0x45426c,0x555783,0x70779d,0x919bbc,0xadaec8,0xd2bfd2])
    : palette([0x444565,0x52597b,0x626e93,0x788cad,0x92a7c4,0xb2c3d6,0xd3d2da,0xf0d9ce])
  let banks=heavy
    ? palette([0x151531,0x1c1d3d,0x232347,0x2c2d54,0x383965,0x494971,0x5d5f85,0x777da2])
    : palette([0x292944,0x333655,0x404160,0x4c5373,0x60688a,0x747fa2,0x8998b6,0xa7b6ce])
  let peaks=heavy ? palette([0x8583a4,0x696b90,0x515777]) : palette([0xa4acc7,0x878eac,0x717c9e])
  const dawn = phase==='dawn'
  if(phase){
    sky=palette(dawn
      ? clear ? [0x363765,0x585e9e,0x888ac5,0xb4a0ce,0xeab3cb,0xffc299,0xffdcaa,0xffefbe]
        : heavy ? [0x262345,0x373561,0x575883,0x6b6896,0x8781aa,0xac91b4,0xd89fb1,0xffb791]
        : [0x333656,0x444e80,0x626e9b,0x9196b7,0xa8abc6,0xd2b4ce,0xffc1ae,0xffdda4]
      : clear ? [0x211e53,0x3d317c,0x704593,0xaa5793,0xe07089,0xff8c68,0xffb164,0xffdb80]
        : heavy ? [0x211936,0x35224e,0x4f325e,0x67436f,0x894e74,0xb76176,0xd47972,0xfe9c67]
        : [0x2d204e,0x4d326f,0x714986,0x995b8d,0xbe758e,0xe48883,0xff9b6a,0xffc372])
    banks=palette(dawn
      ? [0x1c1d3d,0x252849,0x2f3157,0x3f466f,0x525988,0x6c75a3,0x9097bf,0xc4b1c9]
      : [0x15152e,0x221b3b,0x2c2448,0x402956,0x55396a,0x754578,0x9c5882,0xde7983])
    peaks=palette(dawn
      ? clear?[0xe9a7a6,0xb581a7,0x896799]:[0xbb99b1,0x8f81a6,0x666688]
      : clear?[0xe78173,0xbd5877,0x8e4577]:[0xbf6d79,0x914d71,0x633964])
  }
  const ridges=clear?Buffer.alloc(data.length):data
  const put=(x,y,c,target=data)=>{
    const offset=(y*width+x)*4
    target[offset]=c[0]; target[offset+1]=c[1]; target[offset+2]=c[2]; target[offset+3]=255
  }
  for(let x=0;x<width;x++){
    const light=phase?Math.exp(-(((x-width*(dawn?.23:.77))/155)**2)):Math.exp(-(((x-196)/136)**2))+.52*Math.exp(-(((x-475)/94)**2))
    const edge=(heavy?123:91)+13*Math.cos(x*.016)-14*light
    for(let y=0;y<height;y++){
      const grain=(bayer[(y%4)*4+x%4]/16-.5)
      const haze=clamp(y/239+.19*light-.095)
      const tint=clamp(haze*1.03+.022*grain)
      const row=tint*(sky.length-1), band=Math.min(sky.length-2,Math.floor(row))
      const v=Math.round((row-band)*4)/4
      const offset=(y*width+x)*4
      for(let k=0;k<3;k++)data[offset+k]=lerp(sky[band][k],sky[band+1][k],v)
      data[offset+3]=255
      if(clear||y>edge+78)continue
      const a=noise(x/88+1,y/19+3)
      const b=noise(x/41+8,y/10+11)
      const c=noise(x/16+22,y/5+18)
      const d=noise(x/6+12,y/3+3)
      const relief=71*(a-.5)+48*(b-.5)+21*(c-.5)+10*(d-.5)
      const depth=edge-y+relief+grain*2
      if(depth<0)continue
      const sunward=light*.64+(a-.5)*1.35+(b-.5)*1.35+(c-.5)*.7
      const value=5.7-Math.min(4.8,depth/21)+sunward+(depth<4?.8:0)+grain*.27
      put(x,y,banks[Math.min(7,Math.max(0,Math.floor(value)))])
    }
    // Separate ridges recede into the break in the clouds behind the moving peaks.
    for(let i=0;i<3;i++){
      const layer=i*19+9
      const ridge=206+i*22+17*light-36*noise(x/81,layer)-13*noise(x/24,layer)-5*noise(x/9,layer)-2*noise(x/2,layer)
      const start=Math.round(ridge)
      for(let y=start;y<height;y++)put(x,y,peaks[i],ridges)
    }
  }
  const save=(pixels,name)=>sharp(pixels,{raw:{width,height,channels:4}})
    .webp({lossless:true}).toFile(path.join(__dirname,'../public/scenes',name+'.webp'))
  const state=clear?'clear':heavy?'overcast':'cloudy'
  return Promise.all([save(data,phase?phase+'-'+state:state),clear && save(ridges,phase+'-ridges')])
}

Promise.all([paintOvercast(false),paintOvercast(true),...['dawn','dusk'].flatMap(phase=>[
  paintOvercast(false,phase,true),paintOvercast(false,phase),paintOvercast(true,phase)
])]).catch(error=>{
  console.error(error)
  process.exitCode=1
})
