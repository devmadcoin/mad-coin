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
 <g id="madPetTorsoFill" opacity="0"><path d="M730 1016Q802 1020 857 1008L934 1016Q1014 1046 1085 1090V1201H730Z" fill="#201e29"/><path d="M748 1129 850 1044 898 1058 805 1179 792 1201H748Z" fill="#302d39"/><path d="M801 1185Q839 1129 882 1080L916 1098" fill="none" stroke="#25222d" stroke-width="6"/></g><image href="/mad-tv/anime/mad-anchor.png" width="1309" height="1201" clip-path="url(#madTorso)"/>
 <g id="madArmLeft"><image href="/mad-tv/anime/mad-anchor.png" width="1309" height="1201" clip-path="url(#madForeLeft)"/></g>
 <g id="madArmRight"><image href="/mad-tv/anime/mad-anchor.png" width="1309" height="1201" clip-path="url(#madForeRight)"/></g><g id="madPetSleeve" opacity="0" stroke="#100e17" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
 <path id="madPetSleeveMain" d="M1150 977Q1140 930 1170 833L1216 827Q1248 897 1268 957L1253 1052Q1198 1051 1150 977Z" fill="#2c2a35"/>
 <path id="madPetSleeveShade" d="M1161 952Q1160 898 1185 840L1205 840Q1184 900 1200 1012L1156 984Z" fill="#46434e" stroke="none"/>
 <path id="madPetCuff" d="M1164 817 1215 814 1224 835Q1190 850 1164 839Z" fill="#f1ecf7"/>
