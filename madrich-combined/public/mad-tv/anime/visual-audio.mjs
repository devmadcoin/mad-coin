import {matchingTimeline,shapeAt} from './viseme.mjs';
// Visual-only motion support for already-verified Steven playback.
// Does not create a MediaElementSource, route, mutate, pause or synthesize audio.
const FPS=30,WINDOW=.04,MAX_SECONDS=30,cache=new Map();
let media=null,currentURL='',currentCueKey=null,frames=null,timeline=null,generation=0;
export function envelopeFromSamples(samples,sampleRate){
 if(!samples?.length||!Number.isFinite(sampleRate)||sampleRate<1000||samples.length>sampleRate*(MAX_SECONDS+1))return [];
 const frames=[],step=sampleRate/FPS,win=Math.round(sampleRate*WINDOW);let peak=0,low=0,prev=0;
 for(let k=0;k<Math.ceil(samples.length/step);k++){const start=Math.floor(k*step),end=Math.min(samples.length,start+win);let e=0,lo=0,z=0;
  for(let i=start;i<end;i++){const x=samples[i];if(!Number.isFinite(x))continue;low+=.12*(x-low);e+=x*x;lo+=low*low;if((x>=0)!==(prev>=0))z++;prev=x;}
  const n=Math.max(1,end-start),rms=Math.sqrt(e/n);peak=Math.max(peak,rms);frames.push({rms,low:e>1e-8?Math.min(1,lo/e):0,z:z/n});
 }
 const gain=Math.max(.045,peak*.5);let smooth=0;return frames.map(f=>{const raw=Math.max(0,Math.min(1,(f.rms-.009)/gain));smooth=raw>smooth?.78*raw+.22*smooth:.6*raw+.4*smooth;const open=smooth<.055?0:smooth;return Object.freeze({open,round:open>.08&&f.low>.20?.65:.22,accent:open>.78});});
}
async function readEnvelope(url,identity){
 if(!url.startsWith('blob:'))return {frames:[],timeline:null};
 const Offline=globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext;if(!Offline)return {frames:[],timeline:null};
 const res=await fetch(url);if(!res.ok)return {frames:[],timeline:null};const buf=await res.arrayBuffer();if(buf.byteLength>128*1024)return {frames:[],timeline:null};
 const decoded=await new Offline(1,1,24000).decodeAudioData(buf.slice(0));
 if(decoded.duration>MAX_SECONDS+1)return {frames:[],timeline:null};let samples=decoded.getChannelData(0);return {frames:envelopeFromSamples(samples,decoded.sampleRate),timeline:matchingTimeline(buf,identity)};
}
export function registerVerifiedMedia(el,identity){
 const src=el?.currentSrc||el?.src||'';if(!src.startsWith('blob:'))return;
 media=el;currentURL=src;currentCueKey=/^[0-9a-f]{64}$/.test(identity?.key||'')?identity.key:null;frames=null;timeline=null;const token=++generation;
 let promise=cache.get(src);if(!promise){promise=readEnvelope(src,identity).catch(()=>({frames:[],timeline:null}));cache.set(src,promise);if(cache.size>12)cache.delete(cache.keys().next().value);}
 promise.then(v=>{if(token===generation&&currentURL===src&&media===el){frames=v.frames;Promise.resolve(v.timeline).then(t=>{if(token===generation&&currentURL===src&&media===el)timeline=t;});}});
}
export function visualFrame(){
 const same=media&&(media.currentSrc||media.src)===currentURL;
 if(!same||media.paused||media.ended||media.seeking||media.muted||media.volume===0||!Number.isFinite(media.currentTime)||document.hidden||document.body.dataset.motion==='paused')return {open:0,round:0,accent:false,available:false,playing:false};
 if(!frames?.length)return {open:0,round:0,accent:false,available:false,playing:true,cueKey:currentCueKey,currentTime:media.currentTime};
 const f=frames[Math.max(0,Math.min(frames.length-1,Math.floor(media.currentTime*FPS)))];return {...f,available:true,playing:true,cueKey:currentCueKey,currentTime:media.currentTime,viseme:shapeAt(timeline,media.currentTime,media.duration)};
}
document.addEventListener('mad-tv-verified-audio',e=>{const d=e.detail;registerVerifiedMedia(d?.media||d,d?.media?d:null);},{passive:true});
