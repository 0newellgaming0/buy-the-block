const MAPS=Object.freeze({
 'antelope-valley':{
  id:'antelope-valley',number:'01',name:'Antelope Valley',image:'assets/maps/satellite_overview01.png',
  alt:'Arid agricultural valley with irrigated fields, desert terrain, roads and development areas',
  caption:'Arid agricultural valley · irrigated fields · desert terrain',
  features:[
   ...[[270,205,120,62],[420,230,145,66],[590,260,145,70],[310,335,150,75],[480,360,145,72],[660,370,130,65],[260,475,145,68],[420,500,155,70],[610,510,145,68],[330,625,150,70],[500,650,150,72],[680,650,130,65],[280,765,125,60],[450,790,145,60]].map(([x,y,w,h],i)=>({id:'av-field-'+(i+1),type:'fields',label:'Field area '+String(i+1).padStart(2,'0'),shape:'rect',x,y,w,h})),
   {id:'av-road-north',type:'roads',label:'Road corridor',shape:'path',d:'M80 40 L260 115 L470 145 L690 155 L930 115'},
   {id:'av-road-east',type:'roads',label:'Road corridor',shape:'path',d:'M790 80 L785 260 L790 460 L805 650 L780 930'},
   {id:'av-road-south',type:'roads',label:'Road corridor',shape:'path',d:'M170 700 L330 690 L500 710 L700 735 L900 720'},
   {id:'av-buildings-west',type:'buildings',label:'Building area',shape:'rect',x:255,y:185,w:72,h:66},
   {id:'av-buildings-east',type:'buildings',label:'Building area',shape:'rect',x:835,y:170,w:110,h:140},
   {id:'av-buildings-south',type:'buildings',label:'Building area',shape:'rect',x:730,y:620,w:115,h:90},
   {id:'av-water',type:'water',label:'Water-management area',shape:'path',d:'M150 300 L210 335 L235 410 L210 490 L175 550'},
   {id:'av-woodland',type:'woodland',label:'Open desert and foothills',shape:'rect',x:0,y:0,w:175,h:1000}
  ]
 },
 'talladega':{
  id:'talladega',number:'02',name:'Talladega',image:'assets/maps/satellite_overview02.png',
  alt:'Large oval motorsports circuit with infield, access roads, wooded land and surrounding fields',
  caption:'Motorsports circuit · infield · access roads · surrounding woodland',
  features:[
   {id:'tal-track',type:'roads',label:'Racing circuit',interaction:'car-race-entry',shape:'path',d:'M315 510 C315 300 405 205 535 205 C690 205 760 320 760 500 C760 685 675 785 535 785 C400 785 315 680 315 510 Z',wide:28},
   {id:'tal-inner-road',type:'roads',label:'Infield access route',shape:'path',d:'M380 500 C390 365 450 290 535 290 C630 290 695 365 695 500 C695 625 630 700 535 700 C445 700 380 625 380 500 Z',wide:13},
   {id:'tal-north-road',type:'roads',label:'Road corridor',shape:'path',d:'M0 235 L250 260 L520 265 L770 255 L1000 240'},
   {id:'tal-east-road',type:'roads',label:'Road corridor',shape:'path',d:'M850 0 L850 260 L900 470 L900 700 L1000 850'},
   {id:'tal-field-west',type:'fields',label:'Field area 01',shape:'rect',x:130,y:340,w:130,h:100},
   {id:'tal-field-north',type:'fields',label:'Field area 02',shape:'rect',x:470,y:90,w:160,h:72},
   {id:'tal-field-east',type:'fields',label:'Field area 03',shape:'rect',x:800,y:420,w:150,h:105},
   {id:'tal-buildings-infield',type:'buildings',label:'Generic building area',shape:'rect',x:435,y:410,w:190,h:150},
   {id:'tal-buildings-north',type:'buildings',label:'Generic building area',shape:'rect',x:560,y:265,w:105,h:70},
   {id:'tal-water',type:'water',label:'Water feature',shape:'path',d:'M350 820 C420 790 465 830 500 870'},
   {id:'tal-woodland',type:'woodland',label:'Wooded area',shape:'rect',x:0,y:0,w:1000,h:190}
  ]
 },
 'transylvania':{
  id:'transylvania',number:'05',name:'Transylvania',image:'assets/maps/satellite_overview05.png',
  alt:'Mississippi River floodplain with agricultural fields, wooded river margins, waterways and rural roads',
  caption:'River floodplain · agricultural fields · drainage · rural roads',
  features:[
   ...[[80,90,145,115],[260,115,145,110],[440,80,145,125],[80,270,150,120],[265,285,155,125],[460,265,150,125],[90,475,145,120],[275,480,155,125],[465,465,145,120],[80,680,150,120],[270,690,150,125],[465,675,150,125]].map(([x,y,w,h],i)=>({id:'tr-field-'+(i+1),type:'fields',label:'Field area '+String(i+1).padStart(2,'0'),shape:'rect',x,y,w,h})),
   {id:'tr-road-north',type:'roads',label:'Rural road corridor',shape:'path',d:'M0 200 L210 210 L420 220 L600 205'},
   {id:'tr-road-center',type:'roads',label:'Rural road corridor',shape:'path',d:'M610 0 L600 190 L610 390 L625 600 L630 1000'},
   {id:'tr-road-south',type:'roads',label:'Rural road corridor',shape:'path',d:'M0 850 L220 840 L420 850 L590 875'},
   {id:'tr-water-main',type:'water',label:'River channel',shape:'path',d:'M690 -20 C760 90 730 180 790 270 C850 355 820 440 910 510 C980 580 925 690 1005 760',wide:42},
   {id:'tr-water-branch',type:'water',label:'Drainage channel',shape:'path',d:'M0 400 C120 370 180 420 270 395 S440 380 540 420',wide:12},
   {id:'tr-buildings-north',type:'buildings',label:'Generic building area',shape:'rect',x:520,y:170,w:80,h:65},
   {id:'tr-buildings-center',type:'buildings',label:'Generic building area',shape:'rect',x:535,y:540,w:75,h:90},
   {id:'tr-woodland-river',type:'woodland',label:'Wooded river margin',shape:'path',d:'M650 0 C720 90 680 180 740 250 S770 410 840 475 L910 530 L860 600 C780 540 740 450 700 360 S670 180 620 120 Z'}
  ]
 }
});
const SVG='http://www.w3.org/2000/svg';
if(typeof document!=='undefined'){
const workspace=document.querySelector('#satellite-map-workspace');
if(workspace){
 const viewport=workspace.querySelector('[data-satellite-viewport]'),stage=workspace.querySelector('[data-satellite-stage]'),image=workspace.querySelector('[data-satellite-image]'),overlay=workspace.querySelector('[data-satellite-overlay]'),selection=workspace.querySelector('[data-satellite-selection]'),caption=workspace.querySelector('[data-satellite-map-caption]'),fullsize=workspace.querySelector('[data-satellite-fullsize]');
 let activeMap='antelope-valley',zoom=1,panX=0,panY=0,drag=null,selected=null;
 const layerState={fields:true,roads:true,buildings:true,water:true,woodland:true};
 const el=(name,attrs={})=>{const node=document.createElementNS(SVG,name);for(const [key,value] of Object.entries(attrs))node.setAttribute(key,String(value));return node;};
 function transform(){stage.style.transform=`translate(${panX}px,${panY}px) scale(${zoom})`;}
 function draw(){
  const map=MAPS[activeMap];overlay.replaceChildren();
  for(const feature of map.features){
   if(!layerState[feature.type])continue;
   const group=el('g',{'data-map-layer':feature.type,'data-map-feature':feature.id,'role':'button',tabindex:'0','aria-label':feature.label});
   let shape;
   if(feature.shape==='rect')shape=el('rect',{x:feature.x,y:feature.y,width:feature.w,height:feature.h,rx:feature.type==='buildings'?8:2});
   else shape=el('path',{d:feature.d,fill:'none','stroke-width':feature.wide||12,'stroke-linecap':'round','stroke-linejoin':'round'});
   shape.setAttribute('class',`satellite-feature satellite-feature--${feature.type}`);
   group.append(shape);overlay.append(group);
   group.addEventListener('click',()=>select(feature));
   group.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();select(feature);}});
  }
 }
 function select(feature){
  selected=feature;selection.replaceChildren(document.createTextNode(`${feature.label} · ${MAPS[activeMap].name}`));
  if(feature.type==='buildings'){
   const search=document.createElement('button');search.type='button';search.className='satellite-map-search-action';search.textContent='Search this area · 4 Stamina';
   search.dataset.action='searchCityLoot';search.dataset.value='current';search.dataset.mapSearch='true';search.dataset.mapId=activeMap;search.dataset.mapName=MAPS[activeMap].name;search.dataset.mapFeatureId=feature.id;search.dataset.mapFeatureType=feature.type;search.dataset.mapLabel=feature.label;
   selection.append(document.createTextNode(' '),search);
  }
  workspace.dispatchEvent(new CustomEvent('btb:satellite-map-select',{bubbles:true,detail:{mapId:activeMap,featureId:feature.id,featureType:feature.type,label:feature.label,interaction:feature.interaction||null}}));
  overlay.querySelectorAll('[data-map-feature]').forEach(node=>node.classList.toggle('is-selected',node.dataset.mapFeature===feature.id));
 }
 function setMap(id){
  if(!MAPS[id])return;activeMap=id;zoom=1;panX=0;panY=0;selected=null;
  const map=MAPS[id];image.src=map.image;image.alt=map.alt;caption.textContent=map.caption;fullsize.href=map.image;
  selection.textContent='Select a field, road corridor or generic building area on the map.';
  workspace.querySelectorAll('[data-satellite-map]').forEach(button=>{const active=button.dataset.satelliteMap===id;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});
  transform();draw();
 }
 workspace.querySelectorAll('[data-satellite-map]').forEach(button=>button.addEventListener('click',()=>setMap(button.dataset.satelliteMap)));
 workspace.querySelectorAll('[data-satellite-zoom]').forEach(button=>button.addEventListener('click',()=>{const action=button.dataset.satelliteZoom;zoom=action==='reset'?1:Math.max(1,Math.min(4,zoom+(action==='in' ? 0.25 : -0.25)));if(action==='reset'){panX=0;panY=0;}transform();}));
 workspace.querySelectorAll('[data-satellite-layer]').forEach(input=>input.addEventListener('change',()=>{layerState[input.dataset.satelliteLayer]=input.checked;draw();}));
 viewport.addEventListener('pointerdown',event=>{if(event.target.closest('[data-map-feature]'))return;drag={x:event.clientX-panX,y:event.clientY-panY};viewport.setPointerCapture(event.pointerId);viewport.classList.add('is-panning');});
 viewport.addEventListener('pointermove',event=>{if(!drag)return;panX=event.clientX-drag.x;panY=event.clientY-drag.y;transform();});
 const stop=()=>{drag=null;viewport.classList.remove('is-panning');};viewport.addEventListener('pointerup',stop);viewport.addEventListener('pointercancel',stop);
 viewport.addEventListener('wheel',event=>{event.preventDefault();zoom=Math.max(1,Math.min(4,zoom+(event.deltaY<0 ? 0.15 : -0.15)));transform();},{passive:false});
 setMap(activeMap);
}
}
export {MAPS};