</g>
<g id="madStandbyCat" opacity="0" stroke="#111019" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">
 <!-- An original tuxedo-cat drawing; white chest, front paws and tall black ears. -->
 <g id="madCatTail" transform="rotate(0 1215 1145)">
  <path d="M1216 1150Q1270 1190 1287 1140Q1292 1117 1270 1108Q1249 1104 1250 1080" fill="none" stroke="#100e16" stroke-width="33"/>
  <path d="M1216 1150Q1270 1190 1287 1140Q1292 1117 1270 1108Q1249 1104 1250 1080" fill="none" stroke="#33303b" stroke-width="20"/>
 </g>
 <path d="M1017 1157Q1000 1065 1042 1004Q1087 957 1163 972Q1240 979 1260 1066Q1275 1125 1244 1172Q1201 1196 1066 1194Q1028 1197 1017 1157Z" fill="#1f1d27"/>
 <path d="M1153 989Q1220 987 1243 1036Q1267 1113 1224 1163Q1250 1097 1211 1039Q1181 1010 1153 989Z" fill="#383540" stroke="none"/>
 <path d="M1050 1008Q1094 989 1135 1002Q1176 1036 1174 1089Q1161 1125 1171 1188L1036 1189Q1028 1139 1033 1090Q1032 1043 1050 1008Z" fill="#f6f2e9"/>
 <path d="M1052 1030Q1071 1009 1092 1011Q1067 1054 1068 1101L1053 1141Q1037 1091 1052 1030Z" fill="#fffdf5" stroke="none"/>
 <path d="M1100 1052Q1113 1084 1117 1131L1117 1175M1163 1065Q1147 1115 1153 1173" fill="none" stroke="#c8c6ce" stroke-width="5"/>
 <path d="M1055 1130Q1041 1162 1048 1186Q1072 1198 1111 1189L1114 1131" fill="#fdf9ef"/>
 <path d="M1127 1135Q1117 1162 1125 1188Q1153 1200 1186 1187L1179 1135" fill="#f7f2e9"/>
 <path d="M1069 1186l1-10m19 12v-10m50 11 1-10m20 9v-10" stroke="#bab5bd" stroke-width="3.7" fill="none"/>
 <path d="M1208 1178Q1213 1152 1236 1156Q1254 1163 1241 1184Z" fill="#f5f0e8"/>
 <g id="madCatHead">
  <g id="madCatEarL"><path d="M1000 860Q975 812 979 735Q1015 756 1056 829Z" fill="#201e28"/><path d="M993 761Q1002 800 1034 832L1007 841Q989 807 993 761Z" fill="#9b6678" stroke="none"/><path d="M986 747 1008 772" stroke="#4d4855" stroke-width="5" fill="none"/></g>
  <g id="madCatEarR"><path d="M1152 832Q1184 770 1220 737Q1228 793 1200 862Z" fill="#201e28"/><path d="M1208 764Q1192 789 1171 831L1197 841Q1214 804 1208 764Z" fill="#9b6678" stroke="none"/><path d="M1217 750 1206 776" stroke="#4d4855" stroke-width="5" fill="none"/></g>
  <!-- Crown and eye patches stay black; the narrow blaze widens toward the muzzle. -->
  <path d="M989 865Q998 832 1044 817Q1100 797 1155 817Q1198 830 1213 873Q1231 916 1203 962Q1174 1005 1102 1016Q1034 1013 998 976Q966 941 989 865Z" fill="#22202a"/>
  <path d="M1005 852Q1030 830 1065 827L1047 855Q1018 861 996 888Z" fill="#3c3844" stroke="none"/>
  <path d="M1093 817Q1084 850 1087 877Q1088 906 1068 921Q1040 936 1000 936Q1009 985 1050 1004Q1102 1021 1156 1004Q1200 984 1210 938Q1165 938 1140 921Q1117 905 1116 877Q1115 848 1109 815Q1100 810 1093 817Z" fill="#f7f3e9" stroke="none"/>
  <path d="M1102 823Q1099 866 1099 901Q1097 924 1082 933Q1100 948 1130 931Q1113 916 1110 895Z" fill="#fffdf8" stroke="none"/>
  <g id="madCatEyes" stroke-width="5">
   <path d="M1013 886Q1036 862 1066 882Q1068 910 1042 915Q1016 916 1013 886Z" fill="#96ab70"/>
   <path d="M1137 882Q1165 860 1188 883Q1186 913 1162 916Q1137 914 1137 882Z" fill="#96ab70"/>
   <ellipse cx="1043" cy="892" rx="11" ry="17" fill="#1a2524" stroke="none"/><ellipse cx="1161" cy="892" rx="11" ry="17" fill="#1a2524" stroke="none"/>
   <circle cx="1039" cy="886" r="4.5" fill="#fff9e5" stroke="none"/><circle cx="1157" cy="886" r="4.5" fill="#fff9e5" stroke="none"/>
   <path d="M1015 889Q1038 867 1065 886M1138 884Q1165 865 1186 887" fill="none" stroke="#0f1017" stroke-width="4.5"/>
  </g>
  <g id="madCatClosed" opacity="0" fill="none" stroke="#090910" stroke-width="5"><path d="M1016 894Q1040 912 1064 894M1139 894Q1163 912 1186 894"/></g>
  <path d="M1086 936Q1103 929 1120 936L1103 951Z" fill="#e9a1a6" stroke="#9b626c" stroke-width="4"/>
  <!-- Closed little smile: no tongue. -->
  <path d="M1103 951v8m0 0q-13 11-27 3m27-3q13 11 27 3" stroke="#584450" stroke-width="4" fill="none"/>
  <path d="M1048 948 1015 943m33 16-40 4m47 6-36 12m139-33 33-5m-33 16 40 4m-47 6 36 12" stroke="#b7b2bf" stroke-width="3" fill="none"/>
  <path d="M1068 998Q1100 1010 1137 998" stroke="#dad3d9" stroke-width="4" fill="none"/>
 </g>
