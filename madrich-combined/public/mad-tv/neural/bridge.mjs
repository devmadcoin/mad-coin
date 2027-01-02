import {planFor} from './contracts.mjs';
import {CachedNarrator} from './player.mjs';
// Narrow adapter to existing MAD TV source/caption state. It never contacts a synthesizer.
export class NarrationBridge {
 constructor({profile,currentStory,scriptCues,caption,finished=()=>{},state=()=>{},player}) {
  this.profile=profile;this.currentStory=currentStory;this.scriptCues=scriptCues;this.caption=caption;this.finished=finished;this.state=state;this.player=player||new CachedNarrator();this.generation=0;this.plan=null;this.fingerprint=null;
 }
 fingerprintOf(s){return s?JSON.stringify([s.id,s.sourceId,s.sourceUrl,s.topic,s.title,s.fact,s.editorial,s.frustration?.status]):null;}
 async prepare(){
  const g=++this.generation,s=this.currentStory();this.plan=null;this.fingerprint=null;
  if(!s){this.player.dispose();this.state('captions-only');return false;}
  this.player.stop();this.state('preparing');
  const fp=this.fingerprintOf(s);
  try{const cues=this.scriptCues(s),plan=await planFor(s,cues,this.profile);if(g!==this.generation||fp!==this.fingerprintOf(this.currentStory()))return false;
   const ok=await this.player.prepare(plan);if(g!==this.generation||fp!==this.fingerprintOf(this.currentStory()))return false;
   if(!ok){this.state('captions-only');return false;}this.plan=plan;this.fingerprint=fp;this.state('ready');return true;
  }catch(err){console.warn('Narration plan unavailable:',err?.message||'unknown');if(g===this.generation)this.state('captions-only');return false;}
 }
 // Keep in the direct sound click event. If no exact verified cached result, caller chooses captions-only (default)
 // or an explicitly enabled device-voice option. Never claim neural speech without onplaying.
 play(){
  const g=this.generation,plan=this.plan,fp=this.fingerprint;if(!plan||fp!==this.fingerprintOf(this.currentStory())){this.state('captions-only');return false;}
  const same=()=>g===this.generation&&fp===this.fingerprintOf(this.currentStory());
  this.state('starting');
  return this.player.play(plan.storyKey,{canPlayCue:()=>{const ok=same();if(!ok)this.state('captions-only');return ok;},onCue:(i,cue)=>{if(!same()){this.player.stop();return;}const currentCue=this.scriptCues(this.currentStory())[i];if(!currentCue||cue.text!==currentCue.text||cue.tag!==currentCue.tag){this.player.stop();this.state('captions-only');return;}this.state('playing');this.caption(currentCue);},onFinish:()=>{if(same()){this.state('ready');this.finished();}},onError:()=>{if(same())this.state('tap-for-sound');}});
 }
 pause(){this.player.pause();this.state('paused');}
 resume(){const ok=this.player.resume();if(!ok)this.state('captions-only');return ok;}
 stop(){this.player.stop();this.state(this.plan&&this.player.ready(this.plan.storyKey)?'ready':'captions-only');}
 dispose(){this.generation++;this.plan=null;this.fingerprint=null;this.player.dispose();this.state('captions-only');}
}
