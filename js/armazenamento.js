"use strict";
(function(root){
 const model=root.PetModel;
 const filename="petshop.json";
 async function read(handle){return (await handle.getFile()).text();}
 async function lookup(dir,name){try{return await dir.getFileHandle(name);}catch(e){if(e.name==="NotFoundError")return null;throw e;}}
 async function writeVerified(handle,raw){
  const stream=await handle.createWritable();
  try{await stream.write(raw);await stream.close();}catch(e){try{await stream.abort();}catch{}throw e;}
  if(await read(handle)!==raw)throw new Error("Verificação da gravação falhou.");
  model.parse(raw);
 }
 async function open(dir,validate=model.validateImages){
  const handle=await lookup(dir,filename);
  if(!handle)return {dir,baseline:null,data:null};
  const baseline=await read(handle),data=model.parse(baseline);await validate(data);
  return {dir,baseline,data};
 }
 function createSession(opened,validate=model.validateImages,locks=root.navigator?.locks){
  let baseline=opened.baseline, busy=false, uncertain=false;
  async function saveUnlocked(data){
   if(busy)throw new Error("Gravação em andamento.");
   if(uncertain)throw new Error("Resultado anterior incerto. Exporte o rascunho e reabra o arquivo antes de gravar.");
   busy=true;let attempted=false;
   try{
    const raw=model.serialize(data);const frozen=model.parse(raw);await validate(frozen);
    const existing=await lookup(opened.dir,filename);
    const current=existing?await read(existing):null;
    if(current!==baseline)throw new Error("Arquivo alterado externamente. Exporte o rascunho e reabra.");
    if(current===raw)return {revision:frozen.revision};
    if(current!==null){
     const before=model.parse(current);await validate(before);
     if(frozen.revision<=before.revision)throw new Error("A revisão nova precisa ser maior que a anterior.");
     const backupDir=await opened.dir.getDirectoryHandle("backups",{create:true});
     const name="petshop-"+model.now().replace(/[:.]/g,"-")+"-r"+before.revision+"-"+model.uid()+".backup.json";
     if(await lookup(backupDir,name))throw new Error("Nome de backup em conflito.");
     const backup=await backupDir.getFileHandle(name,{create:true});
     await writeVerified(backup,current);
    }
    const recheck=await lookup(opened.dir,filename);
    if((recheck?await read(recheck):null)!==baseline)throw new Error("Arquivo mudou durante o backup. Gravação cancelada.");
    attempted=true;
    const target=recheck||await opened.dir.getFileHandle(filename,{create:true});
    await writeVerified(target,raw);
    baseline=raw;
    return {revision:frozen.revision};
   }catch(e){if(attempted)uncertain=true;throw e;}
   finally{busy=false;}
  }
  async function save(data){
   if(locks?.request)return locks.request("pet-localiza-write-v1",{mode:"exclusive",ifAvailable:true},lock=>{if(!lock)throw Error("Outra aba está gravando. Tente novamente após conferir a revisão.");return saveUnlocked(data);});
   return saveUnlocked(data);
  }
  return {save,dir:opened.dir,get uncertain(){return uncertain;},get baselineRevision(){return baseline===null?null:model.parse(baseline).revision;}};
 }
 function download(data){const raw=model.serialize(data);const url=URL.createObjectURL(new Blob([raw],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="petshop-r"+data.revision+".local.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 async function listBackups(dir,validate=model.validateImages){
  let folder;try{folder=await dir.getDirectoryHandle("backups");}catch(e){if(e.name==="NotFoundError")return [];throw e;}
  const entries=[];
  for await(const [name,handle] of folder.entries()){
   if(handle.kind!=="file"||!name.endsWith(".backup.json"))continue;
   try{const file=await handle.getFile(),raw=await file.text(),d=model.parse(raw);await validate(d);entries.push({name,handle,revision:d.revision,updatedAt:d.updatedAt,modifiedAt:file.lastModified,items:d.items.length,structures:d.structures.length,bytes:file.size,valid:true});}
   catch(e){entries.push({name,valid:false,error:e.message});}
  }
  return entries.sort((a,b)=>(b.modifiedAt||0)-(a.modifiedAt||0)||(b.revision||0)-(a.revision||0));
 }
 async function readBackup(entry,validate=model.validateImages){
  if(!entry.valid)throw Error("Cópia inválida.");const file=await entry.handle.getFile();if(file.lastModified!==entry.modifiedAt||file.size!==entry.bytes)throw Error("Backup mudou desde a listagem. Abra a central novamente.");const data=model.parse(await file.text());await validate(data);if(data.revision!==entry.revision||data.updatedAt!==entry.updatedAt||data.items.length!==entry.items||data.structures.length!==entry.structures)throw Error("Backup mudou desde a listagem.");return data;
 }
 function restored(current,candidate){
  model.validate(current);model.validate(candidate);
  if(Math.max(current.revision,candidate.revision)>=Number.MAX_SAFE_INTEGER)throw Error("Limite de revisão.");
  const next=JSON.parse(JSON.stringify(candidate));next.revision=Math.max(current.revision,candidate.revision)+1;next.updatedAt=model.now();return model.validate(next);
 }
 // Retention preview only: never delete automatically; invalid files are preserved for diagnosis.
 function retention(entries){
  const valid=entries.filter(e=>e.valid).slice().sort((a,b)=>b.modifiedAt-a.modifiedAt||b.revision-a.revision),keep=new Set(valid.slice(0,10).map(e=>e.name)),days=new Set();
  for(const e of valid){const day=new Date(e.modifiedAt).toISOString().slice(0,10);if(!days.has(day)&&days.size<14){days.add(day);keep.add(e.name);}}
  return valid.filter(e=>!keep.has(e.name));
 }
 // Manual cleanup only: the caller must confirm. Keeps the retention set and every invalid file.
 async function pruneBackups(dir,validate=model.validateImages,locks=root.navigator?.locks){
  async function run(){
   if(!(await open(dir,validate)).data)throw Error("Catálogo principal não encontrado. Nenhum backup foi apagado.");
   const old=retention(await listBackups(dir,validate));if(!old.length)return {removed:0,bytes:0};
   const folder=await dir.getDirectoryHandle("backups");let removed=0,bytes=0;
   for(const entry of old){await folder.removeEntry(entry.name);removed++;bytes+=entry.bytes;}
   return {removed,bytes};
  }
  if(locks?.request)return locks.request("pet-localiza-write-v1",{mode:"exclusive",ifAvailable:true},lock=>{if(!lock)throw Error("Outra aba está gravando. Nenhum backup foi apagado.");return run();});
  return run();
 }
 root.PetStorage={open,createSession,download,writeVerified,listBackups,readBackup,restored,retention,pruneBackups};
})(globalThis);
