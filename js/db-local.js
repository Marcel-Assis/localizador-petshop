"use strict";
(function(root){
 const S=root.PetStorage;
 async function dataFolder(dir){
   if(!dir||dir.kind!=="directory")throw Error("Selecione a pasta permanente de dados.");
   try{await dir.getFileHandle("index.html");throw Error("Pasta incorreta. Selecione a pasta de dados, não a pasta do aplicativo. Para usar dados antigos, selecione diretamente a pasta db.");}catch(e){if(e.name!=="NotFoundError")throw e;}
   return S.open(dir);
 }
 async function requireEmpty(opened){
   if(opened.data)throw Error("Esta pasta já contém um catálogo. Use Conectar catálogo para abri-lo.");
   for await(const [name] of opened.dir.entries())throw Error("Escolha uma pasta vazia dedicada aos dados. Nenhum arquivo foi alterado.");
   return opened;
 }
 function store(mode,action){return new Promise((resolve,reject)=>{if(!root.indexedDB){reject(Error("Preferência local indisponível."));return;}const r=root.indexedDB.open("pet-localiza-data-v2",1);r.onupgradeneeded=()=>r.result.createObjectStore("projects");r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error("Preferência bloqueada."));r.onsuccess=()=>{const db=r.result;try{const tx=db.transaction("projects",mode),req=action(tx.objectStore("projects"));tx.oncomplete=()=>{db.close();resolve(req.result);};tx.onerror=tx.onabort=()=>{db.close();reject(tx.error||Error("Preferência indisponível."));};}catch(e){db.close();reject(e);}};});}
 const key=()=>new URLSearchParams(root.location.search).get("piloto")==="1"?"pilot-data":"production-data";
 function remember(project){return store("readwrite",s=>s.put(project,key()));}
 function recall(){return store("readonly",s=>s.get(key()));}
 async function granted(project){return !!project&&typeof project.queryPermission==="function"&&(await project.queryPermission({mode:"readwrite"}))==="granted";}
 async function requestAccess(project){if(typeof project.requestPermission!=="function"){if(await granted(project))return;throw new DOMException("Permission unavailable","NotAllowedError");}const permission=await project.requestPermission({mode:"readwrite"});if(permission!=="granted")throw new DOMException("Permission denied","NotAllowedError");}
 function connectionMessage(e){switch(e?.name){case "AbortError":return "Seleção de pasta não concluída. Clique em Conectar catálogo e selecione a pasta permanente que contém petshop.json, por exemplo em Documentos.";case "NotAllowedError":return "Acesso à pasta não autorizado. Tente novamente e permita a leitura e gravação no Chrome.";case "SecurityError":return "O navegador bloqueou o acesso à pasta. Abra index.html diretamente no Chrome ou Edge, fora do ZIP, e tente selecionar uma pasta local comum.";default:return null;}}
 async function pick(){const project=await root.showDirectoryPicker({id:new URLSearchParams(root.location.search).get("piloto")==="1"?"pet-localiza-pilot-data":"pet-localiza-data",mode:"readwrite",startIn:"documents"});return {project,opened:await dataFolder(project)};}
 root.PetDB={dataFolder,requireEmpty,remember,recall,granted,pick,requestAccess,connectionMessage};
})(globalThis);
