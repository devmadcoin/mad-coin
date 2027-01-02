import {NarrationBridge} from '/mad-tv/neural/bridge.mjs';
import {STEVEN_PROFILE} from '/mad-tv/neural/embedded.mjs';
(()=>{'use strict';
const $=id=>document.getElementById(id),q=(s)=>document.querySelector(s);
const PUBLIC_FEED='https://raw.githubusercontent.com/devmadcoin/mad-coin/mad-public-tv-feed/mad-tv-frustrations.json',PUBLIC_FEED_CANONICAL='https://raw.githubusercontent.com/devmadcoin/mad-coin/refs/heads/mad-public-tv-feed/mad-tv-frustrations.json',UPDATE_MS=300000,STALE_MS=900000,CONTRACT='Fa7ZE9nCEYnrHsnoeHuhEExJpchtrBtKXnWe6CgHpump';
const SOURCES_ALLOWED={faa:{host:'nasstatus.faa.gov',url:'https://nasstatus.faa.gov/api/airport-status-information'},claude:{host:'status.claude.com',url:'https://status.claude.com/api/v2/incidents.json',short:true},cloudflare:{host:'www.cloudflarestatus.com',url:'https://www.cloudflarestatus.com/api/v2/incidents.json',short:true},discord:{host:'discordstatus.com',url:'https://discordstatus.com/api/v2/incidents.json',short:true},reddit:{host:'www.redditstatus.com',url:'https://www.redditstatus.com/api/v2/incidents.json',short:true},github:{host:'www.githubstatus.com',url:'https://www.githubstatus.com/api/v2/incidents.json',short:true},openai:{host:'status.openai.com',url:'https://status.openai.com/history.rss'},ftc:{host:'www.ftc.gov',url:'https://www.ftc.gov/feeds/press-release.xml'},cfpb:{host:'www.consumerfinance.gov',url:'https://www.consumerfinance.gov/about-us/newsroom/feed/'}};
const validDate=d=>typeof d==='string'&&Number.isFinite(Date.parse(d));
const topicsFallback=[{id:'money',label:'Fees & bills',short:'FEES'},{id:'consumer',label:'Refunds & service',short:'SERVICE'},{id:'technology',label:'Broken apps',short:'APPS'},{id:'prices',label:'Price hikes',short:'PRICES'},{id:'utilities',label:'Outages',short:'OUTAGES'},{id:'transport',label:'Travel delays',short:'TRANSIT'},{id:'subscriptions',label:'Cancel button',short:'CANCEL'},{id:'daily',label:'Daily headaches',short:'DAILY'}];
const SOURCE_STALE_FOR_ONAIR=STALE_MS;
const storyStatus={ongoing:'ONGOING REPORT',monitoring:'MONITORING',resolved:'RESOLVED REPORT',notice:'OFFICIAL NOTICE'};
let edition=null,index=-1,airing=null,feedState="checking",lastAiredKey=null,paused=false,loading=false,remaining=15000,previous=performance.now(),voiceOn=true,needsGesture=false,voiceFault=false,autoRetryUsed=false,speechActive=false,speechTest=false,speechEpoch=0,speechStarted=0,speechHasStarted=false,activeUtterance=null,availableVoices=[],voiceListChecked=false,visible=!document.hidden,lastAttempt=0,activeCamera="wide",captionCue="";
try{voiceOn=window.localStorage?.getItem("mad-tv-sound")==="muted"?false:true}catch{}
let duration=15000,narrationFinished=false,useSystemDefault=false,spokenVoiceName=null;const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const canSpeak=typeof Audio==='function';let neuralBridge=null,neuralStatus='preparing',neuralPreparing=false,prepareToken=0;

function fmt(d){const x=new Date(d);return Number.isFinite(x.getTime())?new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'}).format(x)+' UTC':'Not available'}
function safe(u){try{const x=new URL(u);return x.protocol==='https:'?x.href:null}catch{return null}}
function create(tag,cls,txt){const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x}
function current(){return airing}
const SESSION_KEY='mad-tv-editorial-revisions-v1',MAX_SEEN=2048;
const seen=new Set();
try{const stored=JSON.parse(sessionStorage.getItem(SESSION_KEY)||'null');if(Array.isArray(stored?.keys)){for(const key of stored.keys.slice(-MAX_SEEN)){if(typeof key==='string'&&/^[a-z0-9_-]{1,100}:[0-9a-f]{16}$/.test(key))seen.add(key);}if(typeof stored.last==='string'&&seen.has(stored.last))lastAiredKey=stored.last;}}catch{}
function normalizeRevision(value){return String(value||'').normalize('NFC').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/\s+/g,' ').trim().toLowerCase();}
function revisionKey(s){
 // Do not treat capture/publication timestamps, source snapshot pulses, ranking, array order or link presentation as an editorial change.
 const payload=JSON.stringify([s.sourceId,s.id,normalizeRevision(s.topic),normalizeRevision(s.title),normalizeRevision(s.fact),normalizeRevision(s.editorial),s.frustration?.status,s.frustration?.impact,normalizeRevision(s.kind)]);
 let hash=0xcbf29ce484222325n;for(const char of payload){hash^=BigInt(char.codePointAt(0));hash=BigInt.asUintN(64,hash*0x100000001b3n);}
 const source=String(s.sourceId).replace(/[^a-z0-9_-]/gi,'_').toLowerCase();return source+':'+hash.toString(16).padStart(16,'0');
}
function remember(s){if(!s||paused||!visible)return;const key=revisionKey(s);if(seen.has(key)&&lastAiredKey===key)return;seen.add(key);lastAiredKey=key;if(seen.size>MAX_SEEN){const first=seen.values().next().value;seen.delete(first);}try{sessionStorage.setItem(SESSION_KEY,JSON.stringify({keys:[...seen],last:lastAiredKey}));}catch{}}
function state(value){$('broadcast').dataset.editorialState=value;}
function availableForAir(){return feedState==='ready'&&edition&&Date.now()-Date.parse(edition.capturedAt)<=SOURCE_STALE_FOR_ONAIR;}
function airableStories(){return availableForAir()?edition.stories.filter(s=>freshStory(s,Math.max(Date.now(),Date.parse(edition.capturedAt)))):[];}
function locate(s){return s&&edition?edition.stories.findIndex(t=>revisionKey(t)===revisionKey(s)):-1;}
function lastPosition(){return edition?.stories.findIndex(s=>revisionKey(s)===lastAiredKey)??-1;}
function displayTitle(s){return s?.sourceId==='cloudflare'&&s.source==='Cloudflare Status'&&s.title==='Elevated R2 Latency'?'Cloudflare reports slow R2 cloud storage':s?.title||'News desk';}
function topLabel(id){return (edition?.topics||topicsFallback).find(t=>t.id===id)?.label||'News desk'}
function sourceLinkOK(story){try{const u=new URL(story.sourceUrl),d=SOURCES_ALLOWED[story.sourceId];if(!d||u.protocol!=='https:'||u.username||u.password)return false;if(story.sourceId==='faa')return u.href==='https://nasstatus.faa.gov/';return u.hostname===d.host||(d.short&&u.hostname==='stspg.io'&&/^\/[A-Za-z0-9_-]{5,60}$/.test(u.pathname));}catch{return false}}
function freshStory(x,capture){
 const f=x?.frustration;return !!f&&Object.hasOwn(storyStatus,f.status)&&['minor','major','critical','official-notice'].includes(f.impact)&&['reported-update','publication','source-snapshot'].includes(f.dateBasis)&&validDate(x.publishedAt)&&validDate(f.updatedAt)&&Date.parse(x.publishedAt)<=Date.parse(f.updatedAt)&&Date.parse(f.updatedAt)<=capture&&Number.isSafeInteger(f.rank)&&f.rank>=0&&f.rank<=100&&capture-Date.parse(f.updatedAt)<=(f.status==='notice'?72:f.status==='resolved'?36:f.dateBasis==='source-snapshot'?.5:48)*3600000;
}
function valid(e){if(e?.version!==1||e.format!=='mad-frustration-v1'||!['refreshed','partial','standby'].includes(e.mode)||!validDate(e.capturedAt))return false;const capture=Date.parse(e.capturedAt);
 if(capture>Date.now()+60000||!Array.isArray(e.stories)||e.stories.length>8||(e.mode==='standby')!==(e.stories.length===0)||!Array.isArray(e.topics)||e.topics.length!==8||!Array.isArray(e.sources)||e.sources.length!==9)return false;
 return e.stories.every(x=>typeof x?.id==='string'&&typeof x.title==='string'&&x.title.length<=250&&typeof x.fact==='string'&&x.fact.length<=1000&&typeof x.editorial==='string'&&x.editorial.length<=500&&sourceLinkOK(x)&&freshStory(x,capture)&&topicsFallback.some(t=>t.id===x.topic))&&new Set(e.stories.map(x=>x.id)).size===e.stories.length&&e.sources.every(x=>Object.hasOwn(SOURCES_ALLOWED,x.id)&&x.url===SOURCES_ALLOWED[x.id].url&&typeof x.ok==='boolean'&&Number.isInteger(x.examined)&&x.examined>=0&&x.examined<=20&&Number.isInteger(x.included)&&x.included===e.stories.filter(s=>s.sourceId===x.id).length&&(!x.ok?x.fetchedAt===null:validDate(x.fetchedAt)&&Date.parse(x.fetchedAt)<=capture))&&new Set(e.sources.map(x=>x.id)).size===9&&e.topics.every(t=>topicsFallback.some(x=>x.id===t.id&&x.label===t.label)&&Number.isSafeInteger(e.counts?.[t.id])&&e.counts[t.id]===e.stories.filter(x=>x.topic===t.id).length)&&new Set(e.topics.map(x=>x.id)).size===8;
}
function updateLabel(s){return s.frustration.dateBasis==='source-snapshot'?'Source snapshot':s.frustration.dateBasis==='publication'?'Published':'Last reported update';}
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
 const ts=topicsFallback,counts=edition?.counts||{};
 $('screensLeft').replaceChildren();$('screensRight').replaceChildren();$('topicSummary').replaceChildren();
 const max=Math.max(1,...Object.values(counts));const active=current()?.topic;
 ts.forEach((t,i)=>{const n=edition?counts[t.id]??0:null;
  const b=create('button','monitor');b.type='button';b.dataset.topic=t.id;b.dataset.empty=String(n===0);
  b.setAttribute('aria-pressed',String(active===t.id));b.setAttribute('aria-label',t.label+(n===null?', count unavailable':', '+n+' included record'+(n===1?'':'s')));
  b.disabled=n===null||n===0||!availableForAir();b.append(create('span','screen-label','DESK '+String(i+1).padStart(2,'0')),create('span','screen-topic',t.label),create('span','screen-count',n===null?'—':String(n)),create('small',null,n===null?'Checking source':n===0?'No included items':'Included source items'));
  b.onclick=()=>{const j=edition?.stories.findIndex(s=>s.topic===t.id);if(j>=0){select(j,true);}};
  $(i<4?'screensLeft':'screensRight').append(b);
  const bar=create('div','topic-bar');const name=create('span','topic-name',t.label),num=create('strong',null,n===null?'—':String(n)),meter=create('div','topic-meter'),fill=create('i');fill.style.width=(n===null?0:n/max*100)+'%';meter.append(fill);bar.append(name,num,meter);$('topicSummary').append(bar);
 });
}
function drawList(){
 $('storyList').replaceChildren();if(!edition)return;
 edition.stories.forEach((s,i)=>{
  const b=create('button','rundown-card');b.type='button';b.setAttribute('aria-pressed',String(i===index));b.dataset.story=String(i);b.disabled=!availableForAir()||!freshStory(s,Math.max(Date.now(),Date.parse(edition.capturedAt)));
  b.append(create('small',null,topLabel(s.topic)+' · '+s.source),create('b',null,displayTitle(s)),create('span',null,storyStatus[s.frustration.status]+' · '+updateLabel(s)+' '+fmt(s.frustration.updatedAt)));
  b.onclick=()=>{select(i,true);};$('storyList').append(b);
 });
}
function camera(mode,label,caption,tag){
 const changed=activeCamera!==mode||captionCue!==caption;activeCamera=mode;captionCue=caption;if(!changed&&$('captionTag').textContent===tag)return;
 $('broadcast').dataset.camera=mode;$('cameraLabel').textContent=mode==='reaction'?'CAM 03 / CLOSE':mode==='source'?'CAM 02 / SOURCE':'CAM 01 / WIDE';
 $('cameraCue').textContent=label;$('captionTag').textContent=tag;$('captionText').textContent=caption;
}
// Each cue is a complete short phrase. Silent viewing uses actual cue word count rather than a fixed 15s.
function chunks(value,limit=14){
 const words=String(value||'').trim().split(/\s+/).filter(Boolean),out=[];
 while(words.length){let cut=Math.min(limit,words.length);
  // Prefer complete sentences, then meaningful comma/semicolon/colon boundaries.
  for(let i=0;i<cut;i++){if(/[.!?]$/.test(words[i])&&!(i===0&&words.length>1)){cut=i+1;break;}}
  if(cut===limit&&words.length>limit){for(let i=cut-1;i>=5;i--){if(/[,;:]$/.test(words[i])){cut=i+1;break;}}}
  if(words.length>cut&&words.length-cut<=3&&cut>=8&&cut===limit)cut-=3;
  out.push(words.splice(0,cut).join(' '));
 }return out;
}
function scriptCues(s){
 const make=(text,tag,mode,label)=>({text,tag,mode,label,ms:Math.max(2400,Math.ceil(text.split(/\s+/).length*60000/165)+450)});
 return [...chunks(normalizedLine(displayTitle(s))).map(t=>make(t,'HEADLINE','wide','ON THE DESK')),
 ...chunks(normalizedLine(s.fact)).map(t=>make(t,'SOURCE FACT','source','SOURCE CHECK')),
 ...chunks('Now, my take. '+normalizedLine(s.editorial)).map(t=>make(t,'MAD TAKE','reaction','MAD EDITORIAL'))];
}
function newTiming(s){duration=scriptCues(s).reduce((n,c)=>n+c.ms,0)+1500;remaining=duration;}
function silentCue(){
 const s=current();if(!s||speechActive)return;let elapsed=duration-remaining;
 for(const c of scriptCues(s)){if(elapsed<c.ms){camera(c.mode,c.label,c.text,c.tag);return;}elapsed-=c.ms;}
 camera('wide','BACK TO DESK',displayTitle(s),'HEADLINE');
}
function editionCounts(stories){return {active:stories.filter(s=>['ongoing','monitoring'].includes(s.frustration.status)).length,resolved:stories.filter(s=>s.frustration.status==='resolved').length,notices:stories.filter(s=>s.frustration.status==='notice').length};}
function countText(stories){const c=editionCounts(stories);return c.active+' current · '+c.resolved+' resolved'+(c.notices?' · '+c.notices+' notices':'');}
function setTransport(){
 const eligible=airableStories(),last=lastPosition();
 $('prev').disabled=eligible.length<2;$('next').disabled=eligible.length<1||!!current()&&eligible.length<2;
 $('replay').disabled=!(current()||availableForAir()&&last>=0&&eligible.some(s=>revisionKey(s)===lastAiredKey));
}
function renderDesk(message='Waiting for the next verified story',mode='standby'){
 airing=null;index=-1;remaining=0;duration=0;narrationFinished=true;state(mode);stopVoice();neuralBridge?.dispose();neuralPreparing=false;prepareToken++;
 const labels={checking:'CHECKING SOURCES',standby:'EDITORIAL STANDBY',stale:'SOURCE UPDATE OVERDUE',unavailable:'SOURCE UNAVAILABLE'};
 const label=labels[mode]||'SOURCE DESK';
 camera('wide',label,message,label);$('storyType').textContent=label;$('storyCategory').textContent='SOURCE DESK';$('storyNumber').textContent='— / —';$('headline').textContent=message;
 $('detailTitle').textContent=mode==='standby'?'No new verified story to air.':mode==='checking'?'Checking the official feed.':'The source desk cannot confirm a fresh edition.';
 $('published').textContent='No story on air';$('facts').textContent=mode==='standby'?'The current verified reports have already aired in this viewing session, or no qualifying report was found.':'No fresh, valid official-source edition is available for automatic playback.';
 $('editorial').textContent='No automatic repeats, invented commentary or audio. New qualifying revisions may air after the next successful source check.';$('sourceLink').href='#method';$('sourceLink').textContent='How source selection works';
 $('slateName').textContent='Source desk';$('slateDate').textContent=edition?'Last verified source check '+fmt(edition.capturedAt):'No source story on air';$('tickerText').textContent=label+' · '+message;$('tickerText').classList.remove('ticker-ready');$('progress').style.width='0%';
 drawTopics();drawList();setTransport();syncMotion();
}
function takeStory(s,manual=false){
 if(!availableForAir()||!s||!freshStory(s,Math.max(Date.now(),Date.parse(edition.capturedAt))))return false;
 stopVoice();neuralBridge?.dispose();neuralPreparing=false;prepareToken++;
 airing=s;index=locate(s);narrationFinished=false;state('onair');remember(s);newTiming(s);previous=performance.now();
 const titles=airableStories().map(x=>displayTitle(x)+' · '+storyStatus[x.frustration.status]+' · '+x.source).join('   ◆   ');
 $('tickerText').textContent=titles+'   ◆   '+titles+'   ◆   ';$('tickerText').classList.add('ticker-ready');
 renderStory();silentCue();syncMotion();return true;
}
function nextUnseen(){
 if(!availableForAir()){renderDesk(feedState==='stale'?'Source update overdue. Waiting for a fresh edition.':'Verified sources unavailable. Waiting for a fresh edition.',feedState==='stale'?'stale':'unavailable');return;}
 const next=airableStories().find(s=>!seen.has(revisionKey(s)));
 if(next){takeStory(next);return;}
 renderDesk('Waiting for the next verified story','standby');
}
function setEdition(e){
 if(!valid(e))throw Error('Data format not verified');
 const age=Date.now()-Date.parse(e.capturedAt),stale=age>SOURCE_STALE_FOR_ONAIR;
 const available=e.sources.some(x=>x.ok);
 const safeStories=e.stories.filter(s=>freshStory(s,Math.max(Date.now(),Date.parse(e.capturedAt))));
 edition={...e,stories:safeStories,counts:Object.fromEntries(topicsFallback.map(t=>[t.id,safeStories.filter(x=>x.topic===t.id).length])),sources:e.sources.map(x=>({...x,included:safeStories.filter(s=>s.sourceId===x.id).length}))};
 feedState=!available?'unavailable':stale?'stale':'ready';
 const desc=!available?'Official sources unavailable':stale?'Dated official-source sample · update overdue':e.mode==='partial'?'Verified source sample · some sources unavailable':e.mode==='standby'?'No qualifying verified stories in this source check':'Verified disruption reports · not measured anger';
 $('editionBadge').textContent=feedState==='unavailable'?'SOURCE UNAVAILABLE':stale?'DATED SOURCE EDITION':'SOURCE EDITION';$('sourceStatus').textContent=(safeStories.length?countText(safeStories)+' · ':'')+desc;
 $('editionAt').textContent='Source check '+fmt(e.capturedAt)+' · public feed read '+fmt(new Date().toISOString());drawLeads(e.leads);
 const ok=e.sources.filter(x=>x.ok).length,examined=e.sources.reduce((n,x)=>n+x.examined,0);
 $('sampleInfo').textContent=safeStories.length+' qualifying reports · '+countText(safeStories)+' · '+examined+' items examined across '+ok+'/'+e.sources.length+' official sources. Counts are reported notices, not sentiment.';
 const sourceSummary=e.sources.map(s=>s.label+': '+(s.ok?s.examined+' examined · checked '+fmt(s.fetchedAt):'unavailable')).join(' | ');
 $('provenance').textContent=sourceSummary+'. Sources: official FAA travel status, service-provider status feeds and FTC/CFPB notices. Dated or nonqualifying reports are not called breaking news. No publisher article bodies, user identities or public-opinion scores.';
 if(feedState!=='ready'){renderDesk(feedState==='stale'?'Source update overdue. Waiting for a fresh edition.':'Verified sources unavailable. Waiting for a fresh edition.',feedState);return;}
 // Keep the current story's fact, date, captions and audio together. A new revision queues behind the one already playing.
 if(current()&&freshStory(current(),Math.max(Date.now(),Date.parse(e.capturedAt)))){
  index=locate(current());drawTopics();drawList();setTransport();return;
 }
 drawTopics();drawList();nextUnseen();
}
function renderStory(){
 const s=current();if(!s)return;
 $('storyType').textContent=storyStatus[s.frustration.status];$('storyCategory').textContent=topLabel(s.topic);$('storyNumber').textContent=index>=0?String(index+1).padStart(2,'0')+' / '+String(edition.stories.length).padStart(2,'0'):'CURRENT STORY';
 $('headline').textContent=displayTitle(s);$('detailTitle').textContent=s.source+' · '+(displayTitle(s)!==s.title?'Original headline: '+s.title:s.kind);$('published').textContent=updateLabel(s)+' '+fmt(s.frustration.updatedAt)+(s.frustration.dateBasis==='reported-update'?' · first published '+fmt(s.publishedAt):'');
 $('slateName').textContent=s.source+' · '+storyStatus[s.frustration.status];$('slateDate').textContent=updateLabel(s)+' '+fmt(s.frustration.updatedAt);$('facts').textContent=s.fact;$('editorial').textContent=s.editorial;
 const url=safe(s.sourceUrl);$('sourceLink').href=url||'#method';$('sourceLink').textContent='Read the original source';
 document.querySelectorAll('.monitor').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.topic===s.topic)));
 document.querySelectorAll('.rundown-card').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.story)===index)));
 setTransport();prepareNeural();
}
function setSpeaking(active,test=false){speechActive=active;speechTest=active&&test;if(!active){document.body.dataset.speaking='false';speechHasStarted=false;activeUtterance=null;spokenVoiceName=null;}if(active)speechStarted=performance.now();}
function stopVoice(){speechEpoch++;setSpeaking(false);neuralBridge?.stop();if(neuralPreparing)neuralStatus='preparing';}
function updateVoiceStatus(){
 let state,label,detail;
 if(!canSpeak){state='missing';label='Sound unavailable';detail='This browser does not support audio playback.';}
 else if(!voiceOn){state='muted';label='Sound off · Unmute';detail='Muted by you. Your setting is saved.';}
 else if(!current()){state='pending';label='Sound ready';detail='Waiting for a verified story.';}
 else if(neuralStatus==='preparing'){state='pending';label='Loading sound · Mute';detail='Validating cached Steven audio.';}
 else if(neuralStatus==='captions-only'){state='missing';label='Sound unavailable';detail='No matching verified Steven recording yet. Captions continue automatically.';}
 else if(needsGesture||voiceFault||neuralStatus==='tap-for-sound'){state='blocked';label='Tap for sound';detail='Your browser needs a tap to start Steven narration.';}
 else if(speechActive&&!speechHasStarted){state='pending';label='Starting sound · Mute';detail='Starting cached Steven narration.';}
 else{state='on';label='Sound on · Mute';detail=paused?'Sound ready · rundown paused.':speechActive?'Steven · local neural voice, full volume.':'Steven · sound ready.';}
 for(const id of ['read','readSecondary']){const b=$(id);b.disabled=!canSpeak;b.setAttribute('aria-pressed',String(state==='on'||state==='pending'));b.textContent=label;b.setAttribute('aria-label',label);b.dataset.sound=state;}
 $('voiceStatus').textContent=detail;$('voiceName').textContent=canSpeak?'Steven · neural voice':'Audio unavailable';
 $('playerStatus').textContent=paused?'Rundown paused':!visible?'Tab inactive':!current()?($('broadcast').dataset.editorialState==='standby'?'Editorial standby · waiting for new story':$('broadcast').dataset.editorialState==='stale'?'Source update overdue':$('broadcast').dataset.editorialState==='unavailable'?'Source unavailable':'Checking verified sources'):state==='pending'?'Loading Steven narration':state==='on'&&speechActive&&speechHasStarted?'New story · Steven':'New story · reading pace';
}
function normalizedLine(t){return String(t||'').trim().replace(/[.!?]+$/,'')+'.';}
function playLines(){/* Steven audio is rendered externally; visitors never synthesize speech. */}
async function prepareNeural(){
 if(!canSpeak||!neuralBridge||!current())return;
 const fingerprint=neuralBridge.fingerprintOf(current());
 if(neuralBridge.plan&&neuralBridge.fingerprint===fingerprint&&neuralBridge.player.ready(neuralBridge.plan.storyKey)){if(!speechActive)neuralStatus='ready';updateVoiceStatus();return;}
 const token=++prepareToken;neuralPreparing=true;
 const ok=await neuralBridge.prepare();if(token!==prepareToken)return;neuralPreparing=false;
 if(ok&&voiceOn&&!needsGesture&&!voiceFault&&!paused&&!speechActive&&visible)speak();
}
function finishNeural(){
 setSpeaking(false);narrationFinished=true;updateVoiceStatus();
 remaining=1500;if(current())camera('wide','BACK TO DESK',displayTitle(current()),'HEADLINE');
}
function speak(){const s=current();if(!canSpeak||!voiceOn||!s||needsGesture||voiceFault||paused||narrationFinished||speechActive||!visible||!availableForAir())return;
 if(!neuralBridge||neuralPreparing||!['ready','tap-for-sound'].includes(neuralStatus))return;
 remember(s);newTiming(s);neuralBridge.play();
}
function initNeural(){
 if(!canSpeak)return;
 neuralBridge=new NarrationBridge({profile:STEVEN_PROFILE,currentStory:current,scriptCues,caption:c=>{speechHasStarted=true;speechStarted=performance.now();document.body.dataset.speaking='true';camera(c.mode,c.label,c.text,c.tag);try{const p=neuralBridge?.player,m=p?.media,i=p?.urls?.indexOf(m?.currentSrc||m?.src),cue=p?.prepared?.plan?.cues?.[i],clip=p?.prepared?.clips?.[i];document.dispatchEvent(new CustomEvent('mad-tv-verified-audio',{detail:{media:m,key:cue?.key,sha256:clip?.sha256}}));}catch{}updateVoiceStatus();},finished:finishNeural,state:state=>{
  neuralStatus=state;
  if(state==='starting'){setSpeaking(true);speechHasStarted=false;}
  else if(state==='playing')speechActive=true;
  else if(state==='tap-for-sound'){setSpeaking(false);needsGesture=true;voiceFault=false;silentCue();}
  else if(state==='captions-only'){setSpeaking(false);silentCue();}
  updateVoiceStatus();
 }});prepareNeural();
}
function select(n,manual=false){
 if(!availableForAir()||!edition?.stories?.length)return;
 let target=edition.stories[(n+edition.stories.length)%edition.stories.length];
 if(target)takeStory(target,true);
}
function manualStep(delta){
 if(!availableForAir())return;
 const choices=airableStories();if(!choices.length)return;
 const key=current()?revisionKey(current()):lastAiredKey;const n=choices.findIndex(s=>revisionKey(s)===key);
 const next=n<0?(delta<0?choices.length-1:0):(n+delta+choices.length)%choices.length;takeStory(choices[next],true);
}
function replay(){if(!availableForAir())return;const s=current()||airableStories().find(t=>revisionKey(t)===lastAiredKey);if(s)takeStory(s,true);}
function syncMotion(){
 const stop=paused||!visible;document.body.dataset.motion=stop?'paused':'running';
 $('pause').textContent=paused?'▶ Play':'Ⅱ Pause';$('pause').setAttribute('aria-pressed',String(paused));
 if(!visible){stopVoice();}updateVoiceStatus();previous=performance.now();
}
function tick(){const now=performance.now(),dt=Math.min(250,Math.max(0,now-previous));previous=now;
 if(feedState==='ready'&&edition&&Date.now()-Date.parse(edition.capturedAt)>SOURCE_STALE_FOR_ONAIR){feedState='stale';$('editionBadge').textContent='DATED SOURCE EDITION';$('sourceStatus').textContent='Dated official-source sample · update overdue';renderDesk('Source update overdue. Waiting for a fresh edition.','stale');return;}
 if(speechActive&&!paused&&!speechHasStarted&&now-speechStarted>7000){stopVoice();needsGesture=true;voiceFault=false;updateVoiceStatus();}
 if(speechActive&&!paused&&speechHasStarted&&now-speechStarted>50000){stopVoice();voiceFault=true;updateVoiceStatus();}
 if(!paused&&visible&&current()){
  remember(current());
  if(!freshStory(current(),Math.max(Date.now(),Date.parse(edition.capturedAt)))){airing=null;nextUnseen();return;}
  if(!speechActive){remaining-=dt;if(remaining<=0){airing=null;nextUnseen();return;}else silentCue();}
 }
 $('progress').style.width=(current()&&duration?Math.max(0,Math.min(100,(duration-remaining)/duration*100)):0)+'%';
}
async function request(path){const r=await fetch(path,{cache:'no-store',credentials:'omit',redirect:'error',headers:{Accept:'application/json'},signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('HTTP '+r.status);const e=await r.json();if(!valid(e))throw Error('Invalid source data');return e}
// Both public URLs resolve the same authorized branch; the explicit ref is a bounded CDN freshness fallback.
async function requestLatest(){
 let primary=null;
 try{primary=await request(PUBLIC_FEED)}catch{}
 const known=edition?Date.parse(edition.capturedAt):-Infinity;
 if(primary&&Date.parse(primary.capturedAt)>=known&&Date.now()-Date.parse(primary.capturedAt)<600000)return primary;
 let alternate=null;
 try{alternate=await request(PUBLIC_FEED_CANONICAL)}catch{}
 const available=[primary,alternate].filter(Boolean).sort((a,b)=>Date.parse(b.capturedAt)-Date.parse(a.capturedAt));
 if(!available.length||Date.parse(available[0].capturedAt)<known)throw Error('No current verified public edition');
 return available[0];
}
async function refresh(manual=false){
 if(loading)return;if(manual&&Date.now()-lastAttempt<60000){$('refresh').title='Checked within the last minute. Public feed polls about every five minutes.';return;}loading=true;$('refresh').disabled=true;$('refresh').textContent='Checking public feed…';lastAttempt=Date.now();
 try{const next=await requestLatest();if(edition&&Date.parse(next.capturedAt)<Date.parse(edition.capturedAt))throw Error('Older public edition');setEdition(next)}
 catch{feedState='unavailable';$('sourceStatus').textContent='Public feed unavailable · '+(edition?'last verified date retained':'no verified edition loaded');$('editionAt').textContent=edition?'Last source check '+fmt(edition.capturedAt)+' · attempt '+fmt(new Date(lastAttempt).toISOString()):'No verified frustration edition loaded';$('editionBadge').textContent='SOURCE UNAVAILABLE';renderDesk('Verified source feed unavailable. Waiting for a successful check.','unavailable');}
 finally{loading=false;$('refresh').disabled=false;$('refresh').textContent='Check news';}
}

$('copyContract').onclick=async()=>{
 const status=$('copyStatus');
 try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(CONTRACT);status.textContent='MAD contract copied.';}
 catch{try{const range=document.createRange();range.selectNodeContents($('madContract'));const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);status.textContent='Clipboard not available. Address selected; use Copy.';}catch{status.textContent='Clipboard not available. Select and copy the MAD address above.';}}
};
$('prev').onclick=()=>manualStep(-1);$('next').onclick=()=>manualStep(1);$('replay').onclick=replay;
$('pause').onclick=()=>{paused=!paused;syncMotion();if(paused){if(speechActive){neuralBridge?.pause();document.body.dataset.speaking='false';}}else if(speechActive){neuralBridge?.resume();speechStarted=performance.now();document.body.dataset.speaking='true';}else{remember(current());if(voiceOn)speak();}};
const handleSoundClick=()=>{
 if(!canSpeak)return;
 if(!current()||neuralStatus==='preparing'){voiceOn=!voiceOn;needsGesture=false;voiceFault=false;try{window.localStorage?.setItem('mad-tv-sound',voiceOn?'on':'muted')}catch{}if(!voiceOn)stopVoice();updateVoiceStatus();return;}
 if(!voiceOn||needsGesture||voiceFault||neuralStatus==='tap-for-sound'||neuralStatus==='captions-only'){
  voiceOn=true;needsGesture=false;voiceFault=false;try{window.localStorage?.setItem('mad-tv-sound','on')}catch{}
  if(neuralStatus==='captions-only')prepareNeural();else if(!speechActive&&!paused)speak();
 }else{voiceOn=false;try{window.localStorage?.setItem('mad-tv-sound','muted')}catch{}stopVoice();silentCue();}
 updateVoiceStatus();syncMotion();
};
$('read').onclick=handleSoundClick;$('readSecondary').onclick=handleSoundClick;
// A genuine ordinary click may unlock audio once. Explicit mute and pause are never overridden.
if(canSpeak){const unlock=ev=>{if(!ev.isTrusted||autoRetryUsed||!voiceOn||!needsGesture||paused||!visible||voiceFault||ev.target?.closest?.('#read,#readSecondary,#pause'))return;autoRetryUsed=true;needsGesture=false;if(!speechActive)speak();};document.addEventListener('click',unlock);document.addEventListener('keydown',unlock);}
// Expand only the broadcast section. If native fullscreen is denied/unavailable, use an in-page theatre view.
const tv=$('broadcast'),fullButton=$('fullscreen'),fullLabel=$('fullscreenLabel');
let theater=false,fullPending=false;
const nativeFull=()=>document.fullscreenElement||document.webkitFullscreenElement;
const renderFull=()=>{
 const active=theater||nativeFull()===tv;
 tv.dataset.fullscreen=String(active);tv.dataset.theater=String(theater);
 document.body.dataset.tvTheater=String(theater);
 fullButton.setAttribute('aria-pressed',String(active));
 fullButton.setAttribute('aria-label',active?'Exit full screen':'Full screen');
 fullLabel.textContent=active?'Exit full screen':'Full screen';
};
const closeTheater=()=>{theater=false;renderFull();};
const toggleFull=async()=>{
 if(fullPending)return;fullPending=true;
 try{
  if(theater){closeTheater();return;}
  if(nativeFull()===tv){const leave=document.exitFullscreen||document.webkitExitFullscreen||document.webkitCancelFullScreen;if(leave)await leave.call(document);return;}
  if(nativeFull())return; // Do not displace a different fullscreen element.
  const enter=tv.requestFullscreen||tv.webkitRequestFullscreen||tv.webkitRequestFullScreen;
  if(enter)try{await enter.call(tv);return;}catch{/* Native API declined; use the browser viewport. */}
  theater=true;renderFull();
 }finally{fullPending=false;renderFull();}
};
fullButton.onclick=toggleFull;
document.addEventListener('fullscreenchange',renderFull);
document.addEventListener('webkitfullscreenchange',renderFull);
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&theater){ev.preventDefault?.();closeTheater();fullButton.focus?.();}});
renderFull();
$('refresh').onclick=()=>refresh(true);reduce.addEventListener?.('change',()=>{syncMotion()});
document.addEventListener('visibilitychange',()=>{visible=!document.hidden;syncMotion();if(visible&&Date.now()-lastAttempt>UPDATE_MS)refresh();else if(visible&&voiceOn&&!paused&&!speechActive&&!needsGesture&&!voiceFault)speak();});
window.addEventListener('pagehide',stopVoice);setInterval(tick,100);setInterval(()=>{if(visible&&Date.now()-lastAttempt>=UPDATE_MS)refresh()},60000);
$('prev').disabled=true;$('next').disabled=true;$('replay').disabled=true;drawTopics();renderDesk('Checking official sources for everyday frustrations.','checking');syncMotion();
initNeural();refresh();
})();

import('/mad-tv/anime/director2d.mjs').catch(()=>{document.body.dataset.studio2d='unavailable';});
