// Source is the original transparent 1920 x 1080 PNG. Preserve native pixels at rest.
export const original=new Image()
original.src='/mad-logo.png'
function sheet(n=960){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=n
 return canvas
}
export const front=sheet(),reverse=sheet()
const g=front.getContext('2d'),r=reverse.getContext('2d')
let previous=-1
export function eyelids(time){
 const amount=Math.round(9*Math.max(0,1-Math.abs((time+1.25)%4.45-3)/.155))
 if(previous===amount)return false
 previous=amount
 g.drawImage(original,480,60,960,960,0,0,960,960)
 if(amount){
 // Keep the brow tips anchored while drawing the lower eye contour up to meet them.
 const k=amount/9
 const left=194
 g.drawImage(original,941,285,24,16,left,292,574,137)
 const height=138*(1-.84*k)
 g.drawImage(original,674,352,574,138,left,292,574,height)
 }
 return true
}
r.fillStyle='#151120';r.fillRect(0,0,960,960)
r.translate(480,480)
function circle(radius,weight,color){
 r.strokeStyle=color;r.lineWidth=weight;r.beginPath();r.arc(0,0,radius,0,Math.PI*2);r.stroke()
}
for(let i=0;i<36;i++)circle(12+i*9,1.6,'#463440')
for(let i=0;i<120;i++){
 r.rotate(Math.PI/60);r.fillStyle=i%5?'#b37851':'#ffe3a6'
 r.fillRect(-2,422,4,i%5?11:27)
}
circle(463,6,'#f6c183');circle(322,5,'#f6c183');circle(310,2,'#875035')
// Start after the index ruby at twelve and read clockwise.
const mint=document.querySelector('#mint').textContent
r.save()
r.textAlign='center'
r.font='bold 54px monospace'
r.fillStyle='#fa3324'
r.beginPath();r.arc(0,-371,17,0,2*Math.PI);r.fill()
for(const ch of mint){
 r.rotate(2*Math.PI/(mint.length+1))
 r.fillStyle='#6b381d';r.fillText(ch,0,-349)
 r.fillStyle='#ffdfa3';r.fillText(ch,0,-352)
}
r.restore()
r.save();r.scale(1.08,1.08);r.translate(-178,-170)
r.fillStyle='#ffc279';r.fill(new Path2D(document.querySelector('h1 path').getAttribute('d').split('ZM363')[0]+'Z'));r.restore()

export function flatCoin(g,{w,cy,u,coin}){
 const {angle,y,roll,split,scale}=coin;if(split)circuit(coin.time)
 g.save();g.translate(w/2,cy-y*u);g.scale(u*scale,u*scale);g.rotate(-roll)
 const dx=Math.sin(angle),face=Math.cos(angle),width=Math.max(.01,Math.abs(face))
 function disc(offset,radius,color,img){
 g.save();g.translate(offset*dx,0);g.scale(width,1)
 g.beginPath();g.arc(0,0,radius,0,Math.PI*2);g.fillStyle=color;g.fill()
 if(img){g.clip();g.drawImage(img,-radius,-radius,radius*2,radius*2)
 const glass=g.createLinearGradient(-1.4,-1.5,1.5,1.4)
 glass.addColorStop(0,'#fff8d970');glass.addColorStop(.45,'#fff0');glass.addColorStop(1,'#12001065')
 g.fillStyle=glass;g.fillRect(-2,-2,4,4)}
 g.restore()
 }
 const metal=g.createLinearGradient(0,-1.9,0,1.9)
 ;['#7f422a','#fff4d6','#e4a861','#502014','#ffd998','#7f3b21','#fffdd5','#bd6c29'].forEach((v,i)=>metal.addColorStop(i/7,v))
 const sign=face>0?1:-1
 for(const part of [-1,0,1]){
 const z=part*(.25+split*1.26)*sign
 for(let i=-12;i<=12;i++)disc(z+i*.01*sign,part?1.87:1.81,i%4?metal:'#b37341')
 disc(z+.13*sign,1.79,'#271326',part===1?(face>0?front:reverse):board)
 }
 g.restore()
}

// Decorative traces only. The canvas never reads the wallet.
export const board=sheet(512)
let tick=-1
export function circuit(time){
 const frame=Math.floor(time*20)
 if(frame===tick)return false
 tick=frame
 const b=board.getContext('2d')
 b.save();b.translate(256,256);b.fillStyle='#110e22';b.fillRect(-256,-256,512,512)
 for(let i=0;i<32;i++){
 b.rotate(Math.PI/16)
 b.strokeStyle=i%4?'#926244':'#ff9857';b.lineWidth=3
 b.beginPath();b.moveTo(91,0);b.lineTo(135,0);b.lineTo(154,16);b.lineTo(208,16);b.lineTo(222,2);b.lineTo(246,2);b.stroke()
 b.fillStyle='#e7a761';b.fillRect(228,-3,10,10)
 const x=92+((time*95+i*43)%138)
 b.fillStyle=i%3?'#65ffde':'#ffd48a'
 b.shadowColor=b.fillStyle;b.shadowBlur=12;b.fillRect(x-5,Math.max(0,Math.min(16,(x-135)*.84,(224-x)))-3,10,6);b.shadowBlur=0
 }
 b.textAlign='center';b.font='bold 60px monospace';b.fillStyle='#ffe0a2';b.fillText('</>',0,19)
 b.rotate(-time*.42);b.font='bold 20px monospace';b.fillStyle='#fff0c5'
 for(const ch of '0101 • MAD AI • 1010 • READ ONLY • '.repeat(2)){b.fillText(ch,0,-174);b.rotate(2*Math.PI/70)}
 b.restore();return true
}
