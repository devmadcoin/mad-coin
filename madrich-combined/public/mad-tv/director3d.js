import * as THREE from '/mad-tv/vendor/three.module.min.js';

// Entire scene is original, procedural geometry. No external models, textures, motion libraries, or music.
const mount=document.getElementById('studioArt');
const broadcast=document.getElementById('broadcast');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let renderer;
try{
 renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.15));renderer.shadowMap.enabled=false;
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;
}catch(error){document.body.dataset.studio3d='unavailable';console.warn('3D unavailable; original 2D backup stays visible.');throw error;}
const scene=new THREE.Scene();scene.background=new THREE.Color(0x081326);scene.fog=new THREE.FogExp2(0x081326,.025);
const camera=new THREE.PerspectiveCamera(40,1,.1,70);
const target=new THREE.Vector3(0,2.30,0);
const clock=new THREE.Clock();
const shadow=mesh=>mesh;
const physical=(c,rough=.42,metal=.1)=>new THREE.MeshStandardMaterial({color:c,roughness:rough,metalness:metal});
const glow=(c,p=.7)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:p,roughness:.4,metalness:.15});
const mats={
 floor:physical(0x14283f,.43,.25), wall:physical(0x142c48,.48,.27), wallDark:physical(0x091a31,.65,.12),
 trim:physical(0x3f6d9d,.36,.58), steel:physical(0x304d6b,.28,.65), desk:physical(0x15304d,.32,.52), deskTop:physical(0x132a43,.23,.45),
 gold:physical(0xe8aa42,.27,.64), goldDark:physical(0x95622d,.36,.58), coin:physical(0x9c1d29,.32,.43), face:physical(0xd62838,.29,.39),
 black:physical(0x110e1d,.53,.05), coat:physical(0x121b28,.78,.06), lapel:physical(0x213651,.64,.08), shirt:physical(0xf6e8dc,.66,.0),
 tie:physical(0xda263c,.48,.09), cuff:physical(0xe4eaf3,.64,.05), hand:physical(0x9d2638,.52,.06), teeth:physical(0xf6dfd3,.62,0), lip:physical(0x8f1c38,.44,.06),
 ice:glow(0x54adff,2.2), dimIce:glow(0x599ee8,.45), red:glow(0xf03c53,1.4), amber:glow(0xe0b46f,.6), screen:glow(0x12365c,.36)
};
function mesh(geometry,material,parent=scene){const m=shadow(new THREE.Mesh(geometry,material));parent.add(m);return m}
function box(x,y,z,w,h,d,mat,parent=scene){const m=mesh(new THREE.BoxGeometry(w,h,d),mat,parent);m.position.set(x,y,z);return m;}
function sphere(x,y,z,rx,ry,rz,mat,parent=scene,seg=24){const m=mesh(new THREE.SphereGeometry(1,Math.min(32,seg),12),mat,parent);m.position.set(x,y,z);m.scale.set(rx,ry,rz);return m;}
function cylinder(x,y,z,r1,r2,height,mat,parent=scene,n=64){const m=mesh(new THREE.CylinderGeometry(r1,r2,height,n),mat,parent);m.position.set(x,y,z);return m;}
function ring(x,y,z,r,t,mat,parent=scene){const m=mesh(new THREE.TorusGeometry(r,t,12,48),mat,parent);m.position.set(x,y,z);return m;}
function plate(points,depth,material,parent=scene,round=.02){const s=new THREE.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();const geo=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:round>0,bevelSegments:2,steps:1,bevelSize:round,bevelThickness:round,curveSegments:8});return mesh(geo,material,parent);}
function wire(points,r,mat,parent=scene){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));return mesh(new THREE.TubeGeometry(curve,20,r,6,false),mat,parent);}
function bar(from,to,width,depth,mat,parent=scene){const a=new THREE.Vector3(...from),b=new THREE.Vector3(...to),delta=b.clone().sub(a);const m=mesh(new THREE.BoxGeometry(width,delta.length(),depth),mat,parent);m.position.copy(a.clone().add(b).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return m;}
function label(text,sub,w,h,p,{color='#e8f5ff',accent='#ff4459',background='rgba(8,20,39,0.92)',logo=false}={}){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;const c=canvas.getContext('2d');c.clearRect(0,0,1024,256);if(background){c.fillStyle=background;c.fillRect(0,0,1024,256)}
 c.fillStyle=accent;c.fillRect(0,0,10,256);c.font='800 112px sans-serif';c.textBaseline='middle';c.textAlign='center';c.fillStyle=color;
 if(logo){c.measureText('MAD');c.textAlign='right';c.fillText('MAD',540,105);c.fillStyle=accent;c.textAlign='left';c.fillText('TV',550,105);c.textAlign='center';}
 else{c.font='800 60px sans-serif';c.fillText(text,512,95,940)}
 c.fillStyle='#a1c8ed';c.font='600 29px monospace';c.fillText(sub,512,188,940);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4);
 const plane=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}));plane.position.set(...p);scene.add(plane);return plane;
}
// Deep-set stage, framing, wall panels, edge strips and raised polished floor.
box(0,-.22,-.5,13,.35,12,mats.floor);box(0,2.35,-3.65,12,5.8,.3,mats.wallDark);
const floorRing=mesh(new THREE.RingGeometry(2.8,2.83,96),mats.dimIce);floorRing.rotation.x=-Math.PI/2;floorRing.position.set(0,-.025,.45);
for(let side of [-1,1]){
 let wall=box(side*5.2,2.3,-1.7,4.5,5.2,.24,mats.wall);wall.rotation.y=side*-.52;
 for(let k=0;k<4;k++){const x=side*(2.7+k*.61);const y=1.96;const panel=box(x,y,-3.38,.47,3.65,.18,mats.wall);box(x,y,-3.25,.026,3.48,.032,mats.dimIce);box(x,3.9,-3.18,.36,.025,.025,mats.ice);}
 const slab=box(side*3.07,1.2,-2.8,1.2,2.3,.25,mats.steel);slab.rotation.y=side*-.08;
 box(side*3.07,1.2,-2.60,1.06,2.12,.08,mats.screen);
 for(let i=0;i<8;i++){const h=.12+(.68*((i*7%9)/8));box(side*3.07-.38+i*.10,.47+h/2,-2.53,.055,h,.03,mats.dimIce);}
 // purely decorative overhead lights and in-set vertical LEDs
 box(side*2.77,4.67,-1.5,.09,.045,3.6,mats.ice);
 box(side*5.45,2.2,.3,.055,4.1,.055,mats.ice);
 box(side*2.9,.065,.7,1.20,.035,.04,mats.red);
}
// Central editorial backdrop: physical screen and brand lettering with depth.
box(0,3.42,-3.12,5.7,2.67,.26,mats.steel);
box(0,3.42,-2.93,5.50,2.47,.08,mats.wall);
box(0,4.67,-2.86,5.35,.038,.05,mats.ice);
box(0,2.18,-2.86,5.35,.034,.05,mats.dimIce);
for(let i=0;i<2;i++){box(i?2.6:-2.6,3.43,-2.86,.037,2.41,.035,mats.dimIce);}
ring(0,3.28,-2.81,1.09,.013,mats.dimIce);ring(0,3.28,-2.80,1.28,.009,mats.dimIce);
label('', 'THE NEWSROOM',2.14,.54,[0,4.21,-2.77],{logo:true});
label('SOURCE DESK','FACTS BEFORE REACTIONS',1.78,.44,[-1.58,2.61,-2.77],{background:'rgba(10,23,43,.9)'});
label('MAD EDITORIAL','ORIGINAL COMMENTARY',1.78,.44,[1.58,2.61,-2.77],{background:'rgba(10,23,43,.9)',accent:'#ff5364'});
// Studio desk: beveled fascia, inset luminous trim, broad top, front screen.
let desk=new THREE.Group();scene.add(desk);
const deskBody=plate([[-2.27,.3],[-2.50,1.27],[2.50,1.27],[2.27,.3]],.78,mats.desk,desk,.065);deskBody.position.z=.27;
const front=plate([[-2.19,.38],[-2.37,1.15],[2.37,1.15],[2.19,.38]],.05,mats.wallDark,desk,.035);front.position.z=1.10;
const frontInset=plate([[-.95,.48],[-1.16,1.05],[1.16,1.05],[.95,.48]],.08,mats.steel,desk,.026);frontInset.position.z=1.18;
box(0,1.34,.67,5.11,.13,1.35,mats.deskTop,desk);
box(0,1.405,.69,5.00,.028,1.28,mats.steel,desk);
box(0,1.15,1.18,4.6,.029,.035,mats.ice,desk);
box(0,.45,1.17,4.27,.029,.035,mats.red,desk);
for(let side of [-1,1]){
 const p=plate([[1.2*side,.61],[2.09*side,.61],[2.15*side,.93],[1.09*side,.93]],.025,mats.desk,desk,.018);p.position.z=1.175;
 box(side*1.64,.77,1.22,.64,.019,.025,mats.dimIce,desk);
}
label('', 'MAD RICH CLUB',1.89,.52,[0,.77,1.36],{logo:true,background:'rgba(5,16,32,.96)'});
// A news microphone on the desk, one small set prop (no copied marks).
for(let side of [-1,1]){
 cylinder(side*1.55,1.48,.68,.13,.13,.055,mats.black,scene,24);
 bar([side*1.55,1.49,.68],[side*1.41,1.76,.6],.035,.035,mats.steel);
 sphere(side*1.41,1.78,.59,.085,.10,.085,mats.black);
 ring(side*1.41,1.78,.65,.068,.008,mats.red);
}
// Original coin head and humanoid suit torso, with distinct face components and two hinged suit arms.
const host=new THREE.Group();host.position.set(0,0,-.47);scene.add(host);
const torso=plate([[-.78,1.38],[-.77,2.33],[-.54,2.58],[.54,2.58],[.77,2.33],[.78,1.38]],.39,mats.coat,host,.10);torso.position.z=-.13;
sphere(-.58,2.33,.13,.32,.28,.25,mats.coat,host);sphere(.58,2.33,.13,.32,.28,.25,mats.coat,host);
const shirt=plate([[-.34,2.58],[.34,2.58],[.22,1.48],[-.22,1.48]],.045,mats.shirt,host,.012);shirt.position.z=.40;
const tie=plate([[-.11,2.47],[.11,2.47],[.085,2.12],[.14,1.71],[0,1.49],[-.14,1.71],[-.085,2.12]],.03,mats.tie,host,.012);tie.position.z=.462;
const lp=plate([[-.50,2.55],[-.20,2.53],[-.12,2.10],[-.32,1.84],[-.47,2.19],[-.58,2.38]],.035,mats.lapel,host,.018);lp.position.z=.455;
const rp=plate([[.50,2.55],[.20,2.53],[.12,2.10],[.32,1.84],[.47,2.19],[.58,2.38]],.035,mats.lapel,host,.018);rp.position.z=.455;
for(let j=0;j<2;j++)sphere(.0,1.60+j*.14,.47,.028,.028,.016,mats.black,host);
const pin=cylinder(.52,2.17,.52,.078,.078,.035,mats.red,host,32);pin.rotation.x=Math.PI/2;
cylinder(0,2.64,.0,.28,.31,.26,mats.goldDark,host);
const arms=[];
for(const side of [-1,1]){
 const upper=new THREE.Group();upper.position.set(side*.74,2.32,.05);host.add(upper);
 sphere(0,-.25,0,.16,.34,.19,mats.coat,upper);
 const elbow=new THREE.Group();elbow.position.set(0,-.48,0);upper.add(elbow);
 sphere(0,-.15,.03,.16,.23,.17,mats.coat,elbow);
 const cuff=cylinder(0,-.35,.03,.144,.144,.12,mats.cuff,elbow,24);
 const hand=new THREE.Group();hand.position.set(0,-.44,.08);elbow.add(hand);
 sphere(0,-.10,.035,.14,.19,.11,mats.hand,hand);
 sphere(-side*.10,-.04,.09,.073,.10,.07,mats.hand,hand);
 for(let j=0;j<3;j++)wire([[-.085+j*.075,-.14,.13],[-.08+j*.075,-.22,.115],[-.06+j*.075,-.27,.08]],.007,mats.coin,hand);
 arms.push({side,upper,elbow});
}
for(const part of host.children){part.position.x*=1.24;part.scale.x*=1.24;}
const head=new THREE.Group();head.position.set(0,3.29,.0);host.add(head);
const coinBody=cylinder(0,0,0,.92,.92,.24,mats.goldDark,head);coinBody.rotation.x=Math.PI/2;
for(const zz of [-.135,.135]){
 ring(0,0,zz,.887,.055,mats.gold,head);
 const rim=cylinder(0,0,zz,.87,.87,.055,mats.gold,head);rim.rotation.x=Math.PI/2;
}
const inner=cylinder(0,0,.182,.823,.823,.035,mats.black,head);inner.rotation.x=Math.PI/2;
const face=cylinder(0,0,.218,.786,.786,.055,mats.face,head);face.rotation.x=Math.PI/2;
sphere(0,.035,.25,.766,.745,.115,mats.face,head,48);
ring(0,0,.205,.806,.019,mats.goldDark,head);
const gleam=wire([[-.60,.27,.32],[-.45,.5,.33],[-.19,.64,.32],[.06,.66,.31]],.025,physical(0xff9a8c,.35,.03),head);
const eyes=[],brows=[];
for(const side of [-1,1]){
 const ex=side*.265,eye=new THREE.Group();eye.position.set(ex,.075,.36);head.add(eye);
 sphere(0,0,0,.107,.119,.047,mats.black,eye);
 sphere(-.021,.030,.038,.025,.026,.013,mats.teeth,eye,16);
 eyes.push(eye);
 const b=new THREE.Group();b.position.set(ex,.255,.39);b.rotation.z=side*.36;head.add(b);
 plate([[-.187,-.035],[.187,-.035],[.176,.045],[-.185,.073]],.026,mats.black,b,.020);
 brows.push({b,side});
 wire([[side*.54,-.15,.316],[side*.46,-.19,.34]],.018,mats.coin,head);
}
// Three-dimensional mouth with a real dark cavity and teeth, and a separate resting frown.
const resting=wire([[-.31,-.36,.37],[-.16,-.25,.39],[0,-.22,.4],[.16,-.25,.39],[.31,-.36,.37]],.043,mats.black,head);
const mouth=new THREE.Group();mouth.position.set(0,-.27,.39);head.add(mouth);
 sphere(0,-.028,0,.24,.115,.035,mats.black,mouth);
 sphere(0,.035,.025,.177,.024,.014,mats.teeth,mouth);
 sphere(0,-.092,.023,.115,.024,.016,mats.lip,mouth);
 mouth.visible=false;
 // Edge grooves are actual geometry rather than a texture.
