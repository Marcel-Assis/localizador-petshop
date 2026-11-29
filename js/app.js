"use strict";
(() => {
 const M=PetModel,S=PetStorage,R=PetRecovery,L=PetLayout,$=id=>document.getElementById(id);
 let data=null,session=null,dirty=false,busy=false,past=[],future=[],draftId=null,baseRevision=null,checkpointToken=0;
 const queue=R.queue();
 const status=msg=>{$("status").textContent=msg+(dirty?"\nHá alterações sem gravação confirmada.":"");};
 const recoveryStatus=msg=>{$("recoveryStatus").textContent=msg;};
 function checkpoint(){if(!data||!dirty)return;const token=++checkpointToken;let rec;try{rec=R.record(draftId,data,baseRevision);}catch(e){recoveryStatus("Recuperação auxiliar falhou: "+e.message);return;}
 recoveryStatus("Gravando rascunho auxiliar…");queue.put(rec).then(()=>{if(token===checkpointToken)recoveryStatus("Rascunho auxiliar registrado (não substitui JSON).");},e=>{if(token===checkpointToken)recoveryStatus("Recuperação auxiliar indisponível: "+e.message+". Exporte ou salve o JSON.");});}
 const editor=PetEditor.create($("editor"),{data:()=>data,busy:()=>busy,change});
 const catalog=PetCatalogUI.create($("catalog"),{data:()=>data,busy:()=>busy,change});
 function render(){
 $("summary").textContent=data?"Revisão "+data.revision+" · "+data.items.length+" itens · "+data.sectors.length+" setores · "+data.structures.length+" estruturas · "+data.placements.length+" associações":"Nenhum documento aberto.";
 for(const id of ["new","folder","import","recover"])$(id).disabled=busy||(id==="folder"&&typeof showDirectoryPicker!=="function");
 $("export").disabled=!data||busy;$("save").disabled=!data||!session||busy||session.uncertain;$("undo").disabled=busy||!past.length;$("redo").disabled=busy||!future.length;
 for(const form of [$("sectorForm")])for(const el of form.elements)el.disabled=!data||busy;editor.render();catalog.render();
 }
 const allow=()=>!dirty||confirm("Trocar de documento sem gravar o atual? Exporte antes se necessário. Rascunhos auxiliares já registrados são mantidos.");
 async function run(fn){if(busy)return;busy=true;render();try{status(await fn());}catch(e){status("Erro: "+e.message);}finally{busy=false;render();}}
 function replace(next,nextSession,nextDirty,base=null){checkpointToken++;data=next;session=nextSession;dirty=nextDirty;past=[];future=[];draftId=M.uid();baseRevision=base;editor.reset();catalog.reset();if(dirty)checkpoint();else recoveryStatus("Nenhum rascunho pendente neste documento.");}
 function change(mutator){if(busy||!data)return false;try{const next=M.transact(data,mutator);past.push(data);if(past.length>30)past.shift();future=[];data=next;dirty=true;checkpoint();status("Rascunho atualizado.");render();return true;}catch(e){status("Erro: "+e.message);return false;}}
 function step(from,to){if(busy||!from.length)return;try{const next=L.restore(data,from[from.length-1]);to.push(data);from.pop();data=next;dirty=true;checkpoint();status("Histórico aplicado como nova revisão.");render();}catch(e){status("Erro: "+e.message);}}
 $("undo").onclick=()=>step(past,future);$("redo").onclick=()=>step(future,past);
 $("new").onclick=()=>{if(!allow())return;replace(M.empty(),null,true);status("Novo rascunho sem pasta vinculada. Exporte uma cópia.");render();};
 $("folder").onclick=()=>{if(!allow())return;run(async()=>{const dir=await showDirectoryPicker({mode:"readwrite"});const opened=await S.open(dir);if(!opened.data&&!confirm("Não existe petshop.json nesta pasta. Iniciar documento novo de teste?"))return "Operação cancelada.";replace(opened.data||M.empty(),S.createSession(opened),!opened.data,opened.data?.revision??null);return opened.data?"Arquivo validado e aberto. Consulte rascunhos recuperáveis se necessário.":"Novo rascunho vinculado à pasta. Salve para criar petshop.json.";});};
 $("import").onchange=()=>{const file=$("import").files[0];$("import").value="";if(!file||!allow())return;run(async()=>{const next=M.parse(await file.text());await M.validateImages(next);replace(next,null,true,next.revision);return "Cópia importada e validada; exporte para salvar sem sobrescrever original.";});};
 $("save").onclick=()=>run(async()=>{await session.save(data);dirty=false;baseRevision=data.revision;checkpointToken++;try{await queue.remove(draftId);recoveryStatus("JSON confirmado; rascunho auxiliar desta sessão removido.");}catch(e){recoveryStatus("JSON confirmado; não foi possível limpar o rascunho auxiliar.");}return "Gravação confirmada por releitura. Cópia anterior preservada quando existente.";});
 $("export").onclick=()=>{try{S.download(data);status("Download solicitado. Confira a cópia no Explorador; não há confirmação de gravação.");}catch(e){status("Erro: "+e.message);}};
 $("sectorForm").onsubmit=e=>{e.preventDefault();if(change(d=>d.sectors.push({id:M.uid(),name:$("sectorName").value.trim(),order:d.sectors.length,color:null,plan:{width:1000,height:700,elements:[]}})))e.target.reset();};
 $("recover").onclick=async()=>{const dialog=$("recoveryDialog"),list=$("recoveryList");list.textContent="Carregando…";dialog.showModal();try{const records=await R.list();list.replaceChildren();if(!records.length)list.textContent="Nenhum rascunho encontrado.";for(const rec of records.sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt)))){const line=document.createElement("div");line.className="recovery-row";try{const candidate=R.validateRecord(rec);const label=document.createElement("span");label.textContent=rec.updatedAt+" · revisão "+rec.revision+" (base "+(rec.baseRevision??"nova")+") · "+candidate.items.length+" itens";line.append(label);const recover=document.createElement("button");recover.textContent="Abrir cópia";recover.onclick=()=>{if(!allow())return;dialog.close();run(async()=>{await M.validateImages(candidate);replace(candidate,null,true,rec.baseRevision);return "Rascunho aberto como cópia independente. Exporte para preservar.";});};line.append(recover);if(rec.id!==draftId){const del=document.createElement("button");del.textContent="Excluir rascunho";del.onclick=async()=>{if(!confirm("Excluir definitivamente esta cópia auxiliar?"))return;try{await R.remove(rec.id);line.remove();}catch(e){status("Erro: "+e.message);}};line.append(del);}}catch(e){line.textContent="Rascunho inválido preservado: "+e.message;}list.append(line);}}catch(e){list.textContent="Recuperação indisponível: "+e.message;}};
 window.addEventListener("keydown",e=>{if(e.key==="F2"&&!document.querySelector("dialog[open]")){e.preventDefault();catalog.focus();}});
 window.addEventListener("beforeunload",e=>{if(dirty||busy){e.preventDefault();e.returnValue="";}});
 if(typeof showDirectoryPicker!=="function")status("Acesso direto a pastas indisponível. Use importação/exportação manual.");
 R.list().then(r=>{if(!data)recoveryStatus(r.length+" rascunho(s) auxiliar(es) disponível(is).");},e=>{if(!data)recoveryStatus("Recuperação auxiliar indisponível: "+e.message);});
 render();
})();