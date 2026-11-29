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
 function createSession(opened,validate=model.validateImages){
  let baseline=opened.baseline, busy=false, uncertain=false;
  async function save(data){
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
     const name="petshop-r"+before.revision+"-"+model.uid()+".backup.json";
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
  return {save,get uncertain(){return uncertain;}};
 }
 function download(data){const raw=model.serialize(data);const url=URL.createObjectURL(new Blob([raw],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="petshop-r"+data.revision+".local.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 root.PetStorage={open,createSession,download,writeVerified};
})(globalThis);
