// Original decorative newsroom illustration cards. No remote images, no numerical claims.
// The official story title, fact and source/date stay in the existing broadcast fields.
const LABELS={rail:'RAIL FARES',ticket:'RAIL TICKETS',checkout:'APP CHECKOUT',cloud:'CLOUD SERVICE',airport:'AIRPORT DELAYS',fees:'FEES & BILLS',refund:'REFUNDS & SERVICE',prices:'PRICE CHANGES',outage:'SERVICE OUTAGE',subscription:'SUBSCRIPTIONS',daily:'DAILY LIFE'};
export function illustrationKind({headline='',category='',source=''}={}){
 const h=headline.toLowerCase(),c=category.toLowerCase(),s=source.toLowerCase();
 if(/\b(airport|airline|air traffic|flight|aviation|faa)\b/.test(h+' '+s))return 'airport';
 if(/\b(rail|train|tram|bus|transit|metro|fares?)\b/.test(h)){
  return /\b(ticket|sale|discount|off-peak)\w*\b/.test(h)?'ticket':'rail';
 }
 if(/\b(checkout|purchase|payment|billing|app store|ios|subscription)\b/.test(h)&&/\b(app|checkout|purchase|payment|ios|online)\b/.test(h))return 'checkout';
 if(/\b(cloudflare|server|cloud|api|storage|latency|github|network)\b/.test(h+' '+s))return 'cloud';
 if(/transport|travel|transit/.test(c))return 'rail';
 if(/broken app|technology|app/.test(c))return 'checkout';
 if(/fee|bill|money/.test(c))return 'fees';
 if(/refund|consumer|service/.test(c))return 'refund';
 if(/price/.test(c))return 'prices';
 if(/outage|utilit/.test(c))return 'outage';
 if(/cancel|subscription/.test(c))return 'subscription';
 if(/daily/.test(c))return 'daily';
 return null;
}
const ink='#101624',edge='#09131d',gold='#ffc16c',ice='#9be8eb',paper='#e6f5ea',red='#ff5756',slate='#29445e';
const group=(content)=>'<g stroke="'+edge+'" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">'+content+'</g>';
const coin=(x,y)=>'<g transform="translate('+x+' '+y+')"><ellipse rx="14" ry="9" fill="#8f5930"/><ellipse cy="-3" rx="14" ry="9" fill="'+gold+'"/><ellipse cy="-3" rx="8" ry="4.5" fill="none" stroke="#b07843" stroke-width="1.8"/></g>';
const ticket=(x,y,r=0)=>'<g transform="translate('+x+' '+y+') rotate('+r+')"><path d="M0 0H84V12Q71 19 84 26V39H0V26Q13 19 0 12Z" fill="'+gold+'"/><path d="M57 3V36" fill="none" stroke="#925d42" stroke-width="2" stroke-dasharray="3 4"/><path d="M13 12H44M13 20H38M13 28H30" stroke="#985d3f" stroke-width="2.3"/><path d="M63 9H74M63 29H74" stroke="#fff1c0" stroke-width="2.4"/></g>';
const train='<g><path d="M24 108H222" stroke="#7797ab" stroke-width="8"/><path d="M31 120H214" stroke="#4f657a" stroke-width="3"/><path d="M47 53Q52 34 77 34H147Q176 35 187 57L197 91Q198 105 180 108H49Q36 108 35 96L37 72Z" fill="#7dd7df"/><path d="M44 72Q50 48 75 46H150Q171 49 181 73Z" fill="#21475d"/><path d="M67 49L59 70M105 48V71M145 49L153 70" stroke="#afdce2" stroke-width="2.6"/><path d="M38 82H192L197 92H35Z" fill="'+red+'"/><path d="M44 98H187" stroke="#ddeae8" stroke-width="3"/><circle cx="62" cy="105" r="7" fill="#15263d"/><circle cx="170" cy="105" r="7" fill="#15263d"/><circle cx="48" cy="87" r="4" fill="'+gold+'"/><circle cx="186" cy="87" r="4" fill="'+gold+'"/><path d="M28 43H49M18 51H37M208 68H223" stroke="'+ice+'" stroke-width="2.5"/></g>';
const graphics={
 rail:group(train+ticket(142,18,9)),
 ticket:group(train+ticket(103,17,-11)+ticket(133,27,9)+'<path d="M47 17H88M30 27H69" stroke="'+ice+'" stroke-width="3"/>'),
 airport:group('<path d="M36 73L100 54 119 28Q126 21 132 29L127 48 186 38Q196 38 199 43Q199 49 190 52L129 72 112 98 103 101 101 81 62 91 44 105 36 105 43 83Z" fill="#d7eff0"/><path d="M36 73L101 64 129 56 186 38" fill="none" stroke="#819eb6" stroke-width="2.5"/><path d="M15 113H158M26 120H180" stroke="#607589" stroke-width="2.6"/><circle cx="184" cy="90" r="29" fill="#b47643"/><circle cx="184" cy="87" r="27" fill="'+gold+'"/><circle cx="184" cy="87" r="20" fill="#213952" stroke-width="2.4"/><path d="M184 73V87L195 94" stroke="#fff0bd" stroke-width="3.2"/><path d="M183 68v3m18 16h3m-20 17v3m-17-20h-3" stroke="'+ice+'" stroke-width="1.8"/>'),
 checkout:group('<rect x="62" y="17" width="91" height="118" rx="11" fill="#23364f"/><rect x="68" y="26" width="79" height="96" rx="5" fill="#bde4e7"/><path d="M99 21h18" stroke="#7797ad" stroke-width="2.4"/><path d="M83 44h49m-49 9h38" stroke="#7699a4" stroke-width="2.5"/><path d="M83 70h10l7 22h26l10-16h-39M103 98a4 4 0 1 0 0 8 4 4 0 0 0 0-8m19 0a4 4 0 1 0 0 8 4 4 0 0 0 0-8" fill="none" stroke="#1f4154" stroke-width="3.5"/><rect x="82" y="112" width="52" height="5" rx="2" fill="#6e9ea7" stroke="none"/><g transform="translate(139 81) rotate(-10)"><rect width="75" height="46" rx="6" fill="'+gold+'"/><path d="M0 13H75" stroke="#6d4b42" stroke-width="7"/><rect x="9" y="24" width="12" height="10" rx="2" fill="#e8d5aa"/><path d="M45 34h22" stroke="#a06340" stroke-width="2.5"/></g><path d="M22 71H49M31 81H49" stroke="'+ice+'" stroke-width="2.4"/>'),
 cloud:group('<path d="M52 57Q35 57 35 45Q35 31 52 29Q62 14 79 23Q96 11 112 26Q128 25 133 40Q145 42 145 52Q145 63 131 63H52Z" fill="#a8e7e8"/><path d="M53 54Q61 49 72 50" stroke="#deffff" fill="none" stroke-width="2.4"/><path d="M91 65V77M65 73V82M117 73V82" fill="none" stroke="'+ice+'" stroke-width="2.3" stroke-dasharray="3 4"/><rect x="50" y="83" width="112" height="20" rx="4" fill="#416680"/><rect x="50" y="108" width="112" height="20" rx="4" fill="#35546b"/><path d="M65 90H121M65 115H121" stroke="#9dc3cd" stroke-width="3"/><circle cx="139" cy="93" r="3.4" fill="'+gold+'"/><circle cx="150" cy="93" r="3.4" fill="'+ice+'"/><circle cx="139" cy="118" r="3.4" fill="'+gold+'"/><circle cx="150" cy="118" r="3.4" fill="'+ice+'"/><path d="M163 104H188V78H207" fill="none" stroke="#799fb2" stroke-width="2.5"/><circle cx="207" cy="78" r="6" fill="'+gold+'"/>'),
 fees:group('<path d="M42 19H141V123L132 116 123 123 114 116 105 123 96 116 87 123 78 116 69 123 60 116 51 123 42 116Z" fill="#f8e4be"/><path d="M54 35H129M54 53H129M54 69H113M54 86H124M54 100H90" stroke="#8c755e" stroke-width="2.8"/><path d="M124 52V103" stroke="#d4bc95" stroke-width="1.8" stroke-dasharray="3 5"/>'+coin(175,100)+coin(193,109)+coin(172,78)+coin(177,89)),
 refund:group('<path d="M42 33 110 18 158 37V105L92 125 42 100Z" fill="#d3a36c"/><path d="M42 33 92 55 158 37M92 55V125M110 18 64 43V66L78 71V48" fill="none" stroke="#795b45" stroke-width="3"/><path d="M154 76Q192 64 204 94Q209 119 181 126" fill="none" stroke="'+ice+'" stroke-width="8"/><path d="M181 126 192 109 170 111Z" fill="'+ice+'"/><path d="M109 80H142M109 89H134" stroke="#f9dfaa" stroke-width="2.2"/>'),
 prices:group('<path d="M47 45H158L181 121H36Z" fill="#d4a16e"/><path d="M79 46V37Q79 16 103 16Q126 16 126 37V46" fill="none" stroke="'+gold+'" stroke-width="7"/><path d="M58 63Q98 72 163 55" stroke="#f3d6a4" stroke-width="3" fill="none"/><path d="M114 70 163 58 200 91 178 122 132 106Z" fill="'+red+'"/><circle cx="162" cy="71" r="4" fill="#e6f2ef"/><path d="M164 82l11 18m-21-11 21-8" stroke="#ffe0ba" stroke-width="2.8"/>'),
 outage:group('<path d="M31 64 92 20 153 64V129H43V64Z" fill="#608aa1"/><path d="M50 67H137V124H50Z" fill="#29445e"/><path d="M67 78H90V100H67ZM100 78H123V100H100Z" fill="#a1d3d8"/><path d="M171 25 153 70H177L163 117 205 57H181L195 25Z" fill="'+gold+'"/><path d="M26 65 92 15 159 64" stroke="#bddcdf" stroke-width="5" fill="none"/>'),
 subscription:group('<rect x="53" y="16" width="97" height="118" rx="11" fill="#273b54"/><rect x="60" y="25" width="83" height="96" rx="5" fill="#c2e3e5"/><path d="M75 38H130M75 52H130M75 66H118" stroke="#7a9eac" stroke-width="3"/><rect x="75" y="79" width="52" height="23" rx="4" fill="'+gold+'"/><path d="M84 91H118" stroke="#805d46" stroke-width="3"/><path d="M161 75Q190 59 206 83Q217 103 200 119" fill="none" stroke="'+ice+'" stroke-width="7"/><path d="M200 119 202 100 188 111Z" fill="'+ice+'"/>'),
 daily:group('<rect x="48" y="24" width="118" height="104" rx="5" fill="#d5e4de"/><path d="M48 24H166V50H48Z" fill="'+red+'"/><path d="M70 17V35M144 17V35M64 63H150M64 78H150M64 93H125M83 56V111M105 56V111M127 56V111" stroke="#6f8da2" stroke-width="2.5"/><circle cx="174" cy="104" r="26" fill="'+gold+'"/><path d="M174 87V104L188 110" stroke="#283a50" stroke-width="4" fill="none"/>')
};
export function illustrationSVG(kind){
 if(!graphics[kind])return '';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 148" role="presentation" aria-hidden="true"><defs><linearGradient id="storySky" x2="0" y2="1"><stop stop-color="#284c66"/><stop offset="1" stop-color="#112235"/></linearGradient><pattern id="storyHatch" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 12 12 0" stroke="#b7e7e7" stroke-opacity=".05"/></pattern></defs><rect width="240" height="148" fill="url(#storySky)"/><rect width="240" height="148" fill="url(#storyHatch)"/><path d="M0 137 240 137V148H0Z" fill="#0e2031"/><path d="M12 13H42M12 13V33M228 13H207M228 13V33M12 135H32M228 135H208" stroke="#88c9ce" stroke-width="1.4" fill="none" opacity=".65"/>'+graphics[kind]+'</svg>';
}
export function eligibleIllustration({state,tag,headline,category,source,fact}){
 if(state!=='onair'||!['HEADLINE','SOURCE FACT'].includes(tag)||!headline?.trim()||!source?.trim()||source==='Source desk'||!fact?.trim())return null;
 return illustrationKind({headline,category,source});
}
export function pictureGeometry(stage,caption,slate){
 if(!stage||stage.width<=0||stage.height<=0)return null;
 const clear=Math.max(0,Math.min(stage.height,caption?caption.top-stage.top:stage.height));
 const top=Math.max(12,slate?slate.bottom-stage.top+9:16);
 const available=clear-top-8,width=Math.min(stage.width*.39,Math.max(0,available-18)*240/148,400);
 if(width<83||available<68)return null;
 return {top,width,bottom:Math.max(0,stage.height-clear),visible:clear};
}
export function mountStorybook(scene,broadcast,mount){
 if(!scene||!broadcast||!mount)return;
 const $=id=>document.getElementById(id),tag=$('captionTag'),headline=$('headline'),category=$('storyCategory'),source=$('slateName'),fact=$('facts'),slate=$('sourceSlate'),chyron=broadcast.querySelector('.tv-chyron');
 const card=document.createElement('figure');card.className='anime-storybook';card.hidden=true;card.setAttribute('aria-hidden','true');card.innerHTML='<div class="storybook-art"></div><figcaption><span>ILLUSTRATION</span><b></b></figcaption>';scene.append(card);
 const art=card.querySelector('.storybook-art'),label=card.querySelector('b');
 let loaded=false,pending=false,lastKind='',lastStory='';
 function clear(){scene.classList.remove('has-storybook');card.hidden=true;lastKind='';lastStory='';}
 function update(){
  pending=false;if(!loaded||!scene.isConnected){clear();return;}
  const record={state:broadcast.dataset.editorialState,tag:tag?.textContent,headline:headline?.textContent,category:category?.textContent,source:source?.textContent,fact:fact?.textContent};
  const kind=eligibleIllustration(record);
  if(!kind){clear();return;}
  const rect=pictureGeometry(mount.getBoundingClientRect(),chyron?.getBoundingClientRect(),slate?.getBoundingClientRect());
  if(!rect){clear();return;}
  scene.style.setProperty('--storybook-top',rect.top.toFixed(1)+'px');scene.style.setProperty('--storybook-width',rect.width.toFixed(1)+'px');scene.style.setProperty('--storybook-bottom',rect.bottom.toFixed(1)+'px');scene.style.setProperty('--storybook-visible',rect.visible.toFixed(1)+'px');
  const story=record.headline+'|'+record.source;
  if(kind!==lastKind||story!==lastStory){
   const changing=!card.hidden&&lastStory&&story!==lastStory;art.innerHTML=illustrationSVG(kind);label.textContent=LABELS[kind];lastKind=kind;lastStory=story;
   if(changing&&document.body.dataset.motion!=='paused'&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&card.animate)card.animate([{opacity:.35,transform:'translateY(5px) scale(.96)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});
  }
  card.hidden=false;scene.classList.add('has-storybook');
 }
 function schedule(){if(!pending){pending=true;requestAnimationFrame(update);}}
 const link=document.createElement('link');link.rel='stylesheet';link.href='/mad-tv/anime/storybook.css';link.addEventListener('load',()=>{loaded=true;schedule();},{once:true});link.addEventListener('error',clear,{once:true});document.head.append(link);
 const observer=new MutationObserver(schedule);for(const el of [tag,headline,category,source,fact,slate].filter(Boolean))observer.observe(el,{childList:true,characterData:true,subtree:true});
 observer.observe(broadcast,{attributes:true,attributeFilter:['data-editorial-state','data-camera','data-fullscreen']});
 if(globalThis.ResizeObserver){const ro=new ResizeObserver(schedule);[mount,chyron,slate].filter(Boolean).forEach(el=>ro.observe(el));}
 addEventListener('resize',schedule,{passive:true});schedule();
}
