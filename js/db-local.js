"use strict";
(function(root){
 const S=root.PetStorage;
 async function projectDb(project,create=true,allowLegacy=false){
   if(!project||project.kind!=="directory")throw Error("Selecione a pasta do projeto.");
   try{await project.getFileHandle("index.html");await project.getDirectoryHandle("js");}catch(e){if(e.name==="NotFoundError"||e.name==="TypeMismatchError")throw Error("Pasta incorreta. Selecione a pasta extraída do Pet Localiza que contém index.html e js, não a pasta db.");throw e;}
   // Older installations may have saved directly in the selected root. Never silently ignore that file.
   let legacy=null;try{legacy=await project.getFileHandle("petshop.json");}catch(e){if(e.name!=="NotFoundError")throw e;}
   const dir=await project.getDirectoryHandle("db",{create});
   const opened=await S.open(dir);
   if(!opened.data&&legacy&&!allowLegacy)throw Error("Existe um catálogo antigo fora de db. Importe esse JSON como cópia e use Definir local de salvamento; o original será preservado.");
   return opened;
 }
 function store(mode,action){return new Promise((resolve,reject)=>{if(!root.indexedDB){reject(Error("Preferência local indisponível."));return;}const r=root.indexedDB.open("pet-localiza-project-v1",1);r.onupgradeneeded=()=>r.result.createObjectStore("projects");r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error("Preferência bloqueada."));r.onsuccess=()=>{const db=r.result;try{const tx=db.transaction("projects",mode),req=action(tx.objectStore("projects"));tx.oncomplete=()=>{db.close();resolve(req.result);};tx.onerror=tx.onabort=()=>{db.close();reject(tx.error||Error("Preferência indisponível."));};}catch(e){db.close();reject(e);}};});}
 const key=()=>root.location.href.split(/[?#]/)[0]+(new URLSearchParams(root.location.search).get("piloto")==="1"?"|piloto":"");
 function remember(project){return store("readwrite",s=>s.put(project,key()));}
 function recall(){return store("readonly",s=>s.get(key()));}
 async function granted(project){return !!project&&typeof project.queryPermission==="function"&&(await project.queryPermission({mode:"readwrite"}))==="granted";}
 async function requestAccess(project){if(typeof project.requestPermission!=="function"){if(await granted(project))return;throw new DOMException("Permission unavailable","NotAllowedError");}const permission=await project.requestPermission({mode:"readwrite"});if(permission!=="granted")throw new DOMException("Permission denied","NotAllowedError");}
 function connectionMessage(e){switch(e?.name){case "AbortError":return "Seleção de pasta não concluída. Clique em Conectar catálogo e selecione a pasta extraída do Pet Localiza. Se o Chrome bloquear esse local, use uma pasta comum em Documentos.";case "NotAllowedError":return "Acesso à pasta não autorizado. Tente novamente e permita a leitura e gravação no Chrome.";case "SecurityError":return "O navegador bloqueou o acesso à pasta. Abra index.html diretamente no Chrome ou Edge, fora do ZIP, e tente selecionar uma pasta local comum.";default:return null;}}
 async function pick(allowLegacy=false){const project=await root.showDirectoryPicker({id:"pet-localiza-project",mode:"readwrite"});return {project,opened:await projectDb(project,true,allowLegacy)};}
 root.PetDB={projectDb,remember,recall,granted,pick,requestAccess,connectionMessage};
})(globalThis);
