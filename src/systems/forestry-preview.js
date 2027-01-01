/** Configurable forestry environment artwork and high-DPI scene renderer. */
import {FORESTRY_ASSETS} from '../content/catalogs/uploaded-assets.js';
// Temporary WebP environment plates reuse the exact live vehicle-preview environments until dedicated forest images are supplied.
// Replace only these five paths when final forestry environment WebPs are ready; the renderer remains unchanged.
export const FORESTRY_ENVIRONMENT_IMAGES=Object.freeze([
 './assets/environments/garage.webp',
 './assets/environments/industrial.webp',
 './assets/environments/showroom.webp',
 './assets/environments/street.webp',
 './assets/environments/track.webp'
]);
export const FORESTRY_SCENES=Object.freeze({
 'pine-ridge':Object.freeze({image:FORESTRY_ENVIRONMENT_IMAGES[0],source:'vehicle-preview-environment-fallback',replaceable:true,focalX:.5,focalY:.5,zoom:1,overlay:.2,label:'Pine Ridge'}),
 'hardwood-grove':Object.freeze({image:FORESTRY_ENVIRONMENT_IMAGES[1],source:'vehicle-preview-environment-fallback',replaceable:true,focalX:.5,focalY:.5,zoom:1,overlay:.2,label:'Hardwood Grove'}),
 'old-growth-basin':Object.freeze({image:FORESTRY_ENVIRONMENT_IMAGES[2],source:'vehicle-preview-environment-fallback',replaceable:true,focalX:.5,focalY:.5,zoom:1,overlay:.22,label:'Old Growth Basin'}),
 'cedar-highlands':Object.freeze({image:FORESTRY_ENVIRONMENT_IMAGES[3],source:'vehicle-preview-environment-fallback',replaceable:true,focalX:.5,focalY:.5,zoom:1,overlay:.2,label:'Cedar Highlands'}),
 'riverbend-forest':Object.freeze({image:FORESTRY_ENVIRONMENT_IMAGES[4],source:'vehicle-preview-environment-fallback',replaceable:true,focalX:.5,focalY:.5,zoom:1,overlay:.24,label:'Riverbend Forest'})
});
const images=new Map();
const forestryAssetsById=new Map(FORESTRY_ASSETS.map(asset=>[asset.id,asset]));

function imageFor(scene,onReady){const key=scene.image;if(!key||typeof key!=='string'||(!key.startsWith('./assets/')&&!key.startsWith('assets/')))return null;let img=images.get(key);if(img)return img;img=new Image();images.set(key,img);img.onload=()=>onReady?.();img.onerror=()=>onReady?.();img.src=key;return img;}
function paintFallback(ctx,w,h){const gradient=ctx.createLinearGradient(0,0,w,h);gradient.addColorStop(0,'#294832');gradient.addColorStop(.55,'#1b3022');gradient.addColorStop(1,'#101a15');ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);}
export function drawForestryPreview(canvas,sceneId='pine-ridge',adjustments={}){
 if(!canvas)return false;const scene={...(FORESTRY_SCENES[sceneId]||FORESTRY_SCENES['pine-ridge']),...(adjustments||{})};
 const rect=canvas.getBoundingClientRect(),w=Math.max(320,Math.floor(rect.width||760)),h=Math.max(240,Math.floor(rect.height||420)),dpr=Math.min(2,window.devicePixelRatio||1);
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
 const ctx=canvas.getContext('2d');if(!ctx)return false;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';paintFallback(ctx,w,h);
 const img=imageFor(scene,()=>{if(canvas.isConnected)drawForestryPreview(canvas,sceneId,adjustments);});
 if(img?.complete&&img.naturalWidth>0){const status=document.getElementById('forestry-preview-status');if(status)status.textContent=img.naturalWidth<1280||img.naturalHeight<720?`Image loaded at ${img.naturalWidth} × ${img.naturalHeight} · use 1600 × 900 or larger for crisp desktop previews.`:`Image loaded · ${img.naturalWidth} × ${img.naturalHeight} · high-resolution source.`;const zoom=Math.max(.5,Math.min(3,Number(scene.zoom)||1)),scale=Math.max(w/img.naturalWidth,h/img.naturalHeight)*zoom,sw=w/scale,sh=h/scale,fx=Math.max(0,Math.min(1,(Number.isFinite(Number(scene.focalX))?Number(scene.focalX):.5))),fy=Math.max(0,Math.min(1,(Number.isFinite(Number(scene.focalY))?Number(scene.focalY):.5))),sx=Math.max(0,Math.min(img.naturalWidth-sw,(img.naturalWidth-sw)*fx)),sy=Math.max(0,Math.min(img.naturalHeight-sh,(img.naturalHeight-sh)*fy));ctx.drawImage(img,sx,sy,sw,sh,0,0,w,h);const installed=Array.isArray(scene.siteAssets)?scene.siteAssets:[];installed.forEach((placement,index)=>{const asset=forestryAssetsById.get(placement.assetId);if(!asset)return;const source=asset.path.startsWith('/')?'./'+asset.path.slice(1):asset.path,prop=imageFor({image:source},()=>{if(canvas.isConnected)drawForestryPreview(canvas,sceneId,adjustments);});if(!prop?.complete||!prop.naturalWidth)return;const maxWidth=Math.min(w*.2,150),ratio=Math.min(1,maxWidth/prop.naturalWidth),dw=prop.naturalWidth*ratio,dh=prop.naturalHeight*ratio,x=((index+1)/(installed.length+1))*w-dw/2,y=h*.82-dh;ctx.drawImage(prop,x,y,dw,dh);});const overlay=Math.max(0,Math.min(.65,Number(scene.overlay)||0));if(overlay){ctx.fillStyle=`rgba(4,10,7,${overlay})`;ctx.fillRect(0,0,w,h);}return true;}
 const status=document.getElementById('forestry-preview-status');if(status)status.textContent=img?.complete?'Image could not be loaded · check the local image path.':'Add a high-resolution image at the configured path to populate this scene.';
 return false;
}
