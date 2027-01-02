import {readVoiceManifest,clipsFor} from './embedded.mjs';
export class CachedNarrator {
 constructor({fetcher=(...args)=>fetch(...args),media=new Audio(),objectURL=b=>URL.createObjectURL(b),revokeURL=u=>URL.revokeObjectURL(u)}={}){
  this.fetch=fetcher;this.media=media;this.objectURL=objectURL;this.revokeURL=revokeURL;this.urls=[];this.prepared=null;this.epoch=0;this.prepareEpoch=0;this.session=null;this.pkg=null;this.checkedAt=0;this.media.preload='auto';this.media.playsInline=true;
 }
 async prepare(plan){
  const token=++this.prepareEpoch;if(this.session)return false;this.clearPrepared();const urls=[];
  try{
   let pkg=this.pkg;
   const matching=clipsFor(pkg,plan);
   if(!matching||Date.now()-this.checkedAt>300000){
    // Never ask for synthesis; retry the bounded public package at most once per 20 seconds.
    if(Date.now()-this.checkedAt>20000||!this.checkedAt){this.checkedAt=Date.now();try{const fetched=await readVoiceManifest(this.fetch);if(token!==this.prepareEpoch)throw Error('Superseded preparation');this.pkg=fetched;pkg=fetched;}catch(err){if(!matching)throw err;}}
   }
   const found=clipsFor(pkg,plan);if(!found)throw Error('No exact verified narration');
   for(const {bytes} of found)urls.push(this.objectURL(new Blob([bytes],{type:'audio/mpeg'})));
   if(token!==this.prepareEpoch)throw Error('Superseded preparation');
   this.urls=urls;this.prepared={storyKey:plan.storyKey,clips:found.map(x=>x.clip),plan};return true;
  }catch{for(const u of urls)this.revokeURL(u);return false;}
 }
 clearPrepared(){for(const u of this.urls)this.revokeURL(u);this.urls=[];this.prepared=null;}
 ready(key){return this.prepared?.storyKey===key&&this.urls.length===this.prepared.clips.length;}
 // Call synchronously in a genuine click handler if autoplay was refused. No awaits before HTMLAudio.play().
 play(key,{onCue=()=>{},onFinish=()=>{},onError=()=>{},canPlayCue=()=>true}={}){
  if(!this.ready(key))return false;this.stop();const epoch=this.epoch;const prepared=this.prepared;const audio=this.media;let index=0,started=false;
  this.session={key,epoch};
  const valid=()=>this.epoch===epoch&&this.session?.key===key;const fail=()=>{if(!valid())return;this.stop();onError();};
  const next=()=>{
   if(!valid())return;if(index>=prepared.clips.length){this.stop();onFinish();return;}if(!canPlayCue(index)){this.stop();return;}started=false;const i=index,clip=prepared.clips[i];
   audio.onplaying=()=>{if(valid()&&i===index&&!started){if(!canPlayCue(i)){this.stop();return;}started=true;onCue(i,prepared.plan.cues[i]);}};
   audio.onended=()=>{if(!valid()||i!==index||!started)return;index++;next();};
   const clipFail=()=>{if(i===index)fail()};audio.onerror=clipFail;
   try{audio.src=this.urls[i];audio.volume=1;audio.playbackRate=1;const promise=audio.play();Promise.resolve(promise).catch(clipFail);}catch{clipFail();}
  };next();return true;
 }
 pause(){if(this.session)this.media.pause();}
 resume(){if(!this.session)return false;const epoch=this.epoch;try{Promise.resolve(this.media.play()).catch(()=>{if(this.epoch===epoch)this.media.onerror?.();});return true;}catch{this.media.onerror?.();return false;}}
 stop(){this.epoch++;this.session=null;this.media.onplaying=this.media.onended=this.media.onerror=null;this.media.pause();this.media.removeAttribute?.('src');this.media.load?.();}
 dispose(){this.stop();this.prepareEpoch++;this.clearPrepared();}
}
