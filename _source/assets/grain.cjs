// Tileable ink and paper grain. Only the grey texture is generated here.
const fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib');
const n=144;
let seed=161;
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296-.5);
function noise(scale){
  const side=n/scale, values=Array.from({length:side*side},rnd);
  return (x,y)=>{
    const i=Math.floor(x/scale),j=Math.floor(y/scale),f=x/scale-i,g=y/scale-j;
    const a=(u,v)=>values[(u%side)+(v%side)*side];
    return ((1-f)*a(i,j)+f*a(i+1,j))*(1-g)+((1-f)*a(i,j+1)+f*a(i+1,j+1))*g;
  };
}
const fibre=noise(2),pulp=noise(6),patch=noise(18);
const data=Buffer.alloc((n+1)*n);
for(let y=0;y<n;y++) for(let x=0;x<n;x++){
  const A=(x*40+y*22)*Math.PI*2/n,B=(y*40-x*22)*Math.PI*2/n;
  const v=128+100*rnd()+65*fibre(x,y)+36*pulp(x,y)+23*patch(x,y)+19*Math.sin(A)*Math.sin(B);
  data[y*(n+1)+1+x]=Math.max(0,Math.min(255,Math.round(v/12)*12));
}
function chunk(name,body){
  const buf=Buffer.alloc(12+body.length);
  buf.writeUInt32BE(body.length,0);buf.write(name,4);body.copy(buf,8);
  let crc=-1;
  for(const v of buf.subarray(4,-4)){
    crc^=v;
    for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
  }
  buf.writeUInt32BE((crc^-1)>>>0,buf.length-4);
  return buf;
}
const head=Buffer.alloc(13);
head.writeUInt32BE(n);head.writeUInt32BE(n,4);head[8]=8;
const out=path.resolve(process.argv[2]||path.join(__dirname,'../..'));
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'grain.png'),Buffer.concat([
  Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',head),
  chunk('IDAT',zlib.deflateSync(data,{level:9})),chunk('IEND',Buffer.alloc(0))
]));
