// Original source-linked cached narration protocol. No credentials, no network synthesis.
export const VOICE='en-US-GuyNeural', FORMAT='audio-24khz-48kbitrate-mono-mp3', VERSION='mad-neural-v1';
export const AZURE_PROFILE=Object.freeze({provider:'azure-f0',voice:VOICE,revision:'guy-neural-ssml-v1',format:FORMAT});
export function localProfile({voice,revision}){const pattern=/^[A-Za-z0-9][A-Za-z0-9_.:+-]{0,100}$/;if(!pattern.test(voice||'')||!pattern.test(revision||''))throw Error('Invalid local voice or pinned model revision');return Object.freeze({provider:'local-neural',voice,revision,format:FORMAT});}
function checkedProfile(profile){if(profile?.provider==='azure-f0'&&Object.keys(AZURE_PROFILE).every(k=>profile[k]===AZURE_PROFILE[k]))return AZURE_PROFILE;if(profile?.provider==='local-neural'&&profile.format===FORMAT)return localProfile(profile);throw Error('Unapproved narration profile');}
export const MAX_CLIP_BYTES=128*1024, MAX_STORY_BYTES=1024*1024, MAX_MANIFEST_BYTES=96*1024, MAX_CUES=40;
export const MONTHLY_RESERVATION=400000;
const hex=/^[a-f0-9]{64}$/;
const encoder=new TextEncoder();
export const sha256=async data=>{const b=typeof data==='string'?encoder.encode(data):data;return [...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');};
function xml(s){return s.replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));}
const safeTag=new Set(['HEADLINE','SOURCE FACT','MAD TAKE']);
const safety=/\b(?:shooting|attack|kill|killed|terror|war|weapon|death|died|suicide|injur(?:y|ies|ed)|assault|abuse|fatal|victim|disaster|tragedy|child|children|harm)\b/i;
// Only explicitly benign categories can get restrained angry satire; factual cues are newscast.
export function cueStyle(story,cue){if(cue.tag==='MAD TAKE'&&['money','consumer','technology','prices','utilities','transport','subscriptions','daily'].includes(story.topic)&&!safety.test([story.title,story.fact,story.editorial].join(' ')))return {style:'angry',degree:'0.55'};
return {style:'newscast',degree:'0.80'};}
export function ssml(story,cue){
 if(!safeTag.has(cue.tag)||typeof cue.text!=='string'||!cue.text.trim()||cue.text.length>320||/[\u0000-\u001f\u007f]/.test(cue.text))throw Error('Invalid cue');
 const {style,degree}=cueStyle(story,cue);
 return '<speak version="1.0" xml:lang="en-US" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts"><voice name="'+VOICE+'"><mstts:express-as style="'+style+'" styledegree="'+degree+'"><prosody rate="-3%" volume="medium">'+xml(cue.text)+'</prosody></mstts:express-as></voice></speak>';
}
export async function planFor(story,cues,profile=AZURE_PROFILE){
 profile=checkedProfile(profile);
 if(!story||!Array.isArray(cues)||!cues.length||cues.length>MAX_CUES)throw Error('Invalid story/cues');
 if(!['ongoing','monitoring','resolved','notice'].includes(story.frustration?.status))throw Error('Invalid status');
 const fields=['id','sourceId','sourceUrl','topic','title','fact','editorial'];
 if(fields.some(k=>typeof story[k]!=='string'||!story[k]||story[k].length>2000))throw Error('Invalid source story');
 const entries=await Promise.all(cues.map(async(c,i)=>{const body=ssml(story,c),style=cueStyle(story,c);const input=profile.provider==='azure-f0'?body:profile.voice==='neutts-2e-steven' ? JSON.stringify({text:c.text,speaker:'steven',emotion:style.style==='angry'?'angry':'neutral',temperature:1,topK:50,styleRevision:'steven-v1'}) : JSON.stringify({text:c.text,delivery:style.style==='angry'?'restrained-editorial':'straight-news',styleRevision:profile.revision.endsWith(':piper-1.9.3-rant-v2')?'rant-v2':'v1'});return {id:i,tag:c.tag,key:await sha256(JSON.stringify([VERSION,profile.provider,profile.voice,profile.revision,profile.format,input])),text:c.text,input,ssml:profile.provider==='azure-f0'?body:null,reserve:encoder.encode(input).length};}));
 // Exclude mere fetch time, so an identical source narrative can reuse identical audio. Actual source date remains visible.
 const storyKey=await sha256(JSON.stringify([VERSION,profile.provider,profile.voice,profile.revision,profile.format,...fields.map(k=>story[k]),story.frustration.status,...entries.map(c=>[c.id,c.tag,c.key])]));
 return {storyKey,profile,cues:entries};
}
export function manifestStory(manifest,plan){
 if(manifest?.version!==VERSION||manifest.provider!==plan.profile.provider||manifest.voice!==plan.profile.voice||manifest.revision!==plan.profile.revision||manifest.format!==plan.profile.format||manifest.kind!=='verified-rendered'||!Array.isArray(manifest.stories)||manifest.stories.length>8)return null;
 const matches=manifest.stories.filter(s=>s.storyKey===plan.storyKey);if(matches.length!==1)return null;
 const entry=matches[0],clips=entry.clips;
 if(!Array.isArray(clips)||clips.length!==plan.cues.length||clips.length>MAX_CUES)return null;
 let total=0;for(let i=0;i<clips.length;i++){const c=clips[i],p=plan.cues[i];if(c.id!==i||c.key!==p.key||!hex.test(c.sha256)||!Number.isInteger(c.bytes)||c.bytes<128||c.bytes>MAX_CLIP_BYTES||!Number.isFinite(c.durationMs)||c.durationMs<100||c.durationMs>30000)return null;total+=c.bytes;}
 if(total>MAX_STORY_BYTES)return null;return clips;
}
export function clipPath(key){if(!hex.test(key))throw Error('Invalid cue key');return '/mad-tv/neural/clips/'+key+'.mp3';}
export function mp3Magic(bytes){return bytes.length>=128&&((bytes[0]===73&&bytes[1]===68&&bytes[2]===51)||(bytes[0]===255&&(bytes[1]&224)===224));}
export function canReserve(ledger,plan,month){
 if(!ledger||ledger.month!==month||!Number.isSafeInteger(ledger.reserved)||ledger.reserved<0||ledger.reserved>MONTHLY_RESERVATION||!Array.isArray(ledger.keys)||new Set(ledger.keys).size!==ledger.keys.length||ledger.keys.some(k=>!hex.test(k)))return null;
 const pending=[...new Map(plan.cues.map(c=>[c.key,c])).values()].filter(c=>!ledger.keys.includes(c.key));
 const amount=pending.reduce((n,c)=>n+c.reserve,0);if(!Number.isSafeInteger(amount)||ledger.reserved+amount>MONTHLY_RESERVATION)return null;
 // Reserve atomically BEFORE any request; intentionally never refund failures, to stay under cap. Cache keys are added only when audio is validated.
 return {amount,pending,reserved:ledger.reserved+amount};
}
