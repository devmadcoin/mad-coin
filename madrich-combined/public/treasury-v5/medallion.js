import * as T from './three.module.min.js'
import {front,reverse,board,circuit} from './insignia.js'
export function medallion(scene){
 const root=new T.Group();scene.add(root)
 function texture(canvas){
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
 }
 // A strip-lit studio reflected in a turned brass finish.
 const studio=document.createElement('canvas');studio.width=studio.height=512
 const g=studio.getContext('2d'),band=g.createLinearGradient(55,0,427,512)
 ;['#63342a','#e18838','#ffde97','#fff7de','#b56427','#592317','#f3ab4c','#fff1c7','#fffdf4','#d28b34','#542210','#fbb663','#ffe6a6','#9e491b'].forEach((v,i)=>band.addColorStop(i/13,v))
 g.fillStyle=band;g.fillRect(0,0,512,512)
 const strips=g.createConicGradient(.2,256,256)
 for(let i=0;i<12;i++){strips.addColorStop(i/12,'#40201166');strips.addColorStop((i+.26)/12,'#fffddd77');strips.addColorStop((i+.6)/12,'#fff0')}
 g.fillStyle=strips;g.fillRect(0,0,512,512)
 const cap=texture(studio)
 const brass=new T.MeshMatcapMaterial({matcap:cap}),dark=new T.MeshMatcapMaterial({matcap:cap,color:0x723524})
 const enamel=new T.MeshPhongMaterial({color:0x251725,specular:0xd29779,shininess:54})
 const red=new T.MeshPhongMaterial({color:0xd0230e,specular:0xff9a76,shininess:32})
 function mesh(p,geo,m,z=0){const o=new T.Mesh(geo,m);p.add(o);o.position.z=z;return o}
 function shell(p,r,depth,m,z=0){const o=mesh(p,new T.CylinderGeometry(r,r,depth,144),m,z);o.rotation.x=Math.PI/2;return o}
 function ring(p,r,t,z,m=brass){return mesh(p,new T.TorusGeometry(r,t,12,144),m,z)}
 const trace=texture(board),pcb=new T.MeshBasicMaterial({map:trace})
 const map=texture(front),plates=[]
 for(const side of [1,-1]){
 const p=new T.Group();root.add(p);plates.push(p)
 if(side<0)p.rotation.y=Math.PI
 shell(p,1.85,.125,dark);ring(p,1.82,.064,.028);ring(p,1.78,.024,.083)
 shell(p,1.758,.05,enamel,.07)
 const material=new T.MeshPhongMaterial({map:side>0?map:texture(reverse),specular:0x664642,shininess:68})
 // Convex enamel, planar texture coordinates keep the logo undistorted.
 const dome=new T.RingGeometry(.00001,1.74,144,28)
 const v=dome.attributes.position,n=dome.attributes.normal
 for(let i=0;i<v.count;i++){
 const x=v.getX(i),y=v.getY(i),q=(x*x+y*y)/(1.74*1.74)
 v.setZ(i,.082*(1-q)+.024*(1-q**8))
 const k=(.164+.384*q**7)/(1.74*1.74)
 const normal=new T.Vector3(x*k,y*k,1).normalize()
 n.setXYZ(i,normal.x,normal.y,normal.z)
 }
 mesh(p,dome,material,.097)
 ring(p,1.747,.016,.097);ring(p,1.81,.029,-.059)
 mesh(p,new T.CircleGeometry(1.735,128),pcb,-.067).rotation.y=Math.PI
 }
 shell(root,1.77,.325,dark)
 for(const s of [-1,1]){
 ring(root,1.772,.038,s*.156);ring(root,1.66,.036,s*.164,red)
 mesh(root,new T.CircleGeometry(1.61,144),pcb,s*.171).rotation.y=s<0?Math.PI:0
 }
 const teeth=new T.InstancedMesh(new T.BoxGeometry(.041,.076,.25),brass,144),tmp=new T.Object3D()
 root.add(teeth)
 for(let i=0;i<144;i++){
 const a=i*Math.PI/72;tmp.rotation.z=a;tmp.position.set(-1.784*Math.sin(a),1.784*Math.cos(a),0)
 tmp.updateMatrix();teeth.setMatrixAt(i,tmp.matrix)
 }
 return state=>{
 root.visible=!!state;if(!state)return
 const {angle,y,roll,split,scale,blinked,tilt}=state
 root.rotation.set(tilt,angle,roll,'ZXY');root.position.y=y;root.scale.setScalar(scale)
 plates[0].position.z=.246+split*1.26;plates[1].position.z=-plates[0].position.z
 if(split>0&&circuit(state.time))trace.needsUpdate=true
 if(blinked)map.needsUpdate=true
 }
}
