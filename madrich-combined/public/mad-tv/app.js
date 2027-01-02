(()=>{'use strict';
const $=id=>document.getElementById(id),q=(s)=>document.querySelector(s);
const PUBLIC_FEED='https://raw.githubusercontent.com/devmadcoin/mad-coin/mad-public-tv-feed/mad-tv-edition.json',FALLBACK='/mad-tv/edition.json',UPDATE_MS=300000,STALE_MS=900000,CONTRACT='Fa7ZE9nCEYnrHsnoeHuhEExJpchtrBtKXnWe6CgHpump';
const SOURCES_ALLOWED={ftc:'ftc.gov',fda:'fda.gov',bls:'bls.gov',trends:'google.com',github:'githubstatus.com'};const validDate=d=>typeof d==='string'&&Number.isFinite(Date.parse(d));
const topicsFallback=[{id:'money',label:'Bills & fees',short:'BILLS'},{id:'consumer',label:'Consumer rights',short:'CONSUMER'},{id:'technology',label:'Tech & privacy',short:'TECH'},{id:'economy',label:'Economy & jobs',short:'ECONOMY'},{id:'safety',label:'Food & safety',short:'SAFETY'},{id:'environment',label:'Energy & climate',short:'ENERGY'},{id:'transport',label:'Travel & services',short:'TRAVEL'},{id:'culture',label:'Media & culture',short:'CULTURE'}];
let edition=null,index=0,paused=false,loading=false,remaining=15000,previous=performance.now(),voiceOn=true,needsGesture=false,voiceFault=false,autoRetryUsed=false,speechActive=false,speechTest=false,speechEpoch=0,speechStarted=0,speechHasStarted=false,activeUtterance=null,availableVoices=[],voiceListChecked=false,visible=!document.hidden,lastAttempt=0,activeCamera="wide",captionCue="";
try{voiceOn=window.localStorage?.getItem("mad-tv-sound")==="muted"?false:true}catch{}
const duration=15000,reduce=matchMedia('(prefers-reduced-motion: reduce)');
const canSpeak='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;

function fmt(d){const x=new Date(d);return Number.isFinite(x.getTime())?new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'}).format(x)+' UTC':'Not available'}
function safe(u){try{const x=new URL(u);return x.protocol==='https:'?x.href:null}catch{return null}}
function create(tag,cls,txt){const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x}
function current(){return edition?.stories?.[index]||null}
function topLabel(id){return (edition?.topics||topicsFallback).find(t=>t.id===id)?.label||'News desk'}
function sourceLinkOK(story){try{const u=new URL(story.sourceUrl),d=SOURCES_ALLOWED[story.sourceId];return !!d&&u.protocol==='https:'&&!u.username&&!u.password&&(u.hostname===d||u.hostname.endsWith('.'+d)||(story.sourceId==='github'&&u.hostname==='stspg.io'));}catch{return false}}
function valid(e){return e?.version===1&&validDate(e.capturedAt)&&Date.parse(e.capturedAt)<=Date.now()+300000&&Array.isArray(e.stories)&&Array.isArray(e.topics)&&Array.isArray(e.sources)&&e.sources.length===5&&e.stories.length>0&&e.stories.length<=32&&e.stories.every(x=>x?.id&&typeof x.title==='string'&&x.title.length<=300&&typeof x.fact==='string'&&x.fact.length<1000&&sourceLinkOK(x)&&validDate(x.publishedAt)&&Date.parse(x.publishedAt)<=Date.parse(e.capturedAt)+300000)&&e.sources.every(x=>Object.hasOwn(SOURCES_ALLOWED,x.id)&&typeof x.ok==='boolean'&&Number.isInteger(x.examined)&&x.examined>=0&&x.examined<=40&&Number.isInteger(x.included)&&x.included===e.stories.filter(s=>s.sourceId===x.id).length)&&new Set(e.sources.map(x=>x.id)).size===5&&e.topics.length===8&&e.topics.every(t=>topicsFallback.some(x=>x.id===t.id)&&Number.isSafeInteger(e.counts?.[t.id])&&e.counts[t.id]===e.stories.filter(x=>x.topic===t.id).length)&&new Set(e.topics.map(x=>x.id)).size===8;}
const leadDeny=/\b(?:attack|shooting|bomb|war|weapon|terror|death|died|murder|suicide|kill|killed|sexual|assault|child|children|abuse|doxx|homicide|disaster|fatal|scam|wallet|crypto|bitcoin)\b/i;
const leadAllow=/\b(?:software|computer|chip|security|privacy|browser|linux|ai|artificial intelligence|tech|data|code|coding|programming|python|javascript|web|internet|app|apps|device|robot|robotics|science|research|space|energy|electricity|cloud|hardware|database|open.source|technology)\b/i;
function drawLeads(data){
 const holder=$('leadList');holder.replaceChildren();
 if(!data||!validDate(data.checkedAt)||!Array.isArray(data.items)){ $('leadStatus').textContent='No community-lead sample provided yet. The official news rundown is unaffected.';return; }
 const now=Date.now(),t=Date.parse(data.checkedAt);if(t>now+300000){$('leadStatus').textContent='Community-lead date could not be verified.';return;}
 const items=data.items.slice(0,10).filter(v=>Number.isSafeInteger(v.id)&&v.id>0&&typeof v.title==='string'&&v.title.length<=180&&!/[<>\u0000-\u001f]/.test(v.title)&&!leadDeny.test(v.title)&&leadAllow.test(v.title)&&validDate(v.publishedAt)&&Date.parse(v.publishedAt)<=t&&Date.parse(v.publishedAt)>=t-86400000&&v.discussionUrl==='https://news.ycombinator.com/item?id='+v.id);
 $('leadStatus').textContent=(data.mode==='unavailable'?'Community lead source unavailable. ':now-t>STALE_MS?'Dated lead sample · update overdue. ':'Unverified community lead sample. ')+items.length+' shown; checked '+fmt(data.checkedAt)+'. HN discussion score is not sentiment.';
 items.forEach(v=>{const link=create('a','lead-card');link.href=v.discussionUrl;link.target='_blank';link.rel='noopener noreferrer';link.append(create('small',null,'UNVERIFIED DISCUSSION LEAD'),create('strong',null,v.title),create('span',null,'Submitted '+fmt(v.publishedAt)+(Number.isSafeInteger(v.score)&&v.score>=0?' · '+v.score+' HN points':'')+' · Open discussion ↗'));holder.append(link);});
}
function drawTopics(){
 const ts=edition?.topics||topicsFallback,counts=edition?.counts||{};
 $('screensLeft').replaceChildren();$('screensRight').replaceChildren();$('topicSummary').replaceChildren();
 const max=Math.max(1,...Object.values(counts));const active=current()?.topic;
 ts.forEach((t,i)=>{const n=edition?counts[t.id]??0:null;
  const b=create('button','monitor');b.type='button';b.dataset.topic=t.id;b.dataset.empty=String(n===0);
  b.setAttribute('aria-pressed',String(active===t.id));b.setAttribute('aria-label',t.label+(n===null?', count unavailable':', '+n+' included record'+(n===1?'':'s')));
  b.disabled=n===null||n===0;b.append(create('span','screen-label','DESK '+String(i+1).padStart(2,'0')),create('span','screen-topic',t.label),create('span','screen-count',n===null?'—':String(n)),create('small',null,n===null?'Checking source':n===0?'No included items':'Included source items'));
  b.onclick=()=>{const j=edition?.stories.findIndex(s=>s.topic===t.id);if(j>=0){select(j,true);}};
  $(i<4?'screensLeft':'screensRight').append(b);
  const bar=create('div','topic-bar');const name=create('span','topic-name',t.label),num=create('strong',null,n===null?'—':String(n)),meter=create('div','topic-meter'),fill=create('i');fill.style.width=(n===null?0:n/max*100)+'%';meter.append(fill);bar.append(name,num,meter);$('topicSummary').append(bar);
 });
}
function drawList(){
 $('storyList').replaceChildren();if(!edition)return;
 edition.stories.forEach((s,i)=>{
  const b=create('button','rundown-card');b.type='button';b.setAttribute('aria-pressed',String(i===index));b.dataset.story=String(i);
  b.append(create('small',null,topLabel(s.topic)+' · '+s.source),create('b',null,s.title),create('span',null,fmt(s.publishedAt)));
  b.onclick=()=>{select(i,true);};$('storyList').append(b);
 });
}
function camera(mode,label,caption,tag){
 const changed=activeCamera!==mode||captionCue!==caption;activeCamera=mode;captionCue=caption;if(!changed&&$('captionTag').textContent===tag)return;
 $('broadcast').dataset.camera=mode;$('cameraLabel').textContent=mode==='reaction'?'CAM 03 / CLOSE':mode==='source'?'CAM 02 / SOURCE':'CAM 01 / WIDE';
 $('cameraCue').textContent=label;$('captionTag').textContent=tag;$('captionText').textContent=caption;
}
function silentCue(){
 const s=current();if(!s||speechActive)return;const t=duration-remaining;const lines=anchorScript(s,s.sourceId!=='fda');
 if(t<1900)camera('wide','ESTABLISHING SHOT',s.title,'HEADLINE');
 else if(t<9000||s.sourceId==='fda')camera('source','SOURCE CHECK',lines[0].slice(normalizedLine(s.title).length).trim()||s.title,'SOURCE NOTE');
 else if(t<13700&&lines[1])camera('reaction','MAD EDITORIAL',lines[1],'MAD TAKE');
 else camera('wide','BACK TO DESK',s.title,'HEADLINE');
}
function setEdition(e,keep=true,remote=false){
 const old=current()?.id;if(!valid(e))throw Error('Data format not verified');
 edition=e;const n=keep?e.stories.findIndex(x=>x.id===old):-1;index=n>=0?n:0;if(n<0){stopVoice();remaining=duration;}
 const age=Date.now()-Date.parse(e.capturedAt);const stale=age>STALE_MS||e.mode==='stale';const desc=remote?(stale?'Saved source edition · update overdue':e.mode==='partial'?'Source edition · some sources unavailable':'Public source edition · collected from sources'):'Dated fallback edition · checking public feed';
 $('editionBadge').textContent=remote?(stale?'DATED SOURCE EDITION':'SOURCE EDITION'):'RECORDED FALLBACK';$('sourceStatus').textContent=desc;
 $('editionAt').textContent='Source sample captured '+fmt(e.capturedAt)+(remote?' · public feed read '+fmt(new Date().toISOString()):'');
 drawLeads(remote?e.leads:null);
 const ok=e.sources.filter(x=>x.ok).length,examined=e.sources.reduce((n,x)=>n+(Number.isSafeInteger(x.examined)?x.examined:0),0);
 $('sampleInfo').textContent=e.stories.length+' included records · '+examined+' items examined across '+ok+' source'+(ok===1?'':'s')+'. Counts reflect included items only.';
 const sourceSummary=e.sources.map(s=>s.label+': '+(s.ok?(s.examined+' examined, '+s.included+' included · sampled '+fmt(s.fetchedAt)):'unavailable')).join(' | ');
 $('provenance').textContent=sourceSummary+'. '+(e.failedSources?.length?'Last refresh failures: '+e.failedSources.map(x=>x.label).join(', ')+'. ':'')+'Sources: FTC, FDA, BLS official feeds, Google Trends US query metadata, GitHub public status metadata. No article bodies or publisher images are reproduced.';
 const titles=e.stories.map(s=>s.title+' · '+s.source).join('   ◆   ');
 $('tickerText').textContent=titles+'   ◆   '+titles+'   ◆   ';$('tickerText').classList.add('ticker-ready');
 drawTopics();drawList();renderStory();if(!speechActive)silentCue();syncMotion();if(voiceOn&&!paused&&!speechActive&&!needsGesture&&!voiceFault)speak();
}
function renderStory(){
 const s=current();
 if(!s)return;
 $('storyType').textContent=s.sourceId==='trends'?'SEARCH INTEREST':s.sourceId==='github'?'SERVICE STATUS':'SOURCE NOTICE';
 $('storyCategory').textContent=topLabel(s.topic);$('storyNumber').textContent=String(index+1).padStart(2,'0')+' / '+String(edition.stories.length).padStart(2,'0');
 $('headline').textContent=s.title;$('detailTitle').textContent=s.source+' · '+s.kind;$('published').textContent='Published '+fmt(s.publishedAt);
 $('slateName').textContent=s.source;$('slateDate').textContent=fmt(s.publishedAt);$('facts').textContent=s.fact;$('editorial').textContent=s.editorial||'No editorial commentary attached to this item.';
 const url=safe(s.sourceUrl);$('sourceLink').href=url||'#method';$('sourceLink').textContent=s.sourceId==='trends'?'Open Google Trends source':'Read the original source';
 document.querySelectorAll('.monitor').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.topic===s.topic)));
 document.querySelectorAll('.rundown-card').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.story)===index)));
 $('prev').disabled=edition.stories.length<2;$('next').disabled=edition.stories.length<2;$('replay').disabled=false;
}
function setSpeaking(active,test=false){speechActive=active;speechTest=active&&test;if(!active){document.body.dataset.speaking='false';speechHasStarted=false;activeUtterance=null;}if(active)speechStarted=performance.now();}
function stopVoice(){speechEpoch++;setSpeaking(false);if(canSpeak)try{speechSynthesis.cancel()}catch{}}
function markIdentity(v){
 const name=String(v?.name||'').normalize('NFKC').trim().replace(/\s+/g,' '),uri=String(v?.voiceURI||'').normalize('NFKC').trim();
 const locale=String(v?.lang||'').trim().replaceAll('_','-').toLowerCase();
 if(!/^en-us(?:-x-[a-z0-9-]+)?$/.test(locale))return false;
 const explicit=/^Microsoft\s+Mark(?:$|[\s(\-–:])/i;
 const registry=/(?:^|[\\/:.#])(?:MSTTS_V\d+_enUS_MarkM|TTS_MS_EN-US_MARK_11(?:_0)?)(?:$|[\\/:.#])/i;
 return explicit.test(name)||explicit.test(uri)||registry.test(uri);
}
function selectedVoice(){return availableVoices.find(markIdentity);}
function updateVoiceStatus(){
 const v=canSpeak?selectedVoice():null;
 let state,label,detail;
 if(!canSpeak){state='missing';label='Sound unavailable';detail='This browser does not support speech playback.';}
 else if(!voiceOn){state='muted';label='Sound off · Unmute';detail='Muted by you. Your setting is saved.';}
 else if(!v){state='missing';label=voiceListChecked?'Check Mark voice':'Checking voice…';detail=voiceListChecked?'Microsoft Mark is not available. No substitute voice.':'Checking the device’s Microsoft Mark voice.';}
 else if(needsGesture||voiceFault){state='blocked';label='Tap for sound';detail=needsGesture?'Browser blocked autoplay. Tap to listen.':'Mark could not start. Tap to retry.';}
 else if(speechActive&&!speechHasStarted){state='pending';label='Starting sound · Mute';detail='Waiting for Microsoft Mark to start.';}
 else{state='on';label='Sound on · Mute';detail=paused?'Sound ready · rundown paused.':'Microsoft Mark · full volume.';}
 for(const id of ['read','readSecondary']){const b=$(id);b.disabled=!canSpeak;b.setAttribute('aria-pressed',String(state==='on'||state==='pending'));b.textContent=label;b.setAttribute('aria-label',label);b.dataset.sound=state;}
 $('voiceStatus').textContent=detail;
}
function loadVoices(){
 if(!canSpeak){updateVoiceStatus();return;}
 try{availableVoices=speechSynthesis.getVoices()||[];}catch{availableVoices=[];}
 voiceListChecked=true;updateVoiceStatus();
 if(voiceOn&&!needsGesture&&!voiceFault&&!speechActive&&!paused&&current()&&selectedVoice())speak();
}
function normalizedLine(t){return String(t||'').trim().replace(/[.!?]+$/,'')+'.';}
function anchorScript(s,dramatic){
 const cautious=s.sourceId==='fda';
 const facts=s.sourceId==='trends'?'Google Trends reported this query. Search interest is not anger.':s.sourceId==='ftc'?'That is an FTC notice. Check the source for the legal status.':s.sourceId==='github'?'That is the service status notice. Check its latest update.':s.sourceId==='bls'?'That is the source release. The figures and context are in the original.':'Please check the official safety notice for instructions.';
 const safeNote=normalizedLine(s.title)+' '+facts;
 if(cautious)return[safeNote];
 if(!dramatic)return[safeNote,'Editorial: '+normalizedLine(s.editorial).replace(/^Original commentary:\s*/,'')];
 const reaction={money:'Seriously? The fine print should not be a full-time job!',technology:'Come on. We can do better than guesswork.',consumer:'Okay, enough. Give people a straight answer.',economy:'Hold on. Numbers need context, not drama.',environment:'Let’s slow down and check the facts.',transport:'A straight answer shouldn’t be this hard.',culture:'Well, that certainly got people looking.'}[s.topic]||'Come on. Let’s get the facts straight.';
 return [safeNote,'Now, my take. '+reaction];
}
function playLines(lines,dramatic=false,test=false){
 if(!canSpeak||!visible||needsGesture||voiceFault)return;const v=selectedVoice();if(!v){updateVoiceStatus();return;}
 stopVoice();const stamp=speechEpoch,s=current();setSpeaking(true,test);updateVoiceStatus();if(speechSynthesis.paused)try{speechSynthesis.resume()}catch{}
 const finish=()=>{if(stamp!==speechEpoch)return;setSpeaking(false);updateVoiceStatus();remaining=1000;camera('wide','BACK TO DESK',s?.title||'News desk','HEADLINE');};
 const fail=ev=>{if(stamp!==speechEpoch)return;stopVoice();needsGesture=ev?.error==='not-allowed'||ev?.error==='not_allowed';voiceFault=!needsGesture;updateVoiceStatus();silentCue();};
 function play(i){
  if(stamp!==speechEpoch)return;if(i===lines.length){finish();return;}
  try{const line=lines[i],u=new SpeechSynthesisUtterance(line);u.lang=v.lang;u.voice=v;u.pitch=dramatic?(i===0?.98:.94):1;u.rate=dramatic?(i===0?1.01:1.045):.99;u.volume=1;activeUtterance=u;speechHasStarted=false;speechStarted=performance.now();
  u.onstart=()=>{if(stamp!==speechEpoch)return;speechStarted=performance.now();speechHasStarted=true;updateVoiceStatus();document.body.dataset.speaking='true';if(i===0)camera('source','SOURCE CHECK',s?.title||line,'HEADLINE');else camera('reaction','MAD EDITORIAL',line,'MAD TAKE');};
  u.onboundary=ev=>{if(stamp!==speechEpoch||i!==0||!s)return;const headline=normalizedLine(s.title);if(ev.charIndex>=headline.length)camera('source','SOURCE CHECK',line.slice(headline.length).trim()||s.title,'SOURCE NOTE');};
  u.onend=()=>{if(stamp!==speechEpoch)return;document.body.dataset.speaking='false';activeUtterance=null;play(i+1);};
  u.onerror=fail;speechSynthesis.speak(u);
  }catch{fail();}
 }play(0);
}
function speak(){const s=current();if(!canSpeak||!voiceOn||!s||needsGesture||voiceFault||paused)return;const dramatic=s.sourceId!=='fda';playLines(anchorScript(s,dramatic),dramatic,false);}
function select(n,manual=false){
 if(!edition?.stories?.length)return;
 stopVoice();index=(n+edition.stories.length)%edition.stories.length;remaining=duration;previous=performance.now();renderStory();silentCue();if(voiceOn&&!paused)speak();
}
function syncMotion(){
 const stop=paused||!visible;document.body.dataset.motion=stop?'paused':'running';
 $('pause').textContent=paused?'▶ Play':'Ⅱ Pause';$('pause').setAttribute('aria-pressed',String(paused));
 $('playerStatus').textContent=paused?'Rundown paused':!visible?'Tab inactive':voiceOn&&selectedVoice()&&!needsGesture&&!voiceFault?'Auto rundown · MAD voice':'Auto rundown · 15s per story';
 if(!visible){stopVoice();}updateVoiceStatus();previous=performance.now();
}
function tick(){const now=performance.now(),dt=Math.min(250,Math.max(0,now-previous));previous=now;
 if(speechActive&&!paused&&!speechHasStarted&&now-speechStarted>7000){stopVoice();needsGesture=true;voiceFault=false;updateVoiceStatus();}
 if(speechActive&&!paused&&speechHasStarted&&now-speechStarted>50000){stopVoice();voiceFault=true;updateVoiceStatus();}
 if(!paused&&visible&&edition&&!speechActive){remaining-=dt;if(remaining<=0){select(index+1)}else silentCue();}
 $('progress').style.width=(edition?Math.max(0,Math.min(100,(duration-remaining)/duration*100)):0)+'%';
}
async function request(path){const r=await fetch(path,{cache:'default',credentials:'omit',redirect:'error',headers:{Accept:'application/json'},signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('HTTP '+r.status);const e=await r.json();if(!valid(e))throw Error('Invalid source data');return e}
async function refresh(manual=false){
 if(loading)return;if(manual&&Date.now()-lastAttempt<60000){$('refresh').title='Checked within the last minute. Public feed polls about every five minutes.';return;}loading=true;$('refresh').disabled=true;$('refresh').textContent='Checking public feed…';lastAttempt=Date.now();
 try{const next=await request(PUBLIC_FEED);if(edition&&Date.parse(next.capturedAt)<Date.parse(edition.capturedAt))throw Error('Older public edition');setEdition(next,true,true)}
 catch{if(edition){$('sourceStatus').textContent='Public feed unavailable · retaining last dated edition';$('editionAt').textContent='Sample captured '+fmt(edition.capturedAt)+' · attempt '+fmt(new Date(lastAttempt).toISOString());}
 else{$('sourceStatus').textContent='Sources unavailable · no story displayed';$('headline').textContent='No verified source edition is available.';$('facts').textContent='Refresh later to retry. We will not invent a headline.';}}
 finally{loading=false;$('refresh').disabled=false;$('refresh').textContent='Check news';}
}

$('copyContract').onclick=async()=>{
 const status=$('copyStatus');
 try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(CONTRACT);status.textContent='MAD contract copied.';}
 catch{try{const range=document.createRange();range.selectNodeContents($('madContract'));const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);status.textContent='Clipboard not available. Address selected; use Copy.';}catch{status.textContent='Clipboard not available. Select and copy the MAD address above.';}}
};
$('prev').onclick=()=>select(index-1,true);$('next').onclick=()=>select(index+1,true);$('replay').onclick=()=>select(index,true);
$('pause').onclick=()=>{paused=!paused;syncMotion();if(paused){if(speechActive)try{speechSynthesis.pause();document.body.dataset.speaking='false'}catch{stopVoice();}}else if(speechActive){try{speechSynthesis.resume();speechStarted=performance.now();document.body.dataset.speaking='true';}catch{stopVoice();}}else if(voiceOn)speak();};
const handleSoundClick=()=>{
 if(!canSpeak)return;
 if(!voiceOn||needsGesture||voiceFault||!selectedVoice()){voiceOn=true;needsGesture=false;voiceFault=false;try{window.localStorage?.setItem('mad-tv-sound','on')}catch{}loadVoices();if(!speechActive&&selectedVoice()&&!paused)speak();}
 else{voiceOn=false;try{window.localStorage?.setItem('mad-tv-sound','muted')}catch{}stopVoice();silentCue();}
 updateVoiceStatus();syncMotion();
};
$('read').onclick=handleSoundClick;$('readSecondary').onclick=handleSoundClick;
if(canSpeak){
 loadVoices();speechSynthesis.addEventListener?.('voiceschanged',loadVoices);
 // Some browsers populate the voice list asynchronously without a timely voiceschanged event.
 for(const ms of [350,1200,3000,6000])window.setTimeout?.(()=>{if(!selectedVoice())loadVoices();},ms);
 // One genuine non-audio interaction may unlock autoplay, never override a mute/pause or fake a gesture.
 const unlock=ev=>{if(!ev.isTrusted||autoRetryUsed||!voiceOn||!needsGesture||paused||!visible||voiceFault||!selectedVoice()||ev.target?.closest?.('#read,#readSecondary,#pause'))return;autoRetryUsed=true;needsGesture=false;updateVoiceStatus();if(!speechActive)speak();};
 document.addEventListener('click',unlock);document.addEventListener('keydown',unlock);
}else updateVoiceStatus();
$('refresh').onclick=()=>refresh(true);reduce.addEventListener?.('change',()=>{syncMotion()});
document.addEventListener('visibilitychange',()=>{visible=!document.hidden;syncMotion();if(visible&&Date.now()-lastAttempt>UPDATE_MS)refresh();else if(visible&&voiceOn&&!paused&&!speechActive&&!needsGesture&&!voiceFault)speak();});
window.addEventListener('pagehide',stopVoice);setInterval(tick,100);setInterval(()=>{if(visible&&Date.now()-lastAttempt>=UPDATE_MS)refresh()},60000);
$('prev').disabled=true;$('next').disabled=true;$('replay').disabled=true;drawTopics();syncMotion();
// The included, dated source snapshot makes the first screen usable before an attempted refresh.
(async()=>{try{setEdition(await request(FALLBACK),false,false)}catch{$('sourceStatus').textContent='Initial sample unavailable. Loading dated sample…';}await refresh();})();
})();

import('/mad-tv/director3d.js').catch(()=>{document.body.dataset.studio3d='unavailable';});
