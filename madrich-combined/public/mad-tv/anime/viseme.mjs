// Visual-only exact-byte Rhubarb timeline selection. Original audio player is untouched.
const SHAPES=new Set('ABCDEFGHX'),MAX_CUES=1000,MAX_CLIPS=128;
export const MOUTH_SHAPES=Object.freeze({
 A:{jaw:'M590 500Q650 482 714 500Q650 498 590 500Z',teeth:'',tongue:''},
 B:{jaw:'M578 500Q650 464 728 500Q650 527 578 500Z',teeth:'M588 499Q650 474 718 499Q650 510 588 499Z',tongue:''},
 C:{jaw:'M586 500Q650 470 720 500Q650 550 586 500Z',teeth:'M598 498Q650 476 708 498Q650 510 598 498Z',tongue:'M620 527Q650 514 680 527Q650 535 620 527Z'},
 D:{jaw:'M578 498Q650 459 728 498Q719 549 655 563Q597 550 578 498Z',teeth:'M591 495Q650 468 715 495L707 509Q650 511 598 509Z',tongue:'M617 541Q654 524 689 541Q654 555 617 541Z'},
 E:{jaw:'M608 499Q650 466 697 499Q681 544 652 548Q625 543 608 499Z',teeth:'M617 498Q651 475 687 498Q653 507 617 498Z',tongue:'M634 532Q651 523 671 532Q652 539 634 532Z'},
 F:{jaw:'M626 499Q651 477 679 499Q674 537 652 539Q633 534 626 499Z',teeth:'',tongue:''},
 G:{jaw:'M590 498Q650 466 713 498Q650 530 590 498Z',teeth:'M600 495Q651 477 703 495L693 512Q650 523 610 512Z',tongue:''},
 H:{jaw:'M589 500Q650 466 716 500Q650 549 589 500Z',teeth:'M599 498Q650 475 707 498Q650 511 599 498Z',tongue:'M625 532Q637 503 655 510Q670 514 680 533Q650 541 625 532Z'},
 X:{jaw:'',teeth:'',tongue:''}
});
export function normalizeTimeline(raw){
 const duration=raw?.durationMs/1000, cues=raw?.mouthCues;
 if(!Number.isInteger(raw?.durationMs))return null;
 if(!Number.isFinite(duration)||duration<=0||duration>31||!Array.isArray(cues)||cues.length<1||cues.length>MAX_CUES)return null;
 let end=0;const clean=[];
 for(const c of cues){
  if(!Number.isInteger(c?.startMs)||!Number.isInteger(c?.endMs))return null;
  const a=c.startMs/1000,b=c.endMs/1000;
  if(a<0||b<=a||Math.abs(a-end)>.021||b>duration+.03||!SHAPES.has(c.value))return null;
  clean.push(Object.freeze({start:a,end:b,value:c.value}));end=b;
 }
 if(Math.abs(end-duration)>.06)return null;
 return Object.freeze({duration,mouthCues:Object.freeze(clean)});
}
export function normalizeManifest(raw){
 const expected={provider:'local-neural',voice:'neutts-2e-steven',revision:'sha256:57695eed82bd5ab81f54d52ef6935063420de27d85c41a7bf1b6876580d075cd:steven-v2',format:'audio-24khz-48kbitrate-mono-mp3'};
 if(raw?.version!=='mad-lipsync-v1'||!Object.keys(expected).every(k=>raw?.voiceProfile?.[k]===expected[k])||!raw?.assets||typeof raw.assets!=='object'||Array.isArray(raw.assets))return null;
 const entries=Object.entries(raw.assets);if(entries.length>MAX_CLIPS)return null;
 const results=new Map();for(const [sha,clip] of entries){
  if(!/^[0-9a-f]{64}$/.test(sha)||! /^[0-9a-f]{64}$/.test(clip?.audioSha256||''))continue;
  const validated=normalizeTimeline(clip);if(validated)results.set(sha,Object.freeze({...validated,audioSha256:clip.audioSha256}));
 }return results;
}
export function shapeAt(timeline,time,duration){
 if(!timeline||!Number.isFinite(time)||time<0||!Number.isFinite(duration)||Math.abs(duration-timeline.duration)>.14||time>duration+.03)return null;
 const cues=timeline.mouthCues;
 let lo=0,hi=cues.length-1;
 while(lo<=hi){const mid=(lo+hi)>>1,c=cues[mid];if(time<c.start)hi=mid-1;else if(time>=c.end)lo=mid+1;else return c.value;}
 return 'X';
}
const RAW_SIDECAR='https://raw.githubusercontent.com/devmadcoin/mad-coin/mad-public-voice-steven-feed/mad-tv-mouth-cues.json';
const STATIC_SIDECAR='/mad-tv/anime/mouth-cues.json',MAX_JSON=350000;
const sidecars=new Map();
async function boundedJSON(r){
 const len=r.headers?.get('content-length');if(len&&(!/^\d+$/.test(len)||Number(len)>MAX_JSON))return null;
 if(!r.body?.getReader){const txt=await r.text();return txt.length<=MAX_JSON?JSON.parse(txt):null;}
 const reader=r.body.getReader(),decoder=new TextDecoder();let total=0,txt='';
 try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_JSON){await reader.cancel();return null;}txt+=decoder.decode(value,{stream:true});}txt+=decoder.decode();return JSON.parse(txt);}
 finally{reader.releaseLock?.();}
}
async function manifest(url){
 const prev=sidecars.get(url);if(prev&&Date.now()<prev.nextFetch)return prev.promise;
 const promise=(async()=>{try{
  const remote=url===RAW_SIDECAR,r=await fetch(url,{cache:'no-cache',credentials:remote?'omit':'same-origin',redirect:'error',signal:AbortSignal.timeout(3500)});
  if(!r.ok||r.redirected||(remote&&r.url&&r.url!==url))return null;
  return normalizeManifest(await boundedJSON(r));
 }catch{return null;}})();
 sidecars.set(url,{nextFetch:Date.now()+60000,promise});return promise;
}
// Warm both read-only sources before playback. The live data-only branch wins when
// exact; a static bundled snapshot can cover missing or lagged remote entries.
if(typeof document!=='undefined'){void manifest(RAW_SIDECAR);void manifest(STATIC_SIDECAR);}
export async function matchingTimeline(blobBytes,identity){
 if(!/^[0-9a-f]{64}$/.test(identity?.key||'')||! /^[0-9a-f]{64}$/.test(identity?.sha256||''))return null;
 if(!globalThis.crypto?.subtle||!(blobBytes instanceof ArrayBuffer)||blobBytes.byteLength>128*1024)return null;
 try{
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',blobBytes)),x=>x.toString(16).padStart(2,'0')).join('');
  if(hash!==identity.sha256)return null;const primary=manifest(RAW_SIDECAR),backup=manifest(STATIC_SIDECAR);const a=(await primary)?.get(identity.key);if(a?.audioSha256===hash)return a;const b=(await backup)?.get(identity.key);return b?.audioSha256===hash?b:null;
 }catch{return null;}
}