</g>
<g id="madPetHand" opacity="0" transform="translate(1190 803) scale(1.24)" stroke="#10080d" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
 <!-- Wrist to fingertips, palm faces downward and touches the crown above the eyes. -->
 <path d="M13 -12 33 -8 36 15 15 20Z" fill="#e8e3ef" stroke-width="5"/>
 <path d="M19 5Q13 -13 -3 -15Q-29 -17 -48 -7L-87 8Q-103 14 -97 24Q-92 33 -79 29L-57 20Q-72 34 -61 39Q-53 45 -41 34L-19 19Q-7 26 7 20Q21 16 19 5Z" fill="#ff332e"/>
 <path d="M-96 24Q-83 22 -65 14L-46 4Q-55 14 -61 21L-41 34Q-53 43 -61 39Q-72 34 -57 20L-79 29Q-92 33 -96 24Z" fill="#b7171e" stroke="none"/>
 <path d="M-71 21 -37 6M-46 26 -20 10M-95 18q7-5 15-8" stroke="#8b1018" stroke-width="4" fill="none"/>
 <path d="M-65 6Q-35 -10 -11 -7" stroke="#ff7770" stroke-width="4" fill="none"/>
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
const cat=scene.querySelector('#madStandbyCat'),catTail=scene.querySelector('#madCatTail'),catHead=scene.querySelector('#madCatHead'),catEyes=scene.querySelector('#madCatEyes'),catClosed=scene.querySelector('#madCatClosed'),catEarL=scene.querySelector('#madCatEarL'),catEarR=scene.querySelector('#madCatEarR'),petTorso=scene.querySelector('#madPetTorsoFill'),petSleeve=scene.querySelector('#madPetSleeve'),petSleeveMain=scene.querySelector('#madPetSleeveMain'),petSleeveShade=scene.querySelector('#madPetSleeveShade'),petCuff=scene.querySelector('#madPetCuff'),petHand=scene.querySelector('#madPetHand');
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
function petPose(now,disabled){
 const phase=disabled?0:now%6100;
 // Two smooth crown strokes then rest; always keep fingertips above the eyes.
 const stroke=phase<2200?Math.sin(phase/2200*Math.PI)**2:0;
 const x=1193-32*stroke,y=794+5*stroke;
 return {x,y,stroke,tail:disabled?0:4*Math.sin(now/1050),ear:disabled?0:1.6*Math.sin(now/810),blink:!disabled&&now%4700<185};
}
function standbyPose(now,disabled){
 const p=petPose(now,disabled),x=p.x,y=p.y;
 scene.classList.remove('is-gesture','is-impact');scene.classList.add('is-standby');scene.dataset.gesture='standby-cat';gestureGeometry();
 cat.setAttribute('opacity','1');petTorso.setAttribute('opacity','1');petSleeve.setAttribute('opacity','1');petHand.setAttribute('opacity','1');armRig.setAttribute('opacity','1');img.style.opacity='0';
 armLeft.setAttribute('transform','rotate(0 165 990)');armRight.setAttribute('opacity','0');
 // Connected sleeve is anchored to the original shoulder/elbow; cuff follows the wrist.
 petSleeveMain.setAttribute('d','M1150 977Q1140 930 '+(x-29).toFixed(1)+' '+(y+24).toFixed(1)+'L'+(x+25).toFixed(1)+' '+(y+19).toFixed(1)+'Q1248 897 1268 957L1253 1052Q1198 1051 1150 977Z');
 petSleeveShade.setAttribute('d','M1161 952Q1160 898 '+(x-8).toFixed(1)+' '+(y+28).toFixed(1)+'L'+(x+12).toFixed(1)+' '+(y+30).toFixed(1)+'Q1184 900 1200 1012L1156 984Z');
 petCuff.setAttribute('d','M'+(x-26).toFixed(1)+' '+(y+8).toFixed(1)+' '+(x+24).toFixed(1)+' '+(y+5).toFixed(1)+' '+(x+32).toFixed(1)+' '+(y+26).toFixed(1)+'Q'+x.toFixed(1)+' '+(y+41).toFixed(1)+' '+(x-26).toFixed(1)+' '+(y+30).toFixed(1)+'Z');
 petHand.setAttribute('transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+') rotate('+(-2*p.stroke).toFixed(2)+') scale(1.24)');
 catTail.setAttribute('transform','rotate('+p.tail.toFixed(2)+' 1215 1145)');
 catHead.setAttribute('transform','rotate('+(-1.7*p.stroke).toFixed(2)+' 1102 1007)');
 catEarL.setAttribute('transform','rotate('+p.ear.toFixed(2)+' 1024 843)');catEarR.setAttribute('transform','rotate('+(-p.ear*.7).toFixed(2)+' 1177 843)');
 catEyes.setAttribute('opacity',p.blink?'0':'1');catClosed.setAttribute('opacity',p.blink?'1':'0');
 activeGesture=null;activeCue=null;activeTag=null;gestureAt=-Infinity;blinkRig.setAttribute('opacity','0');brows.setAttribute('opacity','0');
}
function pose(now,editorial,speaking,energy,disabled,v){
 if(broadcast.dataset.editorialState==='standby'){standbyPose(now,disabled);return;}
 scene.classList.remove('is-standby');cat.setAttribute('opacity','0');petTorso.setAttribute('opacity','0');petSleeve.setAttribute('opacity','0');petHand.setAttribute('opacity','0');armRight.setAttribute('opacity','1');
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
