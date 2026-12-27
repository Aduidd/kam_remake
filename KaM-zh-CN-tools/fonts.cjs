// SPDX-License-Identifier: AGPL-3.0-only
// Generate a new page of punctuation locally, retaining the installed glyphs and pages.
const assert=require('node:assert/strict'),zlib=require('node:zlib')
const expected={
  "data/gfx/fonts/antiqua.fntx": "2a292bf363f2585fa4746b844910aa05aefcb411c3f05cbc210f1d416412489c",
  "data/gfx/fonts/arial.fntx": "f32906906346bbd4beff1ea2489b8138136e9fb13970d9b54273d25defa69406",
  "data/gfx/fonts/game.fntx": "46e897c025557cfc9e2ab2ff5d6d2641b36f97883ac096b8d1183fc75156363f",
  "data/gfx/fonts/grey.fntx": "dba3cbcdb094d9be10e8dd2011ddf61d649787eb32f77514e433d77f84dd52b4",
  "data/gfx/fonts/metal.fntx": "fab50c4bcae672f4975eb9a3ba8eea0ac556c1dd707d5d5918b8b2fa953bd31a",
  "data/gfx/fonts/outline.fntx": "8002cc65570991b18bb3d006379698abbd07f3ce5431ad236af29bdfe3e5bb28"
}
const styles={
 antiqua:['1f1f00ff','bbad81ff'],game:['ffffffff'],grey:['ffffffff','2f2713ff'],
 metal:['f2f2e9ff','5e5a50ff'],outline:['ffff00ff','6f6347ff','000000ff'],arial:['ffffffff','191919ff']
}
function load(bytes){
 const d=zlib.inflateSync(bytes);assert.equal(d.toString('ascii',0,4),'FNTX')
 const glyphs=new Map();let at=65547
 for(let i=0;i<65536;i++)if(d[11+i]){glyphs.set(String.fromCharCode(i),d.subarray(at,at+24));at+=24}
 const n=d[at],w=d.readUInt16LE(at+1),h=d.readUInt16LE(at+3)
 assert.equal(d.length,at+5+n*w*h*4)
 return {d,glyphs,n,w,h,pixels:d.subarray(at+5),space:d.readInt16LE(6),spacing:d.readInt16LE(8),lineHeight:d.readInt16LE(4)+d[10]}
}
function shape(c,small){
 const radius=small?3:4
 const half=small?5:7
 let width=half*2+1,height=half*2+1
 const dots=[]
 function dot(x,y){dots.push([x,y])}
 if(c==='（'||c==='）'){
  width=small?6:8
  for(let j=-half;j<=half;j++){
   let a=Math.round((width-3)*(1-Math.sqrt(1-(j/half)**2)))
   if(Math.abs(j)===half)a--
   const x=c==='（'?1+a:width-3-a
   dot(x,j+half);dot(x+1,j+half)
   if(Math.abs(j)===half-1)dot(c==='（'?x+2:x-1,j+half)
  }
 }else if(c==='×'){
  width=2*radius+2
  for(let j=-radius;j<=radius;j++)for(const sign of [1,-1]){
   dot(radius+sign*j,half+j);dot(radius+sign*j+1,half+j)
  }
 }else if(c==='→'){
  width=small?12:16
  for(let i=0;i<width-1;i++){dot(i,half);if(!small)dot(i,half+1)}
  for(let j=0;j<=radius;j++){
   for(let k=0;k<=1;k++){
    dot(width-1-j-k,half-j);dot(width-1-j-k,half+j+(small?0:1))
   }
  }
 }else if(c==='／'){
  width=small?9:12
  for(let i=0;i<height;i++){let x=Math.round((width-2)*(1-i/(height-1)));dot(x,i);dot(x+1,i)}
 }else if(c==='·'){
  width=6;for(let i=2;i<=3;i++){dot(i,half);dot(i,half+1)}
 }else if(c==='’'){
  width=5;for(const [x,y] of [[2,0],[3,0],[2,1],[3,1],[3,2],[2,3],[1,4]])dot(x,y)
 }else throw Error(c)
 for(const [x,y] of dots)assert(x>=0&&x<width&&y>=0&&y<height)
 return {width,height,dots}
}
function create(font,bytes){
 const style=styles[font]
 const src=load(bytes), {w,h,n,d}=src
 assert(w===256&&h===512&&n<254)
 const page=Buffer.alloc(w*h*4),hdr=Buffer.from(d.subarray(0,65547)),glyphs=new Map(src.glyphs)
 let offset=3
 const pad=style.length-1,small=font==='game',chars=small?'（）×→／·’':'（）×→／'
 for(const c of chars){
  assert(!glyphs.has(c))
  const {width,height,dots}=shape(c,small)
  const gw=width+2*pad,gh=height+2*pad,top=4
  assert(offset+gw<w)
  for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){
   const r=Math.min(...dots.map(([i,j])=>Math.max(Math.abs(i+pad-x),Math.abs(j+pad-y))))
   if(r<=pad)Buffer.from(style[r],'hex').copy(page,4*((top+y)*w+offset+x))
  }
  const info=Buffer.alloc(24)
  info.writeUInt16LE(gw,0);info.writeUInt16LE(gh,2)
  const ref=src.glyphs.get('中')
  info.writeInt16LE(ref.readInt16LE(4)+Math.round((ref.readUInt16LE(2)-gh)/2),4)
  info.writeUInt16LE(n,6)
  for(const [i,x] of [offset/w,top/h,(offset+gw)/w,(top+gh)/h].entries())info.writeFloatLE(x,8+i*4)
  hdr[11+c.charCodeAt(0)]=1; glyphs.set(c,info)
  offset+=gw+4
 }
 const head=Buffer.alloc(5);head[0]=n+1;head.writeUInt16LE(w,1);head.writeUInt16LE(h,3)
 const entries=[...glyphs.keys()].sort().map(c=>glyphs.get(c))
 const result=Buffer.concat([hdr,...entries,head,src.pixels,page])
 const encoded=zlib.deflateSync(result,{level:6})
 const check=load(encoded)
 assert(check.d.equals(result));assert.equal(check.n,src.n+1)
 assert(check.pixels.subarray(0,src.pixels.length).equals(src.pixels))
 for(const [c,b] of src.glyphs)assert(b.equals(check.glyphs.get(c)))
 for(const c of chars)assert.equal(check.glyphs.get(c).readUInt16LE(6),src.n)
 return encoded
}

module.exports={create,expected}
