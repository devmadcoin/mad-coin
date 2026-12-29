import {original,eyelids,flatCoin} from './insignia.js'
const $=s=>document.querySelector(s),stage=$('#stage'),home=$('#home'),motion=$('#motion')
const colors=[['#253583','#797afa','#ffc2ae','#393487','#191651','#ff9862'],['#871f49','#f35056','#ffd88b','#ac3644','#471539','#ffca69'],['#073b53','#17a398','#faffbb','#146465','#04283e','#54ffdd']]
let w,h,u,cy,palette=0,turn=-.25,look=0,lift=0,drag,visible=true,dirty=true,clock=0,last=0,draw
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let paused=reduce.matches,introDone=paused
function pause(on){
 paused=on;if(on)introDone=true;dirty=true;motion.textContent=on?'▶　Play':'Ⅱ　Pause'
 document.documentElement.dataset.decorativeMotion=on?'paused':'running'
 document.dispatchEvent(new CustomEvent('mad-motion-change',{detail:{paused:on}}))
}
motion.onclick=()=>pause(!paused);reduce.onchange=()=>pause(reduce.matches);pause(paused)
const sky=document.createElement('canvas'),ctx=sky.getContext('2d')
stage.prepend(sky)
const ratio=Math.min(devicePixelRatio,1.6)
function resize(){
 w=stage.clientWidth;h=stage.clientHeight;u=Math.min(h/(w<=800?7.1:7.45),w/4.25);cy=h*(w<=800?.422:.452)
 sky.width=w*ratio;sky.height=h*ratio;ctx.scale(ratio,ratio);dirty=true
}
resize();new ResizeObserver(resize).observe(stage)
const {sin,cos,PI}=Math
function background(t){
 const g=ctx;g.clearRect(0,0,w,h);
 // Transparent chamber atmosphere: no artificial landscape hiding the HQ architecture.
 const glow=g.createRadialGradient(w*.5,h*.69,0,w*.5,h*.69,Math.max(w,h)*.43);glow.addColorStop(0,'#ffc47c18');glow.addColorStop(1,'#ffc47c00');g.fillStyle=glow;g.fillRect(0,0,w,h);
 let seed=83;function rnd(){return (seed=seed*16807%2147483647)/2147483647}
 for(let i=0;i<34;i++){const x=rnd()*w,y=rnd()*h*.78,r=rnd()*1.2+.25;g.fillStyle='#ffe2b1';g.globalAlpha=.18+.12*(1+sin(i+t*.7));g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()}
 g.globalAlpha=1
}
let expanded=false,split=0,flipStart=-3,from=0,target=0
let showStep=0,nextShow=1.8,manualUntil=0;
function manual(){introDone=true;showStep=0;nextShow=clock+20;manualUntil=nextShow;}
function autoShow(){
 if(paused||drag||clock<manualUntil||clock<nextShow)return;
 // The illustrated coin opens, closes, flips to its reverse, then returns to the face.
 if(showStep===0){if(expanded){nextShow=clock+5;return;}expanded=true;label();showStep=1;nextShow=clock+2.8;}
 else if(showStep===1){expanded=false;label();showStep=2;nextShow=clock+1.65;}
 else if(showStep===2){action('flip',true);showStep=3;nextShow=clock+2.8;}
 else{action('flip',true);showStep=0;nextShow=clock+12;}
}
function label(){
 $('#spin').textContent=expanded?'Rejoin':'Layers'
 $('#spin').setAttribute('aria-pressed',expanded)
 $('#tip').textContent=expanded?'Circuit illustration · drag to turn':'Drag to turn · tap to flip'
}
label()
function facing(){
 const k=Math.min(1,(clock-flipStart)/1.09)
 return from+(target-from)*k*k*(3-2*k)
}
function action(a,automatic=false){
 if(!automatic)manual();introDone=true;
 if(a==='spin'){expanded=!expanded;label()}
 else{
 from=facing()+turn+.25;turn=-.25
 target=(Math.round(from/PI)+1)*PI
 flipStart=paused?clock-2:clock
 }
 dirty=true
}
$('#spin').onclick=()=>action('spin');$('#jump').onclick=()=>action('flip')
stage.onpointerdown=e=>{manual();drag={x:e.clientX,y:e.clientY,start:turn};stage.setPointerCapture(e.pointerId)}
stage.onpointermove=e=>{
 if(drag){manual();turn=drag.start+7*(e.clientX-drag.x)/w;dirty=true}
 else if(!paused){look=(e.clientX-stage.getBoundingClientRect().left)/w-.5;lift=(e.clientY-stage.getBoundingClientRect().top)/h-.5}
}
stage.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)action('flip');drag=null}
stage.onpointercancel=()=>drag=null
stage.onpointerleave=()=>look=lift=0
stage.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){manual();turn+=e.key==='ArrowLeft'?-.32:.32;dirty=true}else if(['Enter',' '].includes(e.key))action('flip');else return;e.preventDefault()}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;last=0;if(visible&&draw&&!started){started=true;requestAnimationFrame(frame)}}).observe(stage)
let started=false,gaze=0,pitch=0
function frame(now){
 if(!visible||!draw){started=false;return}
 requestAnimationFrame(frame)
 if($('#vault').open||modal.open|| (paused&&!dirty)||(!dirty&&now-last<1000/(w<800?30:50)))return
 if(!paused){clock+=Math.min(.06,(now-last)/1000);gaze+=(look-gaze)*.14;pitch+=(lift-pitch)*.14}
 last=now;dirty=false
 autoShow();
 const t=clock,a=turn
 background(t)
 const delta=Number(expanded)-split
 split=paused||Math.abs(delta)<.001?Number(expanded):split+delta*.14
 const arc=sin(PI*Math.min(1,(clock-flipStart)/1.09))
 const entry=!introDone&&!paused?2.05*(1-Math.min(1,clock/1.12))**2.2:0;
 if(clock>=1.12)introDone=true;
 const coin={
 angle:turn+facing()-.16+entry+.165*sin(t*1.25)+gaze*.33-.48*split,
 tilt:-.22+.09*cos(t*1.6)+pitch*.27+arc*.33,
 roll:.09*sin(t*.92)-.11-.2*arc,
 y:.06+.075*sin(t*2.1)+arc*.48,
 time:t,split,scale:Math.min(1.02,w/(4.38*u))*(1-.29*split),blinked:eyelids(t)
 }
 draw({w,h,u,cy,t,a,c:colors[palette],ratio,coin})
 if(capture)poster()
}
async function init(){
 try{await original.decode()}catch{return}
 try{
 const canvas=document.createElement('canvas')
 const gl=location.search!=='?illustrated'&&canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!gl)throw Error('WebGL2 unavailable')
 draw=await (await import('./vinyl.js')).model(canvas,gl)
 stage.append(canvas);stage.dataset.renderer='webgl'
 canvas.addEventListener('webglcontextlost',()=>{canvas.remove();fallback()})
 }catch(err){console.info(err.message);fallback()}
 $('#poster').remove();started=true;requestAnimationFrame(frame)
}
function fallback(){stage.dataset.renderer='illustration';draw=data=>flatCoin(ctx,data);dirty=true}
init()
// Composite immediately after the WebGL draw while the drawing buffer is valid.
let capture=false
const modal=$('#print')
const snap=$('#snap');if(snap)snap.onclick=()=>{if(draw){capture=dirty=true}}
$('#close').onclick=()=>modal.close()
modal.onclose=()=>{last=0;dirty=true}
function poster(){
 capture=false
 const page=document.createElement('canvas'),g=page.getContext('2d')
 page.width=1080;page.height=1350
 const fill=g.createLinearGradient(0,0,0,1350)
 ;[0,.46,.75,1].forEach((v,i)=>fill.addColorStop(v,colors[palette][i]))
 g.fillStyle=fill;g.fillRect(0,0,1080,1350)
 g.fillStyle='#fff8e9';g.save();g.translate(40,108);g.fill(new Path2D($('h1 path').getAttribute('d')),'evenodd');g.restore()
 const scale=Math.max(1080/w,1350/h)
 for(const layer of stage.querySelectorAll('canvas'))g.drawImage(layer,(1080-w*scale)/2,Math.min(0,625-cy*scale),w*scale,h*scale)
 const fade=g.createLinearGradient(0,1040,0,1350);fade.addColorStop(0,'#09092000');fade.addColorStop(1,'#09091f')
 g.fillStyle=fade;g.fillRect(0,1040,1080,310)
 g.fillStyle='#fff8e9';g.font='bold 26px monospace';g.fillText('MAD RICH CLUB   /   TREASURY',44,65);g.fillText('TREASURY   /   01',44,1296)
 g.textAlign='right';g.font='900 82px Arial';g.fillText('MAD AI',1040,1302)
 $('#print img').src=$('#print a').href=page.toDataURL()
 modal.showModal()
}