for(let i=0;i<32;i++){const t=i/32*Math.PI*2;const x=.925*Math.cos(t),y=.925*Math.sin(t);const groove=box(x,y,-.006,.019,.020,.14,mats.goldDark,head);groove.rotation.z=t;}
// Lightweight directional lights and physically shaded bevels avoid a blocking environment-map prepass.
// A bright highlight strip and gold bevel communicate metallic depth even on software WebGL.
const hemi=new THREE.HemisphereLight(0xcce7ff,0x17233b,1.55);scene.add(hemi);
const key=new THREE.DirectionalLight(0xffdbba,2.6);key.position.set(-3.5,6.5,5.5);key.castShadow=false;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-5;key.shadow.camera.right=5;key.shadow.camera.top=6;key.shadow.camera.bottom=-3;key.shadow.bias=-.0008;scene.add(key);
const fill=new THREE.DirectionalLight(0x73b5ff,1.05);fill.position.set(4,3.8,3.5);scene.add(fill);
const rim=new THREE.DirectionalLight(0x489bff,2.3);rim.position.set(-2,4.5,-4);scene.add(rim);
const rimRed=new THREE.PointLight(0xff4459,22,12,2);rimRed.position.set(2.7,3.9,-1.4);scene.add(rimRed);
const deckLight=new THREE.PointLight(0x54adff,6,7,1.8);deckLight.position.set(0,.83,2.15);scene.add(deckLight);
const cams={
 wide:{pos:new THREE.Vector3(0,3.21,7.65),look:new THREE.Vector3(0,2.37,-.12),fov:40},
 source:{pos:new THREE.Vector3(.97,3.35,7.0),look:new THREE.Vector3(.70,2.59,-.20),fov:40},
 reaction:{pos:new THREE.Vector3(-.21,3.62,4.56),look:new THREE.Vector3(0,3.17,-.25),fov:34}
};
camera.position.copy(cams.wide.pos);camera.lookAt(cams.wide.look);target.copy(cams.wide.look);
mount.classList.add('has-three');
renderer.domElement.className='three-canvas';renderer.domElement.setAttribute('aria-hidden','true');mount.append(renderer.domElement);
document.body.dataset.studio3d='initializing';
const resize=()=>{const b=mount.getBoundingClientRect();if(b.width<2||b.height<2)return;renderer.setSize(b.width,b.height,false);camera.aspect=b.width/b.height;camera.updateProjectionMatrix();};
new ResizeObserver(resize).observe(mount);resize();
let last=0,previousMode="wide",enteredAt=0;
function animate(){
 requestAnimationFrame(animate);const t=clock.getElapsedTime(),dt=Math.min(.10,t-last);if(dt<.05)return;last=t;
 if(document.hidden)return;
 const mode=broadcast.dataset.camera||'wide',v=cams[mode]||cams.wide,paused=document.body.dataset.motion==='paused',talk=document.body.dataset.speaking==='true'&&!paused,angry=mode==='reaction';
 if(mode!==previousMode){previousMode=mode;enteredAt=t;}const cueT=t-enteredAt;
 const still=reduce.matches;const speed=still?1:1-Math.exp(-dt*7);
 camera.position.lerp(v.pos,speed);target.lerp(v.look,speed);camera.fov+=(v.fov-camera.fov)*speed;camera.updateProjectionMatrix();camera.lookAt(target);
 const movement=still||paused?0:1;
 host.position.y=.018*Math.sin(t*2.3)*movement;head.rotation.y=(mode==='source'?.07:0)+.035*Math.sin(t*1.6)*movement;head.rotation.z=movement*(angry?.023*Math.sin(t*3.5):.012*Math.sin(t*1.1));head.rotation.x=angry?-.08:0;
 for(const {b,side} of brows){b.rotation.z=side*(angry?.48:.36);b.position.y=.255+(angry?(side>0?.055:-.025):0)}
 const btime=t%5.8,blink=movement&&btime>5.64?Math.max(.10,1-Math.sin((btime-5.64)/.16*Math.PI)*.9):1;for(const eye of eyes)eye.scale.y=blink;
 resting.visible=!talk;mouth.visible=talk;if(talk){mouth.scale.y=still?.64:.42+.72*Math.abs(Math.sin(t*10.4)+.21*Math.sin(t*17.3));mouth.scale.x=.92+.10*Math.cos(t*7);}
 for(const {side,upper,elbow} of arms){const gesture=angry?Math.sin(Math.PI*Math.min(1,cueT/2.2)):0;const g=movement*(.025*Math.sin(t*1.9)+.25*gesture);upper.rotation.z=side*(-.14-g);upper.rotation.x=-.27-(angry?.24*gesture:0);elbow.rotation.x=-.63-.27*gesture;elbow.rotation.z=side*.10;}
 renderer.render(scene,camera);if(document.body.dataset.studio3d!=='ready')document.body.dataset.studio3d='ready';
}
animate();
renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();mount.classList.remove('has-three');document.body.dataset.studio3d='unavailable';});
