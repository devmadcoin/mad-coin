import {medallion} from './medallion.js'
import * as T from './three.module.min.js'
export function model(canvas,context){
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(33,1,.1,60)
 const {PI,sin,cos}=Math
 function put(parent,obj,x=0,y=0,z=0){parent.add(obj);obj.position.set(x,y,z);return obj}
 const group=(p,...v)=>put(p,new T.Group(),...v)
 const mat=(color,shine=55,specular=0x575263)=>new T.MeshPhongMaterial({color,shininess:shine,specular})
 const red=mat(0xf21a0c,44,0xb58c88),black=mat(0x171325,24),rubber=mat(0x0f0d18,12,0x222234),white=mat(0xffefce),steel=mat(0x847fa9,22,0xffffff),gold=mat(0xff9520,27),ink=mat(0x090519,50,0x161423),cream=new T.MeshBasicMaterial({color:0xfff3cf})
 const ball=new T.SphereGeometry(1,44,30),box=new T.BoxGeometry(),rock=new T.DodecahedronGeometry(1,0)
 const mesh=(p,m,geo,...v)=>put(p,new T.Mesh(geo,m),...v)
 function oval(p,m,x,y,z,X,Y=X,Z=X,geom=ball){let o=mesh(p,m,geom,x,y,z);o.scale.set(X,Y,Z);return o}
 function hoop(p,m,x,y,z,r,s){return mesh(p,m,new T.TorusGeometry(r,s,10,48),x,y,z)}
 function patch(p,m,pts,z,d=.03){
 const shape=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
 return mesh(p,m,new T.ExtrudeGeometry(shape,{depth:d,bevelSegments:3,bevelSize:.025,bevelThickness:.025}),0,0,z)
 }
 put(scene,new T.HemisphereLight(0xfff4ff,0xccaaff,1.45))
 put(scene,new T.DirectionalLight(0xffebd9,2.25),-5,7,4)
 const rim=put(scene,new T.DirectionalLight(0x9cacff,4),4,3,-4)
 const bounce=put(scene,new T.DirectionalLight(0xff6633,1.55),-3,-2,-3)
 const island=group(scene,0,-2.41,0)
 oval(island,black,0,-.56,0,2.06,.86,1.69,rock)
 const disk=mesh(island,rubber,new T.CylinderGeometry(1.78,1.61,.25,60),0,.04,0)
 const ring=hoop(island,cream,0,.17,0,1.64,.018);ring.rotation.x=PI/2
 hoop(island,red,0,-.032,0,1.72,.056).rotation.x=PI/2
 oval(island,ink,0,.18,0,1.12,.012,.725)
 const satellites=[]
 for(let i=0;i<24;i++){
 const o=group(scene)
 if(i%4===0){
 const points=[];for(let n=0;n<8;n++){let r=n%2?.25:1;points.push([cos(n*PI/4)*r,sin(n*PI/4)*r])}
 patch(o,i%8?gold:steel,points,0,.23)
 }else oval(o,i%3?black:red,0,0,0,1,.84,.83,rock)
 satellites.push(o)
 }
 const showCoin=medallion(scene)
 let width,height
 return ({w,h,u,cy,t,a,c,ratio,coin})=>{
 if(w!==width||h!==height){
 width=w;height=h;renderer.setPixelRatio(ratio);renderer.setSize(w,h,false)
 cam.aspect=w/h;cam.fov=360/PI*Math.atan(h/(2*u*13));cam.position.set(0,1.45,12.92);cam.lookAt(0,0,0);cam.setViewOffset(w,h,0,h/2-cy,w,h);cam.updateProjectionMatrix()
 }
 showCoin(coin)
 satellites.forEach((o,i)=>{
 o.visible=!coin||i%3!==0
 const k=i*.73+t*.106+a*.28,r=2.28+(i*17%11)*.41
 o.position.set((i%2?1:-1)*(r+.28*sin(k)),sin(i*14.3)*2.39+.24*cos(2*k)-.32,1.9*cos(k)-.85)
 o.rotation.set(k*.85,k*.54,k*.42);o.scale.setScalar((i%4?.083:.215)+(i*11%7)*.028)
 })
 renderer.render(scene,cam)
 }
}
