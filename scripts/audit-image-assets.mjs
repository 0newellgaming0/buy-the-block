import {readdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const extensions=new Set(['.png','.jpg','.jpeg','.webp','.gif','.avif','.bmp','.ico']);
const files=[];
async function walk(dir){
 for(const e of await readdir(dir,{withFileTypes:true})){
  const p=join(dir,e.name);
  if(e.isDirectory()) await walk(p);
  else if(extensions.has(p.slice(p.lastIndexOf('.')).toLowerCase())) files.push(p);
 }
}
function dimensions(b,path){
 const ext=path.slice(path.lastIndexOf('.')).toLowerCase();
 if(ext==='.png'&&b.length>=24&&b.toString('hex',0,8)==='89504e470d0a1a0a')return {width:b.readUInt32BE(16),height:b.readUInt32BE(20)};
 if(ext==='.gif'&&b.length>=10&&b.toString('ascii',0,3)==='GIF')return {width:b.readUInt16LE(6),height:b.readUInt16LE(8)};
 if(ext==='.ico'&&b.length>=8){const w=b[6]||256,h=b[7]||256;return {width:w,height:h};}
 if(ext==='.webp'&&b.length>=30&&b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP'){
  const kind=b.toString('ascii',12,16);
  if(kind==='VP8X')return {width:1+b[24]+(b[25]<<8)+(b[26]<<16),height:1+b[27]+(b[28]<<8)+(b[29]<<16)};
  if(kind==='VP8L'&&b[20]===0x2f){const x=b[21]|(b[22]<<8)|(b[23]<<16)|(b[24]<<24);return {width:1+(x&0x3fff),height:1+((x>>14)&0x3fff)};}
  if(kind==='VP8 '){for(let i=20;i<b.length-10;i++)if(b[i]===0x9d&&b[i+1]===0x01&&b[i+2]===0x2a)return {width:b.readUInt16LE(i+3)&0x3fff,height:b.readUInt16LE(i+5)&0x3fff};}
 }
 if(ext==='.jpg'||ext==='.jpeg'){
  let i=2;
  while(i+9<b.length){if(b[i]!==0xff){i++;continue;}let m=b[i+1];i+=2;if(m===0xd8||m===0xd9)continue;const n=b.readUInt16BE(i);if(n<2||i+n>b.length)break;if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(m))return {height:b.readUInt16BE(i+3),width:b.readUInt16BE(i+5)};i+=n;}
 }
 if(ext==='.avif'||ext==='.bmp'){return null;}
 return null;
}
for(const dir of ['assets'])await walk(join(root,dir));
const rows=[];
for(const path of files.sort()){
 const b=await readFile(path),d=dimensions(b,path);
 rows.push({path:path.slice(root.length).replaceAll('\\\\','/'),bytes:b.length,width:d?.width??null,height:d?.height??null,format:path.slice(path.lastIndexOf('.')+1).toLowerCase()});
}
const unknown=rows.filter(x=>x.width===null||x.height===null);
const undersized=rows.filter(x=>x.width!==null&&(x.width<256||x.height<256));
const report={threshold:256,definition:'Both width and height must be at least 256 pixels.',total:rows.length,unknown:unknown.length,undersized:undersized.length,rows};
await writeFile(join(root,'docs/development/image-asset-audit.json'),JSON.stringify(report,null,2)+'\\n');
console.log(JSON.stringify({total:rows.length,unknown,undersized},null,2));
if(unknown.length)process.exitCode=2;
