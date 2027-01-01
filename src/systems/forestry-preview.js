/** Live forestry scene composed from the uploaded forestry-lumber artwork. */
import {FORESTRY_ASSETS} from '../content/catalogs/uploaded-assets.js';

const assetByFile=new Map(FORESTRY_ASSETS.map(asset=>[asset.file,asset]));
const scene=(label,environmentAssets)=>Object.freeze({label,source:'uploaded-forestry-assets',environmentAssets:Object.freeze(environmentAssets),focalX:.5,focalY:.5,zoom:1,overlay:.08});
export const FORESTRY_SCENES=Object.freeze({
 'pine-ridge':scene('Pine Ridge',[
  {file:'store_decoTree.png',x:.14,baseY:.86,width:.27},{file:'store_decoTree.png',x:.84,baseY:.84,width:.25},
  {file:'store_stump01.png',x:.36,baseY:.94,width:.13},{file:'store_firewoodStack01.png',x:.68,baseY:.94,width:.2}
 ]),
 'hardwood-grove':scene('Hardwood Grove',[
  {file:'store_decoTree.png',x:.12,baseY:.88,width:.28},{file:'store_treeBroken01.png',x:.83,baseY:.9,width:.25},
  {file:'store_stump03.png',x:.36,baseY:.95,width:.13},{file:'store_boardStack01.png',x:.68,baseY:.94,width:.21}
 ]),
 'old-growth-basin':scene('Old Growth Basin',[
  {file:'store_decoTree.png',x:.12,baseY:.88,width:.3},{file:'store_decoTree.png',x:.86,baseY:.87,width:.29},
  {file:'store_treeBroken02.png',x:.48,baseY:.92,width:.24},{file:'store_stump04.png',x:.69,baseY:.96,width:.12}
 ]),
 'cedar-highlands':scene('Cedar Highlands',[
  {file:'store_decoTree.png',x:.13,baseY:.88,width:.28},{file:'store_decoTree.png',x:.85,baseY:.86,width:.3},
  {file:'store_firewoodShed01.png',x:.48,baseY:.95,width:.27},{file:'store_firewoodStack_PREFAB.png',x:.7,baseY:.95,width:.19}
 ]),
 'riverbend-forest':scene('Riverbend Forest',[
  {file:'store_decoTree.png',x:.12,baseY:.88,width:.28},{file:'store_treeBroken01.png',x:.85,baseY:.9,width:.24},
  {file:'store_sawmillContainer.png',x:.48,baseY:.95,width:.25},{file:'store_smallWoodDeposit.png',x:.7,baseY:.95,width:.18}
 ])
});
const images=new Map();
const forestryAssetsById=new Map(FORESTRY_ASSETS.map(asset=>[asset.id,asset]));

function imageFor(asset,onReady){
 const key=asset?.path;
 if(!key||typeof key!=='string')return null;
 const source=key.startsWith('/')?'./'+key.slice(1):key;
 let img=images.get(source);
 if(img){
  if(onReady&&!img.complete){
   img.addEventListener('load',onReady,{once:true});
   img.addEventListener('error',onReady,{once:true});
  }
  return img;
 }
 img=new Image();images.set(source,img);
 img.onload=()=>onReady?.();img.onerror=()=>onReady?.();img.src=source;
 return img;
}
function paintForestBase(ctx,w,h){
 const sky=ctx.createLinearGradient(0,0,0,h);
 sky.addColorStop(0,'#263d31');sky.addColorStop(.58,'#1b3024');sky.addColorStop(1,'#101b15');
 ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
 const ground=ctx.createLinearGradient(0,h*.68,0,h);
 ground.addColorStop(0,'rgba(50,75,43,0)');ground.addColorStop(1,'rgba(9,18,12,.9)');
 ctx.fillStyle=ground;ctx.fillRect(0,h*.68,w,h*.32);
}
function drawAsset(ctx,asset,w,h,x,baseY,maxWidth){
 const img=imageFor(asset);
 if(!img?.complete||!img.naturalWidth)return false;
 const width=Math.min(maxWidth,w*.34),scale=width/img.naturalWidth,dw=img.naturalWidth*scale,dh=img.naturalHeight*scale;
 ctx.drawImage(img,Math.max(0,Math.min(w-dw,w*x-dw/2)),h*baseY-dh,dw,dh);
 return true;
}
export function drawForestryPreview(canvas,sceneId='pine-ridge',adjustments={}){
 if(!canvas)return false;
 const scene={...(FORESTRY_SCENES[sceneId]||FORESTRY_SCENES['pine-ridge']),...(adjustments||{})};
 const rect=canvas.getBoundingClientRect(),w=Math.max(320,Math.floor(rect.width||760)),h=Math.max(240,Math.floor(rect.height||420)),dpr=Math.min(2,window.devicePixelRatio||1);
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
 const ctx=canvas.getContext('2d');if(!ctx)return false;
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';paintForestBase(ctx,w,h);
 let loaded=0;
 for(const placement of scene.environmentAssets||[]){
  const asset=assetByFile.get(placement.file);if(!asset)continue;
  if(drawAsset(ctx,asset,w,h,placement.x,placement.baseY,w*placement.width))loaded++;
  else imageFor(asset,()=>{if(canvas.isConnected)drawForestryPreview(canvas,sceneId,adjustments);});
 }
 const installed=Array.isArray(scene.siteAssets)?scene.siteAssets:[];
 installed.forEach((placement,index)=>{
  const asset=forestryAssetsById.get(placement.assetId);if(!asset)return;
  const x=(index+1)/(installed.length+1),maxWidth=Math.min(w*.2,150);
  if(drawAsset(ctx,asset,w,h,x,.98,maxWidth))loaded++;
  else imageFor(asset,()=>{if(canvas.isConnected)drawForestryPreview(canvas,sceneId,adjustments);});
 });
 const workEquipment=Array.isArray(scene.workEquipment)?scene.workEquipment:[];
 workEquipment.forEach((row,index)=>{
  const asset=forestryAssetsById.get(row.assetId);if(!asset)return;
  const x=(index+1)/(workEquipment.length+1),maxWidth=Math.min(w*.25,190);
  if(drawAsset(ctx,asset,w,h,x,.98,maxWidth))loaded++;
  else imageFor(asset,()=>{if(canvas.isConnected)drawForestryPreview(canvas,sceneId,adjustments);});
 });
 const overlay=Math.max(0,Math.min(.4,Number(scene.overlay)||0));
 if(overlay){ctx.fillStyle='rgba(4,10,7,'+overlay+')';ctx.fillRect(0,0,w,h);}
 const status=document.getElementById('forestry-preview-status');
 if(status)status.textContent=loaded?'Uploaded forestry artwork loaded · '+loaded+' scene asset(s) visible.':'Loading uploaded forestry scene artwork…';
 return loaded>0;
}
