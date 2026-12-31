/** Lightweight, on-demand WebGL2 vehicle viewer used until an authored GLB is registered.
 * It renders actual 3D meshes (body, glass, wheels, trim and lighting), not a 2D projection.
 */
const VERT=`#version 300 es
in vec3 aPosition; in vec3 aNormal; in vec3 aColor;
uniform mat4 uViewProjection; out vec3 vNormal; out vec3 vColor;
void main(){gl_Position=uViewProjection*vec4(aPosition,1.0);vNormal=aNormal;vColor=aColor;}`;
const FRAG=`#version 300 es
precision highp float; in vec3 vNormal; in vec3 vColor; out vec4 outColor;
void main(){vec3 n=normalize(vNormal);vec3 light=normalize(vec3(-0.45,0.85,0.55));float diffuse=max(dot(n,light),0.0);float hemi=0.48+0.22*max(n.y,0.0);float spec=pow(max(dot(reflect(-light,n),normalize(vec3(0.2,0.7,0.6))),0.0),20.0)*0.16;vec3 color=vColor*(hemi+diffuse*0.52)+spec;outColor=vec4(color,1.0);}`;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hexColor=(hex)=>{const n=parseInt(String(hex||'#24364b').replace('#',''),16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];};
const normalize=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
function perspective(fov,aspect,near,far){const f=1/Math.tan(fov/2),nf=1/(near-far);return [f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*nf,-1,0,0,2*far*near*nf,0];}
function lookAt(eye,center,up=[0,1,0]){const z=normalize(eye.map((v,i)=>v-center[i])),x=normalize([up[1]*z[2]-up[2]*z[1],up[2]*z[0]-up[0]*z[2],up[0]*z[1]-up[1]*z[0]]),y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-(x[0]*eye[0]+x[1]*eye[1]+x[2]*eye[2]),-(y[0]*eye[0]+y[1]*eye[1]+y[2]*eye[2]),-(z[0]*eye[0]+z[1]*eye[1]+z[2]*eye[2]),1];}
function multiply(a,b){const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;}
function shader(gl,type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;}
function program(gl){const p=gl.createProgram();gl.attachShader(p,shader(gl,gl.VERTEX_SHADER,VERT));gl.attachShader(p,shader(gl,gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p;}
export function buildVehiclePreviewGeometry(vehicleId,custom,scene){const data=[];const addTri=(a,b,c,color)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=normalize([u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]);for(const p of [a,b,c])data.push(...p,...n,...color);};
 const box=(center,size,color)=>{const [x,y,z]=center,[w,h,d]=size,pts=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(([a,b,c])=>[x+a*w/2,y+b*h/2,z+c*d/2]);const faces=[[0,2,1,0,3,2],[4,5,6,4,6,7],[0,1,5,0,5,4],[3,7,6,3,6,2],[0,4,7,0,7,3],[1,2,6,1,6,5]];for(const f of faces)for(let i=0;i<6;i+=3)addTri(pts[f[i]],pts[f[i+1]],pts[f[i+2]],color);};
 const cylinderX=(cx,cy,cz,radius,width,color,segments=20)=>{for(let i=0;i<segments;i++){const a=i*Math.PI*2/segments,b=(i+1)*Math.PI*2/segments;const p0=[cx-width/2,cy+Math.cos(a)*radius,cz+Math.sin(a)*radius],p1=[cx-width/2,cy+Math.cos(b)*radius,cz+Math.sin(b)*radius],p2=[cx+width/2,cy+Math.cos(b)*radius,cz+Math.sin(b)*radius],p3=[cx+width/2,cy+Math.cos(a)*radius,cz+Math.sin(a)*radius];addTri(p0,p1,p2,color);addTri(p0,p2,p3,color);const h=radius*.56,q0=[cx+width/2+.004,cy+Math.cos(a)*h,cz+Math.sin(a)*h],q1=[cx+width/2+.004,cy+Math.cos(b)*h,cz+Math.sin(b)*h],q2=[cx-width/2-.004,cy+Math.cos(b)*h,cz+Math.sin(b)*h],q3=[cx-width/2-.004,cy+Math.cos(a)*h,cz+Math.sin(a)*h];addTri(q0,q1,q2,[.48,.53,.57]);addTri(q0,q2,q3,[.48,.53,.57]);}};
 const primary=hexColor(custom.paint?.primary),secondary=hexColor(custom.paint?.secondary),dark=[.055,.075,.09],glass=custom.windows?.tint==='dark'?[.025,.05,.07]:custom.windows?.tint==='clear'?[.22,.36,.43]:[.075,.14,.18],tire=custom.tire==='all-terrain'?[.12,.14,.15]:[.035,.045,.052];
 const bike=vehicleId==='used-bicycle',scooter=vehicleId==='scooter',van=vehicleId==='cargo-van',carWidth=custom.bodyKit==='street-wide'?2.18:2.0,length=van?4.6:bike?1.7:scooter?2.4:3.8;
 // Ground and scene-specific platform geometry.
 box([0,-.09,0],[24,.12,24],scene==='track'?[.12,.19,.17]:scene==='industrial'?[.17,.16,.17]:scene==='street'?[.13,.17,.2]:[.16,.19,.22]);
 if(scene==='showroom'){box([0,-.005,0],[5,.12,6],[.28,.32,.35]);box([0,.07,0],[4.7,.04,5.7],[.2,.23,.27]);}
 if(scene==='street'){box([-5,2,-1],[2.2,4,7],[.16,.2,.25]);box([5,2,-1],[2.2,4,7],[.19,.22,.26]);for(let z=-3;z<=3;z+=1.5){box([-5,2.2,z],[.05,.25,.55],[.5,.66,.72]);box([5,2.2,z],[.05,.25,.55],[.5,.66,.72]);}}
 if(scene==='track'){box([-3.7,.2,0],[.35,.4,10],[.65,.68,.68]);box([3.7,.2,0],[.35,.4,10],[.65,.68,.68]);for(let z=-4;z<5;z+=1){box([-3.7,.43,z],[.36,.08,.48],z%2?[.8,.18,.14]:[.92,.92,.88]);box([3.7,.43,z],[.36,.08,.48],z%2?[.8,.18,.14]:[.92,.92,.88]);}}
 if(scene==='industrial'){box([-5,1.5,-1],[2.8,3,7],[.2,.22,.23]);box([5,1.5,-1],[2.8,3,7],[.22,.2,.19]);for(let z=-3;z<=3;z+=2){box([-3.8,1,z],[.18,2,.18],[.52,.55,.57]);box([3.8,1,z],[.18,2,.18],[.52,.55,.57]);}}
 if(bike||scooter){cylinderX(-.68,.37,0,.34,.1,tire);cylinderX(.68,.37,0,.34,.1,tire);if(bike){box([0,.72,0],[.1,.08,.9],primary);box([-.35,.48,0],[.08,.55,.08],primary);box([.34,.48,0],[.08,.55,.08],primary);box([0,.98,0],[.8,.06,.08],secondary);}else{box([0,.55,0],[.2,.2,1.45],primary);box([.35,1.05,0],[.08,.9,.08],secondary);box([.35,1.5,0],[.65,.08,.1],secondary);} }
 else{
  const bodyY=.63,baseLen=length;box([0,bodyY,0],[carWidth,.62,baseLen],primary);
  const cabLen=van?1.85:1.8,cabY=1.22,cabZ=van?-.35:-.12;box([0,cabY,cabZ],[carWidth*.78,van?1.15:.72,cabLen],primary);
  // Windows as separate surfaces on both sides and windshield/rear glass.
  box([0,cabY+.08,cabZ],[carWidth*.795,van?.7:.43,cabLen*.78],glass);
  box([0,1.19,baseLen*.36],[carWidth*.72,.32,.045],glass);box([0,1.19,-baseLen*.36],[carWidth*.72,.32,.045],glass);
  // Hood and bumpers are independent visible components.
  box([0,.72,baseLen*.34],[carWidth*.92,.16,baseLen*.2],custom.hood==='carbon'?[.09,.1,.12]:primary);
  box([0,.43,baseLen*.51],[carWidth*(custom.bumper==='track'?1.12:custom.bumper==='sport'?1.06:1.02),.22,.18],custom.bumper==='track'?secondary:dark);
  box([0,.43,-baseLen*.51],[carWidth*1.02,.22,.18],dark);
  if(custom.spoiler&&custom.spoiler!=='none'){const wing=custom.spoiler==='track'?carWidth*1.18:custom.spoiler==='street'?carWidth*.78:carWidth*.98;box([0,1.08,-baseLen*.42],[.12,custom.spoiler==='track'?.5:.36,.08],dark);box([0,1.29,-baseLen*.43],[wing,.09,custom.spoiler==='track'?.42:.3],custom.spoiler==='performance'?secondary:dark);}
  if(custom.bodyKit!=='stock'){box([0,.27,0],[carWidth*1.08,.1,baseLen*.76],custom.bodyKit==='track-aero'?secondary:dark);}
  const wheelRadius=.38+(Number(custom.wheelSize||18)-18)*.012;for(const x of [-carWidth*.53,carWidth*.53])for(const z of [-baseLen*.32,baseLen*.32]){cylinderX(x,.38,z,wheelRadius,.24,tire,24);cylinderX(x+Math.sign(x)*.012,.38,z,wheelRadius*.58,.255,custom.wheels==='deep-dish'?[.63,.53,.4]:[.48,.55,.6],custom.wheels==='mesh'?24:custom.wheels==='turbine'?9:5);}
  const light=custom.lighting?.headlights==='amber'?[1,.55,.15]:custom.lighting?.headlights==='ice-blue'?[.55,.83,1]:[.92,.94,1];box([-.66,.7,baseLen*.515],[.34,.12,.035],light);box([.66,.7,baseLen*.515],[.34,.12,.035],light);
  if(custom.decals?.includes('racing-stripe')){box([-.22,.96,baseLen*.15],[.09,.025,baseLen*.55],secondary);box([.22,.96,baseLen*.15],[.09,.025,baseLen*.55],secondary);}
  if(custom.decals?.includes('side-graphics')){box([-carWidth*.51,.7,0],[.025,.2,1.5],secondary);box([carWidth*.51,.7,0],[.025,.2,1.5],secondary);}
  if(custom.decals?.includes('number-panel'))box([0,.96,-baseLen*.15],[.58,.025,.48],[.92,.92,.88]);
  if(custom.decals?.includes('sponsor-stack')){box([-carWidth*.51,.77,-.55],[.025,.035,.48],secondary);box([carWidth*.51,.77,-.55],[.025,.035,.48],secondary);}
  if(custom.hood==='vented'){box([-.28,1.015,1.38],[.08,.025,.38],dark);box([.28,1.015,1.38],[.08,.025,.38],dark);}if(custom.hood==='carbon')box([0,1.015,1.38],[1.55,.035,.72],[.08,.09,.1]);
  if(custom.skirts!=='factory')for(const x of [-1,1])box([x*carWidth*.52,.35,0],[.12,.13,baseLen*.62],secondary);
  if(custom.mirrors!=='factory')for(const x of [-1,1])box([x*carWidth*.48,1.08,.22],[.22,.12,.18],secondary);
 }
 return new Float32Array(data);}
/** Mount an interactive 3D model and return lifecycle controls. */
export function mountProceduralVehicle3D(canvas,vehicleId,customization,options={}){if(!canvas)return null;let gl;try{gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'});if(!gl)return null;}catch{return null;}let p,buff,disposed=false,angle=options.angle??-.42,zoom=options.zoom??1,camera=options.camera||'front',geometry;try{p=program(gl);buff=gl.createBuffer();}catch{return null;}const pos=gl.getAttribLocation(p,'aPosition'),norm=gl.getAttribLocation(p,'aNormal'),col=gl.getAttribLocation(p,'aColor'),vp=gl.getUniformLocation(p,'uViewProjection');const scene=options.scene||'showroom';const bg={showroom:[.045,.065,.085],street:[.035,.07,.095],track:[.035,.075,.065],industrial:[.075,.065,.07]}[scene]||[.045,.065,.085];gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.clearColor(...bg,1);geometry=buildVehiclePreviewGeometry(vehicleId,customization,scene);gl.bindBuffer(gl.ARRAY_BUFFER,buff);gl.bufferData(gl.ARRAY_BUFFER,geometry,gl.STATIC_DRAW);gl.useProgram(p);gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(norm);gl.enableVertexAttribArray(col);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,36,0);gl.vertexAttribPointer(norm,3,gl.FLOAT,false,36,12);gl.vertexAttribPointer(col,3,gl.FLOAT,false,36,24);let observer;
 const render=()=>{if(disposed)return;const rect=canvas.getBoundingClientRect(),w=Math.max(1,Math.floor(rect.width||640)),h=Math.max(1,Math.floor(rect.height||360)),dpr=Math.min(1.5,window.devicePixelRatio||1);if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr)){canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr);}gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);let a=angle;if(camera==='rear')a+=Math.PI;if(camera==='side')a+=Math.PI/2;let eye;if(camera==='top')eye=[0,8/zoom,.01];else eye=[Math.sin(a)*7/zoom,2.8/zoom,Math.cos(a)*7/zoom];const view=lookAt(eye,[0,.7,0]),proj=perspective(Math.PI/4,canvas.width/canvas.height,.1,80);gl.uniformMatrix4fv(vp,false,new Float32Array(multiply(proj,view)));gl.drawArrays(gl.TRIANGLES,0,geometry.length/9);};
 const resize=()=>render();if(typeof ResizeObserver!=='undefined'){observer=new ResizeObserver(render);observer.observe(canvas.parentElement||canvas);}canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();disposed=true;});render();return {render,setCamera(v){camera=v;render();},setZoom(v){zoom=clamp(v,.55,2.2);render();},setAngle(v){angle=v;render();},dispose(){disposed=true;observer?.disconnect();gl.deleteBuffer(buff);gl.deleteProgram(p);}};}
