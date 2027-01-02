(()=>{'use strict';
const $=id=>document.getElementById(id),q=(s)=>document.querySelector(s);
const PUBLIC_FEED='https://raw.githubusercontent.com/devmadcoin/mad-coin/mad-public-tv-feed/mad-tv-frustrations.json',UPDATE_MS=300000,STALE_MS=900000,CONTRACT='Fa7ZE9nCEYnrHsnoeHuhEExJpchtrBtKXnWe6CgHpump';
const SOURCES_ALLOWED={faa:{host:'nasstatus.faa.gov',url:'https://nasstatus.faa.gov/api/airport-status-information'},claude:{host:'status.claude.com',url:'https://status.claude.com/api/v2/incidents.json',short:true},cloudflare:{host:'www.cloudflarestatus.com',url:'https://www.cloudflarestatus.com/api/v2/incidents.json',short:true},discord:{host:'discordstatus.com',url:'https://discordstatus.com/api/v2/incidents.json',short:true},reddit:{host:'www.redditstatus.com',url:'https://www.redditstatus.com/api/v2/incidents.json',short:true},github:{host:'www.githubstatus.com',url:'https://www.githubstatus.com/api/v2/incidents.json',short:true},openai:{host:'status.openai.com',url:'https://status.openai.com/history.rss'},ftc:{host:'www.ftc.gov',url:'https://www.ftc.gov/feeds/press-release.xml'},cfpb:{host:'www.consumerfinance.gov',url:'https://www.consumerfinance.gov/about-us/newsroom/feed/'}};
const validDate=d=>typeof d==='string'&&Number.isFinite(Date.parse(d));
const topicsFallback=[{id:'money',label:'Fees & bills',short:'FEES'},{id:'consumer',label:'Refunds & service',short:'SERVICE'},{id:'technology',label:'Broken apps',short:'APPS'},{id:'prices',label:'Price hikes',short:'PRICES'},{id:'utilities',label:'Outages',short:'OUTAGES'},{id:'transport',label:'Travel delays',short:'TRANSIT'},{id:'subscriptions',label:'Cancel button',short:'CANCEL'},{id:'daily',label:'Daily headaches',short:'DAILY'}];
const SOURCE_STALE_FOR_ONAIR=1800000;
const storyStatus={ongoing:'ONGOING REPORT',monitoring:'MONITORING',resolved:'RESOLVED REPORT',notice:'OFFICIAL NOTICE'};
let edition=null,index=0,paused=false,loading=false,remaining=15000,previous=performance.now(),voiceOn=true,needsGesture=false,voiceFault=false,autoRetryUsed=false,speechActive=false,speechTest=false,speechEpoch=0,speechStarted=0,speechHasStarted=false,activeUtterance=null,availableVoices=[],voiceListChecked=false,visible=!document.hidden,lastAttempt=0,activeCamera="wide",captionCue="";
try{voiceOn=window.localStorage?.getItem("mad-tv-sound")==="muted"?false:true}catch{}
let duration=15000,recap=false,queuedEdition=null,useSystemDefault=false,spokenVoiceName=null;const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const canSpeak='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;

function fmt(d){const x=new Date(d);return Number.isFinite(x.getTime())?new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'}).format(x)+' UTC':'Not available'}
function safe(u){try{const x=new URL(u);return x.protocol==='https:'?x.href:null}catch{return null}}
function create(tag,cls,txt){const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x}
function current(){return edition?.stories?.[index]||null}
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
 const s=current();if(!s||speechActive||recap)return;let elapsed=duration-remaining;
 for(const c of scriptCues(s)){if(elapsed<c.ms){camera(c.mode,c.label,c.text,c.tag);return;}elapsed-=c.ms;}
 camera('wide','BACK TO DESK',displayTitle(s),'HEADLINE');
}
function editionCounts(stories){return {active:stories.filter(s=>['ongoing','monitoring'].includes(s.frustration.status)).length,resolved:stories.filter(s=>s.frustration.status==='resolved').length,notices:stories.filter(s=>s.frustration.status==='notice').length};}
function countText(stories){const c=editionCounts(stories);return c.active+' current · '+c.resolved+' resolved'+(c.notices?' · '+c.notices+' notices':'');}
function startRecap(){
 stopVoice();recap=true;duration=6500;remaining=duration;const counts=countText(edition.stories);
 camera('wide','EDITION RECAP',counts+' · Next rundown shortly.','EDITION RECAP');
 $('storyType').textContent='EDITION RECAP';$('storyCategory').textContent='SOURCE DESK';$('storyNumber').textContent='— / —';$('headline').textContent='Next rundown shortly.';
 $('slateName').textContent='Latest source edition';$('slateDate').textContent='Checked '+fmt(edition.capturedAt);$('playerStatus').textContent='Edition recap · repeats automatically';
}
function renderStandby(message='No current qualifying disruption reports.'){
 recap=false;stopVoice();camera('wide','SOURCE DESK STANDBY',message,'STANDBY');
 $('storyType').textContent='STANDBY';$('storyCategory').textContent='SOURCE DESK';$('storyNumber').textContent='— / —';$('headline').textContent=message;
 $('detailTitle').textContent='The source desk is waiting.';$('published').textContent='No story on air';$('facts').textContent='We will only show a verified qualifying source report with its actual publication or source-update date.';$('editorial').textContent='No made-up breaking news. The next genuine report goes on air when it is available.';$('sourceLink').href='#method';$('sourceLink').textContent='How source selection works';
 $('slateName').textContent='Source desk';$('slateDate').textContent='No source story on air';$('tickerText').textContent='STANDBY · Waiting for qualifying verified reports.';$('prev').disabled=true;$('next').disabled=true;$('replay').disabled=true;
}
function setEdition(e,keep=true,remote=true,autoSpeak=true){
 const old=current()?.id,wasRecap=recap;if(!valid(e))throw Error('Data format not verified');
 // Keep facts, source/date, captions and the currently spoken script in the same edition.
 // Hold incoming data until that story finishes or the viewer changes stories.
 if(speechActive&&current()){queuedEdition=e;return;}queuedEdition=null;
 const age=Date.now()-Date.parse(e.capturedAt),stale=age>STALE_MS,tooOld=age>SOURCE_STALE_FOR_ONAIR;
 const safeStories=tooOld?[]:e.stories.filter(s=>freshStory(s,Math.max(Date.now(),Date.parse(e.capturedAt))));
 edition={...e,stories:safeStories,counts:Object.fromEntries(topicsFallback.map(t=>[t.id,safeStories.filter(x=>x.topic===t.id).length])),sources:e.sources.map(x=>({...x,included:safeStories.filter(s=>s.sourceId===x.id).length}))};
 const n=keep?edition.stories.findIndex(x=>x.id===old):-1;index=n>=0?n:0;recap=false;if(n<0||wasRecap){stopVoice();if(current())newTiming(current());}
 const available=e.sources.some(x=>x.ok);const desc=!available?'Official sources unavailable · standby':tooOld?'Last verified source sample · overdue, standby':stale?'Dated official-source sample · update overdue':e.mode==='partial'?'Verified source sample · some sources unavailable':e.mode==='standby'?'No qualifying verified stories in this source check':'Verified disruption reports · not measured anger';
 $('editionBadge').textContent=tooOld||!safeStories.length?'SOURCE STANDBY':stale?'DATED SOURCE EDITION':'SOURCE EDITION';$('sourceStatus').textContent=(safeStories.length?countText(safeStories)+' · ':'')+desc;
 $('editionAt').textContent='Source check '+fmt(e.capturedAt)+' · public feed read '+fmt(new Date().toISOString());
 drawLeads(e.leads);
 const ok=e.sources.filter(x=>x.ok).length,examined=e.sources.reduce((n,x)=>n+x.examined,0);
 $('sampleInfo').textContent=safeStories.length+' qualifying reports · '+countText(safeStories)+' · '+examined+' items examined across '+ok+'/'+e.sources.length+' official sources. Counts are reported notices, not sentiment.';
 const sourceSummary=e.sources.map(s=>s.label+': '+(s.ok?s.examined+' examined · checked '+fmt(s.fetchedAt):'unavailable')).join(' | ');
 $('provenance').textContent=sourceSummary+'. Sources: official FAA travel status, service-provider status feeds and FTC/CFPB notices. Dated or nonqualifying reports are not called breaking news. No publisher article bodies, user identities or public-opinion scores.';
 drawTopics();drawList();
 if(!safeStories.length){renderStandby(tooOld?'Source update overdue. Waiting for verified news.':'No qualifying verified disruption reports right now.');syncMotion();return;}
 const titles=safeStories.map(s=>displayTitle(s)+' · '+storyStatus[s.frustration.status]+' · '+s.source).join('   ◆   ');$('tickerText').textContent=titles+'   ◆   '+titles+'   ◆   ';$('tickerText').classList.add('ticker-ready');
 renderStory();if(!speechActive)silentCue();syncMotion();if(autoSpeak&&voiceOn&&!paused&&!speechActive&&!needsGesture&&!voiceFault)speak();
}
function renderStory(){
 const s=current();if(!s)return;
 $('storyType').textContent=storyStatus[s.frustration.status];$('storyCategory').textContent=topLabel(s.topic);$('storyNumber').textContent=String(index+1).padStart(2,'0')+' / '+String(edition.stories.length).padStart(2,'0');
 $('headline').textContent=displayTitle(s);$('detailTitle').textContent=s.source+' · '+(displayTitle(s)!==s.title?'Original headline: '+s.title:s.kind);$('published').textContent=updateLabel(s)+' '+fmt(s.frustration.updatedAt)+(s.frustration.dateBasis==='reported-update'?' · first published '+fmt(s.publishedAt):'');
 $('slateName').textContent=s.source+' · '+storyStatus[s.frustration.status];$('slateDate').textContent=updateLabel(s)+' '+fmt(s.frustration.updatedAt);$('facts').textContent=s.fact;$('editorial').textContent=s.editorial;
 const url=safe(s.sourceUrl);$('sourceLink').href=url||'#method';$('sourceLink').textContent='Read the original source';
 document.querySelectorAll('.monitor').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.topic===s.topic)));
 document.querySelectorAll('.rundown-card').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.story)===index)));
 $('prev').disabled=edition.stories.length<2;$('next').disabled=edition.stories.length<2;$('replay').disabled=false;
}
function setSpeaking(active,test=false){speechActive=active;speechTest=active&&test;if(!active){document.body.dataset.speaking='false';speechHasStarted=false;activeUtterance=null;spokenVoiceName=null;}if(active)speechStarted=performance.now();}
function stopVoice(){speechEpoch++;setSpeaking(false);if(canSpeak)try{speechSynthesis.cancel()}catch{}}
function markIdentity(v){
 const name=String(v?.name||'').normalize('NFKC').trim().replace(/\s+/g,' '),uri=String(v?.voiceURI||'').normalize('NFKC').trim();
 const locale=String(v?.lang||'').trim().replaceAll('_','-').toLowerCase();
 if(!/^en-us(?:-x-[a-z0-9-]+)?$/.test(locale))return false;
 const explicit=/^Microsoft\s+Mark(?:$|[\s(\-–:])/i;
 const registry=/(?:^|[\\/:.#])(?:MSTTS_V\d+_enUS_MarkM|TTS_MS_EN-US_MARK_11(?:_0)?)(?:$|[\\/:.#])/i;
 return explicit.test(name)||explicit.test(uri)||registry.test(uri);
}
function selectedVoice(){
 if(useSystemDefault)return null;
 const english=availableVoices.filter(v=>/^en(?:[-_]|$)/i.test(String(v?.lang||'')));
 const score=v=>{const n=String(v?.name||'');return (/^en[-_]us(?:[-_]|$)/i.test(v.lang)?100:0)+(/\b(?:Alex|Daniel|Aaron|Tom|Fred|Evan|Nathan|Oliver|Michael|David|James)\b/i.test(n)?35:0)+(/enhanced|premium|natural|neural/i.test(n)?20:0)+(v.localService?8:0)+(/Samantha|Google US English/i.test(n)?12:0)+(v.default?3:0)};
 return english.find(markIdentity)||english.sort((a,b)=>score(b)-score(a))[0]||null;
}
function voiceLabel(v=selectedVoice()){return v?String(v.name||'Device English voice').slice(0,100):'Device English voice (system default)';}

function updateVoiceStatus(){
 const v=canSpeak?selectedVoice():null,actual=spokenVoiceName||voiceLabel(v);
 let state,label,detail;
 if(!canSpeak){state='missing';label='Sound unavailable';detail='This browser does not support speech playback.';}
 else if(!voiceOn){state='muted';label='Sound off · Unmute';detail='Muted by you. Your setting is saved.';}
 else if(!current()){state='blocked';label='Tap for sound';detail='Waiting for a verified story. Tap for sound when the story arrives.';}
 else if(needsGesture||voiceFault){state='blocked';label='Tap for sound';detail=needsGesture?'Your browser needs a tap before sound can play.':'Device speech could not start. Tap to retry.';}
 else if(speechActive&&!speechHasStarted){state='pending';label='Starting sound · Mute';detail='Starting '+actual+'.';}
 else{state='on';label='Sound on · Mute';detail=paused?'Sound ready · rundown paused.':actual+' · full volume.';}
 for(const id of ['read','readSecondary']){const b=$(id);b.disabled=!canSpeak;b.setAttribute('aria-pressed',String(state==='on'||state==='pending'));b.textContent=label;b.setAttribute('aria-label',label);b.dataset.sound=state;}
 $('voiceStatus').textContent=detail;$('voiceName').textContent=canSpeak?actual:'Speech unavailable';
 $('playerStatus').textContent=paused?'Rundown paused':!visible?'Tab inactive':recap?'Edition recap · repeats automatically':state==='pending'?'Starting device voice':state==='on'&&speechActive&&speechHasStarted?'Auto rundown · device voice':'Auto rundown · reading pace';
}
function loadVoices(){
 if(!canSpeak){updateVoiceStatus();return;}
 try{availableVoices=speechSynthesis.getVoices()||[];}catch{availableVoices=[];}
 voiceListChecked=true;updateVoiceStatus();
 if(voiceOn&&!needsGesture&&!voiceFault&&!speechActive&&!paused&&!recap&&current())speak();
}
function normalizedLine(t){return String(t||'').trim().replace(/[.!?]+$/,'')+'.';}
function playLines(lines,dramatic=false){
 if(!canSpeak||!visible||needsGesture||voiceFault||recap)return;const v=selectedVoice();
 stopVoice();const stamp=speechEpoch,s=current();spokenVoiceName=voiceLabel(v);setSpeaking(true);updateVoiceStatus();if(speechSynthesis.paused)try{speechSynthesis.resume()}catch{}
 const finish=()=>{if(stamp!==speechEpoch)return;setSpeaking(false);updateVoiceStatus();
  if(queuedEdition){const next=queuedEdition;setEdition(next,true,true,false);const updated=current();if(!updated)return;
   const changes=updated.id!==s?.id||updated.title!==s?.title||updated.fact!==s?.fact||updated.editorial!==s?.editorial||updated.frustration.status!==s?.frustration.status;
   if(changes){newTiming(updated);silentCue();if(voiceOn&&!paused)speak();return;}
  }
  remaining=1500;camera('wide','BACK TO DESK',displayTitle(current()||s),'HEADLINE');};
 const fail=ev=>{if(stamp!==speechEpoch)return;stopVoice();needsGesture=ev?.error==='not-allowed'||ev?.error==='not_allowed';voiceFault=!needsGesture;updateVoiceStatus();silentCue();};
 function play(i){
  if(stamp!==speechEpoch)return;if(i===lines.length){finish();return;}
  try{const line=lines[i],take=line.tag==='MAD TAKE',u=new SpeechSynthesisUtterance(line.text);u.lang=v?.lang||'en-US';if(v)u.voice=v;u.pitch=dramatic?(take?.94:.98):1;u.rate=dramatic?(take?1.045:1.01):.99;u.volume=1;activeUtterance=u;speechHasStarted=false;speechStarted=performance.now();
  u.onstart=()=>{if(stamp!==speechEpoch)return;speechStarted=performance.now();speechHasStarted=true;updateVoiceStatus();document.body.dataset.speaking='true';remaining=duration-lines.slice(0,i).reduce((n,c)=>n+c.ms,0);camera(line.mode,line.label,line.text,line.tag);};
  u.onboundary=()=>{if(stamp===speechEpoch&&speechHasStarted)camera(line.mode,line.label,line.text,line.tag);};
  u.onend=()=>{if(stamp!==speechEpoch)return;document.body.dataset.speaking='false';activeUtterance=null;play(i+1);};
  u.onerror=fail;speechSynthesis.speak(u);
  }catch{fail();}
 }play(0);
}
function speak(){const s=current();if(!canSpeak||!voiceOn||!s||needsGesture||voiceFault||paused||recap)return;newTiming(s);playLines(scriptCues(s),true);}
function select(n,manual=false){
 if(!edition?.stories?.length)return;
 stopVoice();if(queuedEdition){const next=queuedEdition;setEdition(next,true,true,false);if(!edition.stories.length)return;}recap=false;index=(n+edition.stories.length)%edition.stories.length;newTiming(current());previous=performance.now();renderStory();silentCue();syncMotion();if(voiceOn&&!paused)speak();
}
function syncMotion(){
 const stop=paused||!visible;document.body.dataset.motion=stop?'paused':'running';
 $('pause').textContent=paused?'▶ Play':'Ⅱ Pause';$('pause').setAttribute('aria-pressed',String(paused));
 $('playerStatus').textContent=paused?'Rundown paused':!visible?'Tab inactive':recap?'Edition recap · repeats automatically':voiceOn&&canSpeak&&!needsGesture&&!voiceFault?'Auto rundown · MAD voice':'Auto rundown · reading pace';
 if(!visible){stopVoice();}updateVoiceStatus();previous=performance.now();
}
function tick(){const now=performance.now(),dt=Math.min(250,Math.max(0,now-previous));previous=now;
 if(speechActive&&!paused&&!speechHasStarted&&now-speechStarted>7000){stopVoice();needsGesture=true;voiceFault=false;updateVoiceStatus();}
 if(speechActive&&!paused&&speechHasStarted&&now-speechStarted>50000){stopVoice();voiceFault=true;updateVoiceStatus();}
 if(!speechActive&&queuedEdition){const next=queuedEdition;setEdition(next,true,true,false);if(current()){newTiming(current());silentCue();}}
 if(!paused&&visible&&current()&&!speechActive){remaining-=dt;if(remaining<=0){if(recap)select(0);else if(index===edition.stories.length-1)startRecap();else select(index+1);}else silentCue();}
 $('progress').style.width=(edition?Math.max(0,Math.min(100,(duration-remaining)/duration*100)):0)+'%';
}
async function request(path){const r=await fetch(path,{cache:'default',credentials:'omit',redirect:'error',headers:{Accept:'application/json'},signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('HTTP '+r.status);const e=await r.json();if(!valid(e))throw Error('Invalid source data');return e}
async function refresh(manual=false){
 if(loading)return;if(manual&&Date.now()-lastAttempt<60000){$('refresh').title='Checked within the last minute. Public feed polls about every five minutes.';return;}loading=true;$('refresh').disabled=true;$('refresh').textContent='Checking public feed…';lastAttempt=Date.now();
 try{const next=await request(PUBLIC_FEED);if((edition||queuedEdition)&&Date.parse(next.capturedAt)<Math.max(Date.parse(edition?.capturedAt)||0,Date.parse(queuedEdition?.capturedAt)||0))throw Error('Older public edition');setEdition(next,true,true)}
 catch{if(edition){const age=Date.now()-Date.parse(edition.capturedAt);$('sourceStatus').textContent='Public feed unavailable · retaining last verified source date';$('editionAt').textContent='Last source check '+fmt(edition.capturedAt)+' · attempt '+fmt(new Date(lastAttempt).toISOString());$('editionBadge').textContent='DATED SOURCE EDITION';if(age>SOURCE_STALE_FOR_ONAIR){edition={...edition,stories:[],counts:Object.fromEntries(topicsFallback.map(t=>[t.id,0]))};drawTopics();drawList();renderStandby('Source update overdue. Waiting for verified news.');}}else{$('sourceStatus').textContent='Official source feed unavailable · standby';$('editionBadge').textContent='SOURCE STANDBY';$('editionAt').textContent='No verified frustration edition loaded';renderStandby('Waiting for verified disruption reports.');}}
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
 if(!current()){voiceOn=true;needsGesture=true;voiceFault=false;try{window.localStorage?.setItem('mad-tv-sound','on')}catch{}updateVoiceStatus();return;}
 if(voiceFault&&selectedVoice())useSystemDefault=true;
 if(!voiceOn||needsGesture||voiceFault){voiceOn=true;needsGesture=false;voiceFault=false;try{window.localStorage?.setItem('mad-tv-sound','on')}catch{}loadVoices();if(!speechActive&&!paused)speak();}
 else{voiceOn=false;try{window.localStorage?.setItem('mad-tv-sound','muted')}catch{}stopVoice();silentCue();}
 updateVoiceStatus();syncMotion();
};
$('read').onclick=handleSoundClick;$('readSecondary').onclick=handleSoundClick;
if(canSpeak){
 loadVoices();speechSynthesis.addEventListener?.('voiceschanged',loadVoices);
 // Some browsers populate the voice list asynchronously without a timely voiceschanged event.
 for(const ms of [350,1200,3000,6000])window.setTimeout?.(()=>{if(!availableVoices.length)loadVoices();},ms);
 // One genuine non-audio interaction may unlock autoplay, never override a mute/pause or fake a gesture.
 const unlock=ev=>{if(!ev.isTrusted||autoRetryUsed||!voiceOn||!needsGesture||paused||!visible||voiceFault||ev.target?.closest?.('#read,#readSecondary,#pause'))return;autoRetryUsed=true;needsGesture=false;updateVoiceStatus();if(!speechActive)speak();};
 document.addEventListener('click',unlock);document.addEventListener('keydown',unlock);
}else updateVoiceStatus();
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
$('prev').disabled=true;$('next').disabled=true;$('replay').disabled=true;drawTopics();renderStandby('Checking official sources for everyday frustrations.');syncMotion();
refresh();
})();

import('/mad-tv/director3d.js').catch(()=>{document.body.dataset.studio3d='unavailable';});
