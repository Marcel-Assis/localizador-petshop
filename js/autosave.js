"use strict";
(function(root){
 function create({snapshot,save,onSuccess,onError,onStart=()=>{},enabled,delay=1200,clock={set:(f,d)=>setTimeout(f,d),clear:id=>clearTimeout(id)}}){
  let timer=null,active=null,pending=false,paused=false;
  function cancel(){if(timer!==null){clock.clear(timer);timer=null;}pending=false;}
  function schedule(){if(paused||!enabled())return;pending=true;if(active)return;if(timer!==null)clock.clear(timer);timer=clock.set(()=>{timer=null;void flush();},delay);}
  function flush(force=false){
   if(timer!==null){clock.clear(timer);timer=null;}
   if(active){pending=true;return active;}
   if(!force&&(paused||!enabled()))return Promise.resolve(false);
   const snap=snapshot();if(!snap)return Promise.resolve(false);
   pending=false;
   active=Promise.resolve().then(()=>save(snap)).then(()=>{onSuccess(snap);return true;},e=>{paused=true;pending=false;onError(e);return false;}).finally(()=>{active=null;if(pending&&!paused&&enabled())schedule();});
   onStart();return active;
  }
  return {schedule,flush,cancel,resume(){paused=false;},get active(){return active!==null;},get paused(){return paused;}};
 }
 root.PetAutosave={create};
})(globalThis);
