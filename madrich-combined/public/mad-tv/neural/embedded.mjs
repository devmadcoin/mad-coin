import {VERSION,FORMAT,localProfile,sha256,manifestStory,mp3Magic,MAX_CLIP_BYTES} from './contracts.mjs';
export const VOICE_URL='https://raw.githubusercontent.com/devmadcoin/mad-coin/mad-public-voice-steven-feed/mad-tv-voice.json';
export const STEVEN_PROFILE=localProfile({voice:'neutts-2e-steven',revision:'sha256:57695eed82bd5ab81f54d52ef6935063420de27d85c41a7bf1b6876580d075cd:steven-v2'});
export const MAX_JSON=972800,MAX_DECODED=1048576,MAX_ASSETS=64;
const hex=/^[a-f0-9]{64}$/;
export async function readVoiceManifest(fetcher=(...args)=>fetch(...args)){
 const r=await fetcher(VOICE_URL,{credentials:'omit',redirect:'error',cache:'no-cache',signal:AbortSignal.timeout(12000),headers:{Accept:'application/json'}});
 if(!r.ok||r.redirected||r.url&&r.url!==VOICE_URL||!/^application\/json(?:;|$)|^text\/plain(?:;|$)|^application\/octet-stream(?:;|$)/i.test(r.headers.get('content-type')||''))throw Error('Voice manifest unavailable');
 const len=r.headers.get('content-length');if(len&&(!/^\d+$/.test(len)||Number(len)>MAX_JSON))throw Error('Voice manifest exceeds limit');
 if(!r.body?.getReader)throw Error('Bounded voice response unavailable');
 const reader=r.body.getReader();let total=0;const chunks=[];try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>MAX_JSON){await reader.cancel();throw Error('Voice manifest too large');}chunks.push(value);}}finally{reader.releaseLock();}
 const bytes=new Uint8Array(total);let pos=0;for(const c of chunks){bytes.set(c,pos);pos+=c.length;}return validatePackage(JSON.parse(new TextDecoder().decode(bytes)));
}
export async function validatePackage(m){
 if(!m||m.version!==VERSION||m.provider!==STEVEN_PROFILE.provider||m.voice!==STEVEN_PROFILE.voice||m.revision!==STEVEN_PROFILE.revision||m.format!==FORMAT||m.kind!=='verified-rendered'||m.watermark!=='perth-native-and-decoded-verified-v1'||m.storage!=='embedded-base64-v1'||typeof m.sourceCapturedAt!=='string'||!Number.isFinite(Date.parse(m.sourceCapturedAt))||Date.parse(m.sourceCapturedAt)>Date.now()+60000||!m.assets||Array.isArray(m.assets)||typeof m.assets!=='object'||!Array.isArray(m.stories)||m.stories.length>8)throw Error('Voice package profile invalid');
 const keys=Object.keys(m.assets);if(keys.length>MAX_ASSETS)throw Error('Voice asset count exceeded');
 const decoded=new Map();let total=0;
 for(const key of keys){const a=m.assets[key];if(!hex.test(key)||!a||typeof a.data!=='string'||!Number.isInteger(a.bytes)||a.bytes<128||a.bytes>MAX_CLIP_BYTES||!hex.test(a.sha256)||a.data.length!==4*Math.ceil(a.bytes/3)||!(/^[A-Za-z0-9+/]+={0,2}$/.test(a.data)))throw Error('Voice asset invalid');
 const str=atob(a.data);if(str.length!==a.bytes||btoa(str)!==a.data)throw Error('Invalid Base64 audio');
 total+=str.length;if(total>MAX_DECODED)throw Error('Voice decoded quota exceeded');const b=Uint8Array.from(str,c=>c.charCodeAt(0));if(!mp3Magic(b)||await sha256(b)!==a.sha256)throw Error('Voice asset integrity failed');decoded.set(key,b);}
 const storyKeys=new Set();for(const story of m.stories){if(!hex.test(story?.storyKey)||storyKeys.has(story.storyKey)||!Array.isArray(story.clips)||story.clips.length>40)throw Error('Voice story invalid');storyKeys.add(story.storyKey);for(let i=0;i<story.clips.length;i++){const c=story.clips[i],a=m.assets[c?.key];if(!c||!a||c.id!==i||c.bytes!==a.bytes||c.sha256!==a.sha256||!Number.isFinite(c.durationMs)||c.durationMs<100||c.durationMs>30000)throw Error('Voice cue reference invalid');}}
 return {manifest:m,decoded};
}
export function clipsFor(pkg,plan){const clips=manifestStory(pkg?.manifest,plan);if(!clips)return null;return clips.map(c=>({clip:c,bytes:pkg.decoded.get(c.key)})).every(x=>x.bytes)?clips.map(c=>({clip:c,bytes:pkg.decoded.get(c.key)})):null;}
