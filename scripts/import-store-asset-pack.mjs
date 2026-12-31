import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {basename,join,resolve} from 'node:path';
import {inflateRawSync} from 'node:zlib';
import {createHash} from 'node:crypto';

const archive=resolve(process.argv[2]||'imagesicons.zip');
const root=process.cwd();
const bytes=await readFile(archive);
const u16=(p)=>bytes.readUInt16LE(p),u32=(p)=>bytes.readUInt32LE(p);
let eocd=-1;
for(let p=bytes.length-22;p>=Math.max(0,bytes.length-65557);p--){if(u32(p)===0x06054b50){eocd=p;break;}}
if(eocd<0)throw new Error('Invalid ZIP: end-of-central-directory record not found.');
const count=u16(eocd+10),centralSize=u32(eocd+12),centralStart=u32(eocd+16);
if(count>10000||centralStart+centralSize>bytes.length)throw new Error('ZIP central directory is invalid or exceeds the import limit.');
const crc32=(buf)=>{let c=0xffffffff;for(const b of buf){c^=b;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};
const slug=s=>s.toLowerCase().replace(/\.png$/,'').replace(/^store[_-]/,'').replace(/\s*\(\d+\)/g,'-variant').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const title=s=>s.replace(/^store[_-]/i,'').replace(/\.png$/i,'').replace(/\s*\(\d+\)/g,' variant').replace(/([a-z0-9])([A-Z])/g,'$1 $2').replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim().replace(/\b[a-z]/g,x=>x.toUpperCase());
const classify=n=>{
 const s=n.toLowerCase().replace(/^store[_-]/,'');
 if(/(frontloader|baler|plow|cultivator|seeder|sprayer|mower|header|harrow|fork|grab|shovel|attachment|implement|roller|spreader|loader)/.test(s))return 'equipment';
 if(/(trailer|wagon|tanker|combine|harvester|tractor|truck|pickup|sedan|coupe|suv|hummer|mustang|porsche|charger|impala|ram3500|raptor|lexion|puma|magnum|jaguar|kodiaq|bicycle|motorcycle|quad|excavator|forklift|firetruck|bus|van)/.test(s))return 'vehicle';
 if(/(house|home|residential|apartment|garage|shed|barn|cabin|farmhouse|villa|lodge|townhouse|duplex|penthouse|rentalproperty|investmentproperty)/.test(s))return 'home';
 if(/(bakery|bank|store|shop|market|restaurant|cafe|school|hospital|pharmacy|officebuilding|hotel|motel|gasstation|carrepair|factory|mill|plant|depot|warehouse|salon|barber|gym|arcade|dealer|postoffice|laundery|grocery|refinery|processingplant)/.test(s))return 'business';
 if(/(pallet|crate|barrel|bale|bag|juice|grain|flour|wood|board|log|steel|metal|nail|bolt|tool|seed|fertiliz|chemical|oil|milk|cheese|bread|meat|apple|grape|potato|tomato|sugar|food|keg|ketchup|mustard|paper|paint|plastic|rims|nuts|battery|container)/.test(s))return 'item';
 if(/(bench|chair|table|sofa|bed|cabinet|shelf|wardrobe|lamp|light|kitchen|bath|toilet|sink|patio|balcony|furniture)/.test(s))return 'furnishing';
 return 'world';
};
const entries=[];let p=centralStart;
for(let i=0;i<count;i++){
 if(u32(p)!==0x02014b50)throw new Error('Invalid ZIP central-directory entry at '+p);
 const method=u16(p+10),crc=u32(p+16),compressed=u32(p+20),size=u32(p+24),nl=u16(p+28),el=u16(p+30),cl=u16(p+32),local=u32(p+42);
 const name=bytes.toString('utf8',p+46,p+46+nl);p+=46+nl+el+cl;
 if(name.endsWith('/')||!name.toLowerCase().endsWith('.png'))continue;
 if(!/^store_/i.test(basename(name)))continue;
 if(u32(local)!==0x04034b50)throw new Error('Invalid local file header: '+name);
 const dataStart=local+30+u16(local+26)+u16(local+28);
 const compressedBytes=bytes.subarray(dataStart,dataStart+compressed);
 const data=method===0?Buffer.from(compressedBytes):method===8?inflateRawSync(compressedBytes):null;
 if(!data||data.length!==size||crc32(data)!==crc)throw new Error('Unsupported compression or integrity failure: '+name);
 const filename=basename(name),id=slug(filename),kind=classify(filename);
 const image='assets/source/store-catalog/'+filename;
 await mkdir(join(root,'assets/source/store-catalog'),{recursive:true});
 await writeFile(join(root,image),data);
 entries.push({id,name:title(filename),kind,image:'/'+image,sourceFilename:filename,sha256:createHash('sha256').update(data).digest('hex')});
}
const ids=new Set();for(const e of entries){if(ids.has(e.id))e.id+='-'+createHash('sha1').update(e.sourceFilename).digest('hex').slice(0,7);ids.add(e.id);}
const make=(e)=>JSON.stringify(e);
const items=entries.filter(e=>['item','furnishing','equipment'].includes(e.kind)).map(e=>({id:'store-'+e.id,name:e.name,type:e.kind==='equipment'?'equipment':'supply',category:e.kind==='furnishing'?'Home furnishings':e.kind==='equipment'?'Equipment':'Store goods',slot:e.kind==='equipment'?'tool':undefined,image:e.image,price:Math.max(5,Math.round(e.kind==='furnishing'?180:35)),level:1,description:'Imported store-catalog item. Its image and source identity are preserved; item-specific interactions are defined by its category.'}));
const vehicles=entries.filter(e=>e.kind==='vehicle').map(e=>({id:'store-'+e.id,name:e.name,image:e.image,price:12000,level:1,speed:4,attack:2,defense:4,capacity:40,description:'Imported vehicle or vehicle-equipment listing from the supplied store image catalog.'}));
const homes=entries.filter(e=>e.kind==='home').map(e=>({id:'store-'+e.id,name:e.name,image:e.image,kind:'Residential property',amenityTier:1,price:18000,level:1,description:'Imported residential property from the supplied store image catalog.'}));
const businesses=entries.filter(e=>e.kind==='business').map(e=>({id:'store-'+e.id,name:e.name,image:e.image,owner:'City listing',icon:'store',category:'Imported business',price:65000,level:1,description:'Imported business property from the supplied store image catalog.',incomePerHour:900,costPerHour:35,efficiency:0,raidRisk:0.02,energy:0}));
const equipment=items.filter(e=>e.category==='Equipment');
const js='// Generated by scripts/import-store-asset-pack.mjs. Do not edit by hand.\\n'+
'export const STORE_ASSET_INDEX='+JSON.stringify(entries,null,2)+';\n'+
'export const STORE_ASSET_ITEMS='+JSON.stringify(items,null,2)+';\n'+
'export const STORE_ASSET_EQUIPMENT='+JSON.stringify(equipment,null,2)+';\n'+
'export const STORE_ASSET_VEHICLES='+JSON.stringify(vehicles,null,2)+';\n'+
'export const STORE_ASSET_HOMES='+JSON.stringify(homes,null,2)+';\n'+
'export const STORE_ASSET_BUSINESSES='+JSON.stringify(businesses,null,2)+';\n';
await mkdir(join(root,'src/content/catalogs'),{recursive:true});
await writeFile(join(root,'src/content/catalogs/store-assets.generated.js'),js);
console.log(JSON.stringify({imported:entries.length,items:items.length,vehicles:vehicles.length,equipment:equipment.length,homes:homes.length,businesses:businesses.length,world:entries.filter(e=>e.kind==='world').length,output:'assets/source/store-catalog/'}));
