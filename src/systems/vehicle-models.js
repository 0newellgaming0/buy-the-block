/** Optional local GLB vehicle-model adapter. Procedural preview remains the guaranteed fallback. */
const MANIFEST_URL=()=>new URL('assets/vehicles/manifest.json',document.baseURI);
let manifestPromise=null;
export async function loadVehicleModelManifest(){
 if(!manifestPromise)manifestPromise=fetch(MANIFEST_URL()).then(r=>{if(!r.ok)throw new Error('Vehicle model manifest unavailable');return r.json();}).then(data=>data&&data.schemaVersion===1&&data.vehicles&&typeof data.vehicles==='object'?data:null).catch(()=>null);
 return manifestPromise;
}
const safeAssetPath=value=>typeof value==='string'&&!value.startsWith('/')&&!value.includes('..')&&/\.(glb|gltf)$/i.test(value);
const findMaterial=(mesh,names)=>names?.includes(mesh.name)||names?.includes(mesh.material?.name);
/**
 * Mount a local GLB using a vendored Three.js + GLTFLoader installation.
 * Returns a disposer when mounted, or null when no model/runtime is available.
 */
export async function mountVehicleGlbPreview(container,vehicleId,customization,options={}){
 const manifest=await loadVehicleModelManifest(),entry=manifest?.vehicles?.[vehicleId];
 if(!container||!entry||!safeAssetPath(entry.model))return null;
 let THREE,GLTFLoader;
 try{
  THREE=await import(new URL('assets/vendor/three/build/three.module.js',document.baseURI).href);
  ({GLTFLoader}=await import(new URL('assets/vendor/three/examples/jsm/loaders/GLTFLoader.js',document.baseURI).href));
 }catch{return null;}
 const canvas=document.createElement('canvas');canvas.className='ride-glb-canvas';canvas.setAttribute('aria-label',`${vehicleId} interactive 3D vehicle model`);
 let renderer,disposed=false,model=null,scene,camera,angle=options.angle??-.42,zoom=options.zoom??1,dragging=false,lastX=0;const pointers=new Map();let pinchDistance=0;
 try{
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(1.75,window.devicePixelRatio||1));renderer.outputColorSpace=THREE.SRGBColorSpace;
  scene=new THREE.Scene();scene.background=new THREE.Color(options.scene==='industrial'?'#29252a':options.scene==='track'?'#172b2b':options.scene==='street'?'#1a2731':'#202b34');
  camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(5,3.1,6);
  scene.add(new THREE.HemisphereLight(0xdceaff,0x25303a,2.0));
  const key=new THREE.DirectionalLight(0xffedcf,3.1);key.position.set(4,7,5);scene.add(key);
  const fill=new THREE.DirectionalLight(0x78a9d5,1.1);fill.position.set(-5,3,-4);scene.add(fill);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.MeshStandardMaterial({color:0x151c22,roughness:.84,metalness:.08}));floor.rotation.x=-Math.PI/2;floor.position.y=-.02;scene.add(floor);
  const loader=new GLTFLoader(),modelUrl=new URL(entry.model,document.baseURI).href,gltf=await loader.loadAsync(modelUrl);if(disposed)return null;
  model=gltf.scene;scene.add(model);
  const bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());model.position.sub(center);
  const targetHeight=Number(entry.targetHeight)||2.0,scale=Number(entry.scale)||targetHeight/Math.max(size.y,.001);model.scale.setScalar(scale);
  const scaledBounds=new THREE.Box3().setFromObject(model);model.position.y-=scaledBounds.min.y;
  const radius=Math.max(size.x,size.y,size.z)*scale;const target=new THREE.Vector3(0,radius*.38,0);
  const bodyNames=entry.slots?.bodyMaterials||['Body','CarPaint','Paint'];const wheelNames=entry.slots?.wheelMaterials||['Wheel','Rim','WheelPaint'];const glassNames=entry.slots?.glassMaterials||['Glass','Window'];
  const apply=()=>{
   if(!model)return;
   model.traverse(node=>{
    if(!node.isMesh)return;
    const materialNames=Array.isArray(node.material)?node.material.map(m=>m.name):[node.material?.name];
    if(findMaterial(node,bodyNames)||materialNames.some(n=>bodyNames.includes(n))){const mats=Array.isArray(node.material)?node.material:[node.material];for(const m of mats){if(m?.color)m.color.set(customization?.paint?.primary||'#24364b');if(m?.metalness!==undefined)m.metalness=customization?.paint?.finish==='metallic'?.72:customization?.paint?.finish==='matte'?.05:.28;if(m?.roughness!==undefined)m.roughness=customization?.paint?.finish==='gloss'?.18:customization?.paint?.finish==='matte'?.82:.42;m.needsUpdate=true;}}
    if(findMaterial(node,wheelNames)||materialNames.some(n=>wheelNames.includes(n))){const mats=Array.isArray(node.material)?node.material:[node.material];for(const m of mats)if(m?.color)m.color.set(customization?.paint?.secondary||'#aeb8bf');}
    if(findMaterial(node,glassNames)||materialNames.some(n=>glassNames.includes(n))){const mats=Array.isArray(node.material)?node.material:[node.material];for(const m of mats){if(m?.color)m.color.set(customization?.windows?.tint==='dark'?'#101820':customization?.windows?.tint==='light'?'#8aa7b8':'#426174');if(m?.transparent)m.opacity=customization?.windows?.tint==='dark'?.78:.55;}}
   });
   for(const [slot,choices] of Object.entries(entry.slots?.components||{})){const selected=slot.includes('.')?slot.split('.').reduce((v,k)=>v?.[k],customization):customization?.[slot];for(const [choice,nodeNames] of Object.entries(choices)){for(const nodeName of (Array.isArray(nodeNames)?nodeNames:[nodeNames])){const node=model.getObjectByName(nodeName);if(node)node.visible=choice===selected;}}}
   for(const nodeName of entry.slots?.interiorMaterials||[]){const node=model.getObjectByName(nodeName);if(!node?.material)continue;const mats=Array.isArray(node.material)?node.material:[node.material];for(const m of mats){if(!m?.color)continue;const key=nodeName==='InteriorSeats'?'seats':nodeName==='InteriorDashboard'?'dashboard':'steering';const value=customization?.interior?.[key]||'factory';const colors=key==='seats'?{factory:'#303b43',sport:'#252c33',bucket:'#8f3035',luxury:'#b99a70'}:key==='dashboard'?{dark:'#171d22',carbon:'#101418','brushed-metal':'#8c969e'}:{factory:'#303b43',sport:'#242b32',racing:'#9b3838'};m.color.set(colors[value]||colors.factory||'#303b43');}}
   for(const nodeName of entry.slots?.wheelNodes||[]){const node=model.getObjectByName(nodeName);if(node){const factor=1+(Number(customization?.wheelSize||18)-18)*.018;node.scale.y=factor;node.scale.z=factor;}}
   for(const [decal,nodeNames] of Object.entries(entry.slots?.decals||{})){for(const nodeName of (Array.isArray(nodeNames)?nodeNames:[nodeNames])){const node=model.getObjectByName(nodeName);if(node)node.visible=(customization?.decals||[]).includes(decal);}}
  };
  apply();
  const render=()=>{if(disposed)return;const width=Math.max(1,container.clientWidth),height=Math.max(240,Math.round(Math.min(470,width*.58)));renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();const distance=Math.max(4,radius*2.5)/zoom;camera.position.set(Math.sin(angle)*distance,radius*(options.camera==='top'?2.8:1.15),Math.cos(angle)*distance);if(options.camera==='rear')camera.position.multiplyScalar(-1);if(options.camera==='side')camera.position.set(distance, radius*.9, 0);camera.lookAt(target);renderer.render(scene,camera);};
  container.append(canvas);render();
  canvas.addEventListener('pointerdown',e=>{pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===1){dragging=true;lastX=e.clientX;}if(pointers.size===2){const pts=[...pointers.values()];pinchDistance=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);}canvas.setPointerCapture?.(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const previous=pointers.get(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size>=2){const pts=[...pointers.values()],distance=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);if(pinchDistance>0&&distance>0)zoom=Math.max(.55,Math.min(2.2,zoom*(distance/pinchDistance)));pinchDistance=distance;render();return;}if(dragging){angle+=(e.clientX-lastX)*.009;lastX=e.clientX;render();}});
  const stop=e=>{pointers.delete(e.pointerId);dragging=false;if(pointers.size<2)pinchDistance=0;};canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);canvas.addEventListener('lostpointercapture',stop);
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.55,Math.min(2.2,zoom+(e.deltaY<0?.08:-.08)));render()},{passive:false});
  const resize=typeof ResizeObserver!=='undefined'?new ResizeObserver(render):null;resize?.observe(container);
  return {dispose(){disposed=true;resize?.disconnect();renderer?.dispose();model?.traverse(n=>{if(n.geometry)n.geometry.dispose();for(const m of (Array.isArray(n.material)?n.material:[n.material]))m?.dispose?.();});canvas.remove();}};
 }catch(error){renderer?.dispose();canvas.remove();return null;}
}
