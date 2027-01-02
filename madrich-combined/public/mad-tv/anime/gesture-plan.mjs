// Purposeful cue-bound acting. No gestures are selected by random timers.
const harm=/\b(death|dead|kill|injur|crash|fire|danger|safety|medical|health|emergency|victim|fraud|scam|harm|attack|weapon|disaster|police|war|evacuat|security|exploit|breach|privacy|data loss|child|children|abuse)\w*\b/i;
const ordinary=/\b(delay|delays|delayed|outage|downtime|status page|service|app|platform|loading|waiting|queue|reliability|latency|cloud storage|cloudflare|claude|checkout|payment|subscription|cancel|refund|customer|provider|update|speed|feature|fix|resolved)\w*\b/i;
const aggressionUnsafe=/\b(risk|bank|money|financial|FAA|flight|airline|airport|weather|payment|checkout|billing|purchase|refund)\w*\b/i;
export function chooseGesture({tag,caption,context}){
 if(typeof caption!=='string'||typeof context!=='string'||harm.test(context)||!ordinary.test(context))return null;
 if(tag==='SOURCE FACT'){
   if(/\b(reports?|reported|according to|status|provider|resolved|updated|listed|states?)\b/i.test(caption))return 'present';
   return null;
 }
 if(tag!=='MAD TAKE')return null;
 if(!aggressionUnsafe.test(context)&&/\b(now, my take|my take)\b/i.test(caption))return 'slam';
 if(/\b(why|how|seriously|really|come on|can we please|what|guessing)\b/i.test(caption))return 'question';
 if(/\b(good|great|fixed|resolved|dependable|boring|at least|fair|please|check|make|want)\b/i.test(caption))return 'settle';
 return null;
}
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v)), ease=t=>t*t*(3-2*t);
const definitions=Object.freeze({
 // Lower intensity one-handed presentation; no impact.
 present:{duration:1250,start:240,peak:520,hold:780,land:1050,left:16,right:0},
 // Asymmetric lift: inquisitive emphasis rather than striking the desk.
 question:{duration:1500,start:260,peak:700,hold:925,land:1290,left:25,right:11},
 // Opposite hand, small deliberate downbeat; no impact.
 settle:{duration:1260,start:240,peak:520,hold:680,land:1080,left:0,right:19},
 slam:{duration:1500,start:290,peak:740,hold:925,land:1110,left:34,right:34}
});
export function gesturePose(kind,t){
 const d=definitions[kind];if(!d||t<0||t>=d.duration)return {active:false,moving:false,left:0,right:0,impact:false};
 let lift=0;if(t>=d.start&&t<d.peak)lift=ease(clamp((t-d.start)/(d.peak-d.start),0,1));else if(t>=d.peak&&t<d.hold)lift=1;else if(t>=d.hold&&t<d.land)lift=1-ease(clamp((t-d.hold)/(d.land-d.hold),0,1));else if(kind==='slam'&&t>=d.land&&t<1320)lift=.055*Math.sin((t-d.land)/210*Math.PI)*Math.exp(-(t-d.land)/85);
 return {active:true,moving:t>=d.start&&(t<d.land||(kind==='slam'&&t<1320)),left:-d.left*lift,right:d.right*lift,impact:kind==='slam'&&t>=1095&&t<1290};
}
