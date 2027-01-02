import {visualFrame} from './visual-audio.mjs';
import {MOUTH_SHAPES} from './viseme.mjs';
import {chooseGesture,gesturePose} from './gesture-plan.mjs';
import {mountStorybook} from './storybook.mjs';
// Original 2D MAD anime illustration, derived from owner's supplied visual references.
// All set graphics are decorative. Actual news and audio remain in app.js and neural modules.
const mount=document.getElementById('studioArt'),broadcast=document.getElementById('broadcast'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
if(!mount||!broadcast)throw Error('Studio mount unavailable');
const scene=document.createElement('div');scene.className='anime-world';scene.setAttribute('aria-hidden','true');
scene.innerHTML=`<div class="anime-backdrop"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 520" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="aWall" x2="0" y2="1"><stop stop-color="#223c48"/><stop offset="1" stop-color="#091525"/></linearGradient><linearGradient id="aPanel" x2="1" y2="1"><stop stop-color="#284759"/><stop offset=".7" stop-color="#102d40"/><stop offset="1" stop-color="#091927"/></linearGradient><radialGradient id="aLight"><stop stop-color="#8bcad4" stop-opacity=".31"/><stop offset="1" stop-color="#4a9db7" stop-opacity="0"/></radialGradient><pattern id="aGrid" width="23" height="23" patternUnits="userSpaceOnUse"><path d="M23 0H0V23" stroke="#a2cbda" stroke-opacity=".07" stroke-width=".8" fill="none"/></pattern></defs><path d="M0 0h900v520H0z" fill="url(#aWall)"/><ellipse cx="450" cy="198" rx="358" ry="290" fill="url(#aLight)"/><path d="M0 0h900l-116 102H116Z" fill="#101e2a" stroke="#7799a4" stroke-width="2"/><path d="M115 102h669l-35-24H151Z" fill="#04121d" stroke="#314b5c" stroke-width="3"/><path d="M164 79h571" stroke="#92dbea" stroke-width="3"/><path d="M0 38 116 102v318L0 508Z" fill="#0b1b28" stroke="#1d394a" stroke-width="3"/><path d="M900 38 784 102v318l116 88Z" fill="#0b1b28" stroke="#1d394a" stroke-width="3"/><path d="M118 103h664v316H118z" fill="url(#aPanel)" stroke="#76aec2" stroke-opacity=".35" stroke-width="2.5"/><rect x="126" y="112" width="648" height="299" fill="url(#aGrid)"/><path d="M158 115h584M158 408h584" stroke="#61a5bb" stroke-opacity=".35" stroke-width="3"/><path d="M285 116v292M615 116v292" stroke="#789eb3" stroke-opacity=".2" stroke-width="2"/><g fill="none" stroke="#9bbfd1" stroke-opacity=".27"><circle cx="450" cy="257" r="137" stroke-width="1.2"/><ellipse cx="450" cy="257" rx="94" ry="137"/><ellipse cx="450" cy="257" rx="39" ry="137"/><ellipse cx="450" cy="257" rx="137" ry="49"/><ellipse cx="450" cy="257" rx="137" ry="96"/><path d="M313 257h274M450 120v274" stroke-dasharray="4 8"/><circle cx="450" cy="257" r="154" stroke-dasharray="6 7"/></g><g><path d="M25 119 104 139v215l-79 33z" fill="#132d40" stroke="#1b5372" stroke-width="5"/><path d="M38 134 91 150v191l-53 27z" fill="#0b2032" stroke="#92c9d9" stroke-opacity=".25"/><path d="M46 159 83 169m-37 14 37 10m-37 108 37-12m-37 36 37-15" stroke="#74c0d6" stroke-width="2" stroke-opacity=".38"/><path d="M875 119 796 139v215l79 33z" fill="#132d40" stroke="#1b5372" stroke-width="5"/><path d="M862 134 809 150v191l53 27z" fill="#0b2032" stroke="#92c9d9" stroke-opacity=".25"/><path d="M854 159 817 169m37 14-37 10m37 108-37-12m37 36-37-15" stroke="#74c0d6" stroke-width="2" stroke-opacity=".38"/></g><path d="M0 507 117 419h666l117 88v13H0Z" fill="#142638" stroke="#457086" stroke-width="2"/><path d="M193 520 320 419m387 101L580 419M68 474h764" stroke="#83d0e6" stroke-opacity=".16" stroke-width="1.2"/><path d="M114 120v286M786 120v286" stroke="#8ed5e3" stroke-width="5" stroke-opacity=".7"/><path d="M122 120v286M778 120v286" stroke="#4b92af" stroke-width="1.5" stroke-opacity=".5"/><path d="M142 125h102m412 0h102M142 395h102m412 0h102" stroke="#e65259" stroke-width="2.5" stroke-opacity=".86"/></svg></div><div class="anime-halo"></div><div class="anime-sign">MAD<span>TV</span><small>THE NEWSROOM</small></div><div class="anime-side-label left">SOURCE DESK<small>VERIFIED REPORTS</small></div><div class="anime-side-label right">MAD EDITORIAL<small>ORIGINAL OPINION</small></div><div class="anime-reaction-lines"></div><div class="anime-host"><img src="/mad-tv/anime/mad-anchor.png" alt="" decoding="async"><svg class="anime-acting" viewBox="0 0 1309 1201" preserveAspectRatio="xMidYMid meet">
<defs>
 <clipPath id="madForeLeft"><path d="M0 965 153 961 300 1031 554 1045 563 1201H0Z"/></clipPath>
 <clipPath id="madForeRight"><path d="M1309 965 1156 961 1009 1031 755 1045 746 1201H1309Z"/></clipPath>
 <clipPath id="madTorso"><path d="M0 0H1309V965L1156 961 1009 1031 755 1045 746 1201H563L554 1045 300 1031 153 961 0 965Z"/></clipPath>
 <clipPath id="madLeftEye"><path d="M453 303Q543 302 615 369Q593 393 510 387Q452 379 453 303Z"/></clipPath>
 <clipPath id="madRightEye"><path d="M690 369Q755 302 845 302Q851 374 797 387Q715 391 690 369Z"/></clipPath>
 <linearGradient id="madLid" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#681115"/><stop offset=".74" stop-color="#8c1316"/><stop offset="1" stop-color="#631013"/></linearGradient>
 <linearGradient id="madBrowSkin" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#681113"/><stop offset="1" stop-color="#751015"/></linearGradient>
</defs>
<g id="madArmRig" opacity="0"><path d="M135 930Q277 965 348 1061L563 1081V1196H214Q142 1138 135 930Z M1174 930Q1032 965 961 1061L746 1081V1196H1095Q1167 1138 1174 930Z" fill="#25232e" stroke="#17151d" stroke-width="7"/>
 <image href="/mad-tv/anime/mad-anchor.png" width="1309" height="1201" clip-path="url(#madTorso)"/>
 <g id="madArmLeft"><image href="/mad-tv/anime/mad-anchor.png" width="1309" height="1201" clip-path="url(#madForeLeft)"/></g>
 <g id="madArmRight"><image href="/mad-tv/anime/mad-anchor.png" width="1309" height="1201" clip-path="url(#madForeRight)"/></g><g id="madStandbyCat" opacity="0" transform="translate(100 -39)" stroke="#0a080e" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">
 <g id="madCatTail" transform="rotate(0 1105 1158)"><path d="M1088 1155Q1166 1165 1178 1112Q1186 1083 1161 1086" fill="none" stroke="#09080d" stroke-width="36"/><path d="M1088 1155Q1166 1165 1178 1112Q1186 1083 1161 1086" fill="none" stroke="#494551" stroke-width="23"/></g>
 <path d="M935 1156Q932 1085 982 1074Q1045 1021 1092 1082Q1128 1114 1118 1169Q1084 1190 981 1187Q940 1182 935 1156Z" fill="#393743"/>
 <path d="M976 1101Q1011 1080 1034 1089Q989 1120 1001 1163L966 1173Q946 1133 976 1101Z" fill="#53505e" stroke="none"/>
 <path d="M1020 1185Q1008 1153 1037 1152Q1060 1156 1062 1186M1078 1186Q1071 1154 1092 1158" fill="#4c4854"/>
 <g id="madCatHead">
  <path d="M865 1059 858 1003 909 1027Q944 1016 974 1035L1016 1008 1004 1074Q1021 1111 982 1135Q945 1150 900 1133Q860 1118 865 1059Z" fill="#46424e"/>
  <path d="M872 1019 882 1056 902 1043Z M1001 1026 977 1044 995 1059Z" fill="#a06276" stroke="none"/>
  <path d="M871 1086Q896 1129 936 1136Q901 1120 899 1091Z" fill="#5a5564" stroke="none"/>
  <g id="madCatEyes" fill="#f9ce80" stroke-width="5"><path d="M886 1083Q905 1070 923 1083Q906 1098 886 1083Z"/><path d="M949 1083Q968 1069 988 1082Q969 1097 949 1083Z"/><path d="M906 1079v9M969 1078v9" stroke="#0b090e" stroke-width="5"/></g>
  <g id="madCatClosed" opacity="0" fill="none" stroke-width="5"><path d="M888 1085Q905 1095 921 1085M950 1085Q969 1095 986 1084"/></g>
  <path d="M929 1098 943 1098 936 1105Z" fill="#e8a8aa" stroke-width="4"/>
  <path d="M936 1105q-6 9-14 4m14-4q6 9 14 4M876 1100l-16-3m17 13-18 3m125-13 16-5m-18 14 17 3" fill="none" stroke-width="3"/>
  <path d="M900 1137Q941 1151 981 1137" stroke="#ed4a4b" stroke-width="11" fill="none"/><circle cx="944" cy="1145" r="5" fill="#ffd489" stroke-width="2"/>
 </g>
</g>

</g>
<g id="madBrows" opacity="0">
 <path d="M420 253Q472 250 523 254Q565 267 636 316L648 310 646 337Q634 355 614 343Q530 293 431 298Q411 290 413 274Z" fill="url(#madBrowSkin)"/>
 <path d="M664 310Q679 316 684 313Q746 252 781 250L862 242Q889 249 882 271L873 292Q787 280 694 339Q675 353 666 337Z" fill="url(#madBrowSkin)"/>
 <path id="madBrowLeft" d="M434 276Q491 273 522 277Q548 284 621 329" fill="none" stroke="#080609" stroke-width="31" stroke-linecap="round" stroke-linejoin="round"/>
 <path id="madBrowRight" d="M681 327Q745 278 779 274L860 266" fill="none" stroke="#080609" stroke-width="31" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<g id="madBlink" opacity="0">
 <g clip-path="url(#madLeftEye)"><path id="madLidLeft" fill="url(#madLid)" stroke="#12080d" stroke-width="7" stroke-linejoin="round"/></g>
 <g clip-path="url(#madRightEye)"><path id="madLidRight" fill="url(#madLid)" stroke="#12080d" stroke-width="7" stroke-linejoin="round"/></g>
</g>
</svg><svg class="anime-mouth" viewBox="0 0 1309 1201" preserveAspectRatio="xMidYMid meet"><g id="animeMouth" opacity="0"><path id="animeMouthSkin" d="M565 470Q650 460 740 470V515H565Z" fill="#fd2b22" stroke="none" opacity="0"/><path id="animeJaw" d="M576 500Q650 457 729 500Q650 528 576 500Z" fill="#260811" stroke="#100910" stroke-width="8" stroke-linejoin="round"/><path id="animeTeeth" d="M590 496Q651 469 715 496Q650 509 590 496Z" fill="#fff3e4" stroke="#160911" stroke-width="3"/><path id="animeTongue" d="M620 518Q650 509 680 518Q650 527 620 518Z" fill="#a9373c"/></g></svg></div><div class="anime-foreground"></div><div class="anime-impact" aria-hidden="true"></div><div class="anime-desk-mark">MAD<span>TV</span></div>`;
mount.classList.add('has-anime');mount.append(scene);mountStorybook(scene,broadcast,mount);
const img=scene.querySelector('img'),host=scene.querySelector('.anime-host'),mouth=scene.querySelector('#animeMouth'),jaw=scene.querySelector('#animeJaw'),teeth=scene.querySelector('#animeTeeth'),tongue=scene.querySelector('#animeTongue'),mouthSkin=scene.querySelector('#animeMouthSkin');
function ready(){scene.classList.add('is-ready');document.body.dataset.studio2d='ready'}
function fail(){scene.remove();mount.classList.remove('has-anime');document.body.dataset.studio2d='unavailable'}
if(img.complete){if(img.naturalWidth)ready();else fail()}else{img.addEventListener('load',ready,{once:true});img.addEventListener('error',fail,{once:true})}
const acting=scene.querySelector('.anime-acting'),armRig=scene.querySelector('#madArmRig'),armLeft=scene.querySelector('#madArmLeft'),armRight=scene.querySelector('#madArmRight'),brows=scene.querySelector('#madBrows'),browLeft=scene.querySelector('#madBrowLeft'),browRight=scene.querySelector('#madBrowRight'),blinkRig=scene.querySelector('#madBlink'),lidLeft=scene.querySelector('#madLidLeft'),lidRight=scene.querySelector('#madLidRight');
const cat=scene.querySelector('#madStandbyCat'),catTail=scene.querySelector('#madCatTail'),catHead=scene.querySelector('#madCatHead'),catEyes=scene.querySelector('#madCatEyes'),catClosed=scene.querySelector('#madCatClosed');
const captionTag=document.getElementById('captionTag'),captionText=document.getElementById('captionText'),chyron=broadcast.querySelector('.tv-chyron');
function gestureGeometry(){const a=mount.getBoundingClientRect(),c=chyron?.getBoundingClientRect();const visible=Math.max(0,Math.min(a.height,c?c.top-a.top:a.height));const bottom=Math.max(0,a.height-visible);scene.style.setProperty('--acting-bottom',bottom.toFixed(1)+'px');scene.style.setProperty('--acting-visible',visible.toFixed(1)+'px');return visible;}
let nextBlink=0,blinkStart=-Infinity,gestureAt=-Infinity,activeGesture=null,activeCue=null,activeTag=null,lastGesture=-Infinity,lastGestureTag='',storySignature='',factCount=0,takeCount=0;
const seenGestures=new Set(),clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const ease=t=>t*t*(3-2*t);
function chooseCurrentGesture(v,now,speaking,energy){
 const tag=captionTag?.textContent||'',caption=captionText?.textContent||'',headline=document.getElementById('headline')?.textContent||'',story=document.getElementById('storyNumber')?.textContent||'';
 const signature=headline+'|'+story;
 if(storySignature!==signature){storySignature=signature;factCount=0;takeCount=0;seenGestures.clear();activeGesture=null;}
 if(!speaking||!v?.available||energy<.09||!v?.cueKey||!Number.isFinite(v.currentTime)||v.currentTime>1.55||seenGestures.has(v.cueKey))return null;
 const context=[caption,headline,document.getElementById('editorial')?.textContent,document.getElementById('storyCategory')?.textContent].filter(Boolean).join(' ');
 const kind=chooseGesture({tag,caption,context});
 if(!kind||(tag==='SOURCE FACT'&&factCount>=1)||(tag==='MAD TAKE'&&takeCount>=2))return null;
 // Different segments retain a short breathing gap; within a take gesture only every five seconds.
 if(now-lastGesture<(tag===lastGestureTag?5000:2100))return null;
 if(tag==='SOURCE FACT')factCount++;else takeCount++;
 seenGestures.add(v.cueKey);lastGesture=now;lastGestureTag=tag;return kind;
}
function standbyPose(now,disabled){
 const phase=disabled?0:now%5800,stroke=phase<1350?Math.sin(phase/1350*Math.PI):0;
 scene.classList.remove('is-gesture','is-impact');scene.classList.add('is-standby');scene.dataset.gesture='standby-cat';gestureGeometry();
 cat.setAttribute('opacity','1');armRig.setAttribute('opacity','1');img.style.opacity='0';
 armLeft.setAttribute('transform','rotate(0 165 990)');
 // The existing right sleeve and red hand gently lower toward the cat, not a slam.
 armRight.setAttribute('transform','rotate('+(20+9*stroke).toFixed(2)+' 1144 990)');
 catTail.setAttribute('transform','rotate('+(disabled?0:3*Math.sin(now/850)).toFixed(2)+' 1105 1158)');
 catHead.setAttribute('transform','rotate('+(disabled?0:-2*stroke).toFixed(2)+' 940 1100)');
 const shut=!disabled&&now%4100<140;catEyes.setAttribute('opacity',shut?'0':'1');catClosed.setAttribute('opacity',shut?'1':'0');
 activeGesture=null;activeCue=null;activeTag=null;gestureAt=-Infinity;blinkRig.setAttribute('opacity','0');brows.setAttribute('opacity','0');
}
function pose(now,editorial,speaking,energy,disabled,v){
 if(broadcast.dataset.editorialState==='standby'){standbyPose(now,disabled);return;}
 scene.classList.remove('is-standby');cat.setAttribute('opacity','0');
 if(broadcast.dataset.editorialState&&broadcast.dataset.editorialState!=='onair')speaking=false;
 if(disabled){
  blinkRig.setAttribute('opacity','0');brows.setAttribute('opacity','0');armRig.setAttribute('opacity','0');img.style.opacity='1';scene.classList.remove('is-impact','is-gesture');gestureAt=-Infinity;activeGesture=null;activeCue=null;nextBlink=now+1500;blinkStart=-Infinity;return;
 }
 if(!nextBlink)nextBlink=now+1800;
 if(now>=nextBlink){blinkStart=now;nextBlink=now+3300+Math.random()*2100;}
 const dt=now-blinkStart, blink=dt<220?(dt<95?ease(clamp(dt/95,0,1)):ease(clamp((220-dt)/125,0,1))):0;
 blinkRig.setAttribute('opacity',blink>.015?'1':'0');
 if(blink>.015){
   lidLeft.setAttribute('d','M446 295H622V'+(308+104*blink).toFixed(1)+'Q552 '+(320+88*blink).toFixed(1)+' 446 '+(305+111*blink).toFixed(1)+'Z');
   lidRight.setAttribute('d','M683 295H852V'+(305+111*blink).toFixed(1)+'Q751 '+(320+88*blink).toFixed(1)+' 683 '+(308+104*blink).toFixed(1)+'Z');
 }
 const useBrow=editorial&&speaking&&energy>.17;
 brows.setAttribute('opacity',useBrow?'1':'0');
 if(useBrow){
  const amount=2+energy*9; browLeft.setAttribute('transform','rotate('+(-amount*.45).toFixed(1)+' 620 328) translate(0 '+(-amount).toFixed(1)+')');
  browRight.setAttribute('transform','rotate('+(amount*.25).toFixed(1)+' 681 327) translate(0 '+(-amount*.5).toFixed(1)+')');
 }
 const tag=captionTag?.textContent||'',identity=(document.getElementById('headline')?.textContent||'')+'|'+(document.getElementById('storyNumber')?.textContent||'');
 if(storySignature!==identity&&activeGesture){activeGesture=null;gestureAt=-Infinity;}
 if(!speaking||!v?.cueKey||(activeGesture&&activeTag!==tag)){activeGesture=null;gestureAt=-Infinity;}
 if(!activeGesture){const next=chooseCurrentGesture(v,now,speaking,energy);if(next){activeGesture=next;activeCue=v.cueKey;activeTag=tag;gestureAt=now;}}
 const g=gesturePose(activeGesture,now-gestureAt),gesture=!!(speaking&&g.active);
 if(!gesture&&activeGesture){activeGesture=null;activeCue=null;}
 if(gesture)gestureGeometry();
 scene.classList.toggle('is-gesture',gesture);
 scene.dataset.gesture=gesture?activeGesture:'rest';
 const moving=gesture&&g.moving;
 armRig.setAttribute('opacity',moving?'1':'0');img.style.opacity=moving?'0':'1';
 if(moving){armLeft.setAttribute('transform','rotate('+g.left.toFixed(2)+' 165 990)');armRight.setAttribute('transform','rotate('+g.right.toFixed(2)+' 1144 990)');}
 scene.classList.toggle('is-impact',gesture&&g.impact);
}
let last=0,opened=0,lean=0,shift=0;function frame(now){requestAnimationFrame(frame);if(now-last<33||document.hidden||document.body.dataset.studio2d!=='ready')return;last=now;const paused=document.body.dataset.motion==='paused',still=reduce.matches,angry=broadcast.dataset.camera==='reaction',v=visualFrame(),speaking=document.body.dataset.speaking==='true'&&!paused,energy=speaking&&v.available?v.open:0;
 if(paused||still){opened=0;lean=0;shift=0;}else{opened+=(energy-opened)*.68;const targetLean=angry?-.8-.9*energy:.25*Math.sin(now/1100);lean+=(targetLean-lean)*.18;shift+=((speaking&&v.available?-1.6*energy:1.1*Math.sin(now/1500))-shift)*.18;}
 pose(now,angry&&captionTag?.textContent==='MAD TAKE',speaking&&v.playing,energy,paused||still,v);
 host.style.setProperty('--shift',shift.toFixed(2)+'px');host.style.setProperty('--lean',lean.toFixed(2)+'deg');
 if(broadcast.dataset.editorialState==='standby'||!speaking||still||paused||!v.available){mouth.setAttribute('opacity','0');return;}
 if(v.viseme&&MOUTH_SHAPES[v.viseme]){
  if(v.viseme==='X'){mouth.setAttribute('opacity','0');return;}
  const shape=MOUTH_SHAPES[v.viseme];mouth.setAttribute('opacity','1');mouthSkin.setAttribute('opacity','1');
  jaw.setAttribute('d',shape.jaw);teeth.setAttribute('d',shape.teeth);tongue.setAttribute('d',shape.tongue);
  teeth.setAttribute('opacity',shape.teeth?'1':'0');tongue.setAttribute('opacity',shape.tongue?'1':'0');return;
 }
 mouthSkin.setAttribute('opacity','0');teeth.setAttribute('opacity','1');
 if(opened<.13){mouth.setAttribute('opacity','0');return;}mouth.setAttribute('opacity','1');const low=503+opened*43,inner=499+opened*9;
 jaw.setAttribute('d','M576 500Q650 457 729 500Q650 '+low.toFixed(1)+' 576 500Z');teeth.setAttribute('d','M590 496Q651 469 715 496Q650 '+inner.toFixed(1)+' 590 496Z');tongue.setAttribute('d','M620 '+(low-12).toFixed(1)+'Q650 '+(low-18).toFixed(1)+' 680 '+(low-12).toFixed(1)+'Q650 '+(low-6).toFixed(1)+' 620 '+(low-12).toFixed(1)+'Z');
 tongue.setAttribute('opacity',opened>.45?'1':'0');
}requestAnimationFrame(frame);
