"use strict";
(() => {
 const M=PetModel,S=PetStorage,$=id=>document.getElementById(id);
 let data=null,session=null,dirty=false,busy=false;
 const status=msg=>{$("status").textContent=msg+(dirty?"\nHá alterações sem gravação confirmada.":"");};
 function render(){
  for(const [id,arr,describe] of [["sectors",data?.sectors||[],v=>v.name],["items",data?.items||[],v=>v.name+(v.strength?" "+v.strength:"")+" — "+(v.priceCents===null?"Preço não informado":(v.priceCents/100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"}))]]){
   const list=$(id);list.replaceChildren();for(const v of arr){const li=document.createElement("li");li.textContent=describe(v);list.append(li);}
  }
  $("summary").textContent=data?"Revisão "+data.revision+" · "+data.items.length+" itens · "+data.sectors.length+" setores · "+data.structures.length+" estruturas · "+data.placements.length+" associações":"Nenhum documento aberto.";
  for(const id of ["new","folder","import"])$(id).disabled=busy||(id==="folder"&&typeof showDirectoryPicker!=="function");
  $("export").disabled=!data||busy;$("save").disabled=!data||!session||busy||session.uncertain;
  for(const form of [$("sectorForm"),$("itemForm")])for(const el of form.elements)el.disabled=!data||busy;
 }
 const allow=()=>!dirty||confirm("Descartar o rascunho não gravado? Exporte antes se necessário.");
 async function run(fn){if(busy)return;busy=true;render();try{status(await fn());}catch(e){status("Erro: "+e.message);}finally{busy=false;render();}}
 function replace(next,nextSession,nextDirty){data=next;session=nextSession;dirty=nextDirty;}
 $("new").onclick=()=>{if(!allow())return;replace(M.empty(),null,true);status("Novo rascunho sem pasta vinculada. Exporte uma cópia.");render();};
 $("folder").onclick=()=>{if(!allow())return;run(async()=>{const dir=await showDirectoryPicker({mode:"readwrite"});const opened=await S.open(dir);if(!opened.data&&!confirm("Não existe petshop.json nesta pasta. Iniciar documento novo de teste?"))return "Operação cancelada.";replace(opened.data||M.empty(),S.createSession(opened),!opened.data);return opened.data?"Arquivo validado e aberto.":"Novo rascunho vinculado à pasta. Salve para criar petshop.json.";});};
 $("import").onchange=()=>{const file=$("import").files[0];$("import").value="";if(!file||!allow())return;run(async()=>{const next=M.parse(await file.text());await M.validateImages(next);replace(next,null,true);return "Cópia importada e validada. Arquivo original não será sobrescrito; exporte para salvar.";});};
 $("save").onclick=()=>run(async()=>{await session.save(data);dirty=false;return "Gravação confirmada por releitura. Cópia anterior preservada quando existente.";});
 $("export").onclick=()=>{try{S.download(data);status("Download solicitado. Confira a cópia no Explorador; não há confirmação de gravação.");}catch(e){status("Erro: "+e.message);}};
 function change(mutator){try{data=M.transact(data,mutator);dirty=true;status("Rascunho atualizado.");render();return true;}catch(e){status("Erro: "+e.message);return false;}}
 $("sectorForm").onsubmit=e=>{e.preventDefault();if(change(d=>d.sectors.push({id:M.uid(),name:$("sectorName").value.trim(),order:d.sectors.length,color:null,plan:{width:1000,height:700,elements:[]}})))e.target.reset();};
 $("itemForm").onsubmit=e=>{e.preventDefault();if(change(d=>M.addItem(d,M.newItem($("itemName").value.trim(),$("itemType").value,M.parsePrice($("price").value)))))e.target.reset();};
 window.addEventListener("beforeunload",e=>{if(dirty||busy){e.preventDefault();e.returnValue="";}});
 if(typeof showDirectoryPicker!=="function")status("Acesso direto a pastas indisponível. Use importação/exportação manual.");
 render();
})();
