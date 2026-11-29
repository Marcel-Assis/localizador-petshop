"use strict";
(function(root){
 const M=root.PetModel;
 function connect(){return new Promise((resolve,reject)=>{if(!root.indexedDB){reject(Error("IndexedDB indisponível."));return;}const r=root.indexedDB.open("pet-localiza-recovery-v1",1);r.onupgradeneeded=()=>r.result.createObjectStore("drafts",{keyPath:"id"});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error||Error("Falha na recuperação"));r.onblocked=()=>reject(Error("Recuperação bloqueada."));});}
 async function operation(mode,action){const db=await connect();try{return await new Promise((resolve,reject)=>{const tx=db.transaction("drafts",mode),r=action(tx.objectStore("drafts"));tx.oncomplete=()=>resolve(r.result);tx.onerror=tx.onabort=()=>reject(tx.error||Error("Falha na recuperação."));});}finally{db.close();}}
 function record(id,data,baseRevision){return {id,baseRevision,revision:data.revision,updatedAt:M.now(),data:M.serialize(data)};}
 function validateRecord(r){if(!r||typeof r.id!=="string"||!Number.isSafeInteger(r.revision)||!(r.baseRevision===null||Number.isSafeInteger(r.baseRevision)))throw Error("Rascunho inválido.");const d=M.parse(r.data);if(d.revision!==r.revision)throw Error("Revisão incompatível.");return d;}
 function put(r){validateRecord(r);return operation("readwrite",s=>s.put(r));}
 function list(){return operation("readonly",s=>s.getAll());}
 function remove(id){return operation("readwrite",s=>s.delete(id));}
 function queue(adapter={put,remove}){let tail=Promise.resolve();const enqueue=fn=>{const result=tail.then(fn);tail=result.catch(()=>{});return result;};return {put:r=>enqueue(()=>adapter.put(r)),remove:id=>enqueue(()=>adapter.remove(id))};}
 root.PetRecovery={record,validateRecord,put,list,remove,queue};
})(globalThis);
