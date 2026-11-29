"use strict";
(function(root){
 const C=root.PetCatalog,I=root.PetImages,M=root.PetModel,L=root.PetLayout;
 function create(host,api){
 let query="",selected=null,locationId=null,filter=false,archived=false;
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
 const btn=(t,fn,disabled=false)=>{const n=el("button",t);n.type="button";n.disabled=disabled||api.busy();n.onclick=fn;return n;};
 const photo=(v,cls)=>{if(!v.image)return el("span","Sem imagem","muted");const img=el("img",null,cls||"thumb");img.src=I.src(v.image);img.alt="Embalagem cadastrada de "+C.label(v);img.loading="lazy";return img;};
 function field(p,name,value="",type="text"){const l=el("label",name),x=el(type==="textarea"?"textarea":"input");if(type!=="textarea")x.type=type;x.value=value??"";l.append(x);p.append(l);return x;}
 function select(p,name,options,value){const l=el("label",name),s=el("select");for(const [id,t] of options){const o=el("option",t);o.value=id;s.append(o);}s.value=value??"";l.append(s);p.append(l);return s;}
 function dialog(title){const d=el("dialog"),h=el("h2",title);d.append(h);document.body.append(d);d.addEventListener("close",()=>d.remove());d.showModal();return d;}
 function edit(item,copy=false,target=null,repeatDefault=false){
 const d=dialog(item&&!copy?"Editar produto":"Novo produto"),form=el("form",null,"catalog-form");d.append(form);
 const fields=el("div",null,"catalog-fields");form.append(fields);
 const name=field(fields,"Nome comercial",item?.name),type=select(fields,"Tipo",[["product","Produto"],["medicine","Medicamento"]],item?.type||"product"),price=field(fields,"Preço (R$)",item?.priceCents==null?"":(item.priceCents/100).toFixed(2).replace(".",","));
 name.required=true;
 if(target){const p=el("p",target.label||"Cadastro direto na prateleira","found-location");form.prepend(p);}
 const repeat=el("input");repeat.type="checkbox";repeat.checked=repeatDefault;const repeatLabel=el("label","Continuar cadastrando neste local");repeatLabel.prepend(repeat);if(target)form.append(repeatLabel);
 const titles={strength:"Dosagem / tamanho",activeIngredient:"Princípio ativo",manufacturer:"Fabricante",category:"Categoria",presentation:"Apresentação",barcode:"Código de barras",notes:"Observações",referenceColor:"Cor (#RRGGBB)"},inputs={};
 for(const k of C.fields)inputs[k]=field(fields,titles[k],copy&&k==="barcode"?"":item?.[k],k==="notes"?"textarea":"text");
 let image=copy?null:item?.image??null,loading=false;const box=el("div",null,"photo-drop"),preview=el("div"),msg=el("p","Cole uma captura com Ctrl+V, arraste ou selecione arquivo.","muted");box.tabIndex=0;box.append(preview,msg);form.append(box);
 const file=field(box,"Selecionar imagem","","file");file.accept="image/png,image/jpeg,image/webp";
 const cropFields=el("div",null,"fields");box.append(cropFields);const crop=[field(cropFields,"X",0,"number"),field(cropFields,"Y",0,"number"),field(cropFields,"Largura",0,"number"),field(cropFields,"Altura",0,"number")];
 const controls=el("div",null,"fields"),actions=el("div",null,"fields"),error=el("p",null,"warning");box.append(controls);form.append(error,actions);
 const save=el("button","Salvar cadastro");save.type="submit";
 const remove=btn("Remover imagem",()=>{if(confirm("Remover a imagem ao salvar?")){image=null;refresh();}}),cut=btn("Aplicar recorte",()=>{if(image)accept(I.blob(image),{x:Number(crop[0].value),y:Number(crop[1].value),w:Number(crop[2].value),h:Number(crop[3].value)});}),zoom=btn("Ampliar imagem",()=>{if(image){const z=dialog("Imagem cadastrada");z.append(photo({name:name.value,image},"full-photo"),btn("Fechar",()=>z.close()));}});
 controls.append(remove,cut,zoom);actions.append(save,btn("Cancelar",()=>d.close()));
 function refresh(){preview.replaceChildren(photo({name:name.value,image},"full-photo"));if(image&&!loading)visualCrop();remove.disabled=cut.disabled=zoom.disabled=!image||loading;save.disabled=loading;file.disabled=loading;cropFields.hidden=!image;if(image){crop[0].value=0;crop[1].value=0;crop[2].value=image.width;crop[3].value=image.height;}}
 function visualCrop(){
 const img=preview.querySelector("img");if(!img)return;img.draggable=false;preview.className="crop-preview";
 const overlay=el("div",null,"crop-selection");overlay.hidden=true;preview.append(overlay);
 let start=null;const position=e=>{const r=img.getBoundingClientRect();return {x:Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y:Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))};};
 function selection(end){const x=Math.min(start.x,end.x),y=Math.min(start.y,end.y),w=Math.abs(start.x-end.x),h=Math.abs(start.y-end.y);Object.assign(overlay.style,{left:x*100+"%",top:y*100+"%",width:w*100+"%",height:h*100+"%"});overlay.hidden=false;const ix=Math.round(x*image.width),iy=Math.round(y*image.height),iw=Math.round((x+w)*image.width)-ix,ih=Math.round((y+h)*image.height)-iy;return [ix,iy,iw,ih];}
 img.onpointerdown=e=>{if(e.button!==0||!img.complete||!img.naturalWidth)return;e.preventDefault();start=position(e);img.setPointerCapture(e.pointerId);};
 img.onpointermove=e=>{if(start)selection(position(e));};
 img.onpointerup=e=>{if(!start)return;const v=selection(position(e));start=null;if(v[2]<1||v[3]<1){overlay.hidden=true;return;}crop.forEach((x,i)=>x.value=v[i]);msg.textContent="Área selecionada. Clique em Aplicar recorte para confirmar."};
 img.onpointercancel=()=>{start=null;overlay.hidden=true;};
 for(const x of crop)x.oninput=()=>{overlay.hidden=true;};
 }
 async function accept(f,r=null){if(!f||loading)return;loading=true;refresh();msg.textContent="Processando imagem localmente…";try{const candidate=await I.compress(f,r);if(!d.open)return;image=candidate;msg.textContent="Imagem pronta: "+image.width+" × "+image.height+" px. Confira a embalagem.";}catch(e){msg.textContent="Falha: "+e.message+"; imagem anterior preservada.";}finally{loading=false;refresh();}}
 form.onpaste=e=>{const i=Array.from(e.clipboardData?.items||[]).find(x=>x.kind==="file"&&x.type.startsWith("image/"));if(i){const f=i.getAsFile();if(f){e.preventDefault();accept(f);}}};
 box.ondragover=e=>e.preventDefault();box.ondrop=e=>{e.preventDefault();accept(e.dataTransfer.files[0]);};file.onchange=()=>{const f=file.files[0];file.value="";accept(f);};
 form.onsubmit=e=>{e.preventDefault();if(loading)return;try{const v={name:name.value,type:type.value,priceCents:M.parsePrice(price.value),image};for(const k of C.fields)v[k]=inputs[k].value;const id=copy?null:item?.id;if(C.duplicates(api.data(),v,id).length&&!confirm("Possível cadastro duplicado. Continuar mesmo assim?"))return;if(api.change(n=>{selected=target&&!id?C.createAt(n,v,target):C.save(n,id,v);})){const again=target&&repeat.checked;d.close();if(again)edit(null,false,target,true);}else error.textContent="Cadastro não aplicado; confira a mensagem do aplicativo.";}catch(e){error.textContent=e.message;}};
 refresh();name.focus();
 }
 function bulk(){const d=dialog("Cadastro em massa"),text=field(d,"Um nome completo por linha (inclua apresentação)","","textarea"),data=api.data(),space=select(d,"Associar ao espaço (opcional)",[["","Sem localização"],...data.spaces.map(s=>{const sh=L.find(data.shelves,s.shelfId),st=L.find(data.structures,sh.structureId),se=L.find(data.sectors,st.sectorId);return [s.id,[se.name,st.name,sh.name,s.label||"Espaço "+(s.order+1)].join(" / ")];})],""),preview=el("p");d.append(preview);let reviewed=null;const apply=btn("Confirmar lote",()=>{if(!reviewed||reviewed.raw!==text.value||reviewed.space!==space.value)return;if(api.change(n=>C.bulk(n,reviewed.lines,reviewed.space||null)))d.close();},true);d.append(btn("Conferir lista",()=>{try{const lines=text.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(!lines.length)throw Error("Informe pelo menos um item.");M.transact(api.data(),n=>C.bulk(n,lines,space.value||null));reviewed={raw:text.value,lines,space:space.value};preview.textContent=lines.length+" produtos novos: "+lines.join(" · ");apply.disabled=false;}catch(e){reviewed=null;apply.disabled=true;preview.textContent=e.message;}}),apply,btn("Cancelar",()=>d.close()));text.oninput=space.onchange=()=>{reviewed=null;apply.disabled=true;preview.textContent="Confira novamente.";};}
 function prices(){const d=dialog("Atualização de preços"),data=api.data(),list=el("div",null,"price-list"),inputs=[];d.append(list);for(const item of data.items.filter(i=>!i.archivedAt)){const x=field(list,C.label(item),item.priceCents==null?"":(item.priceCents/100).toFixed(2).replace(".",","));inputs.push([item.id,x]);}const msg=el("p");d.append(msg,btn("Conferir e aplicar",()=>{try{const changes=inputs.map(([id,x])=>[id,M.parsePrice(x.value)]).filter(([id,p])=>L.find(api.data().items,id).priceCents!==p);if(!changes.length){msg.textContent="Nenhuma alteração.";return;}if(!confirm("Atualizar "+changes.length+" preços? O histórico será preservado."))return;if(api.change(n=>{for(const [id,p] of changes){const v=L.find(n.items,id);C.save(n,id,{name:v.name,type:v.type,priceCents:p});}}))d.close();}catch(e){msg.textContent=e.message;}}),btn("Cancelar",()=>d.close()));}
 const search=el("input");search.type="search";search.placeholder="Nome, dosagem, fabricante, código…";search.setAttribute("aria-label","Pesquisar produto");search.id="globalSearch";
 const bar=el("div",null,"catalog-bar"),results=el("div",null,"catalog-results"),detail=el("div",null,"locator-detail");host.append(bar,results,detail);bar.append(search);
 const add=btn("Novo produto",()=>edit(null)),mass=btn("Cadastro em massa",bulk),pr=btn("Editar preços",prices),missing=btn("Sem preço",()=>{filter=!filter;renderResults();});const archiveFilter=btn("Arquivados",()=>{archived=!archived;selected=locationId=null;renderResults();});bar.append(add,mass,pr,missing,archiveFilter);
 search.oninput=()=>{query=search.value;selected=locationId=null;renderResults();};
 search.onkeydown=e=>{if(e.key==="Escape"){search.value=query="";selected=locationId=null;renderResults();}if(e.key==="Enter"){const buttons=results.querySelectorAll(".locate-item");if(buttons.length===1)buttons[0].click();else if(buttons.length>1)buttons[0].focus();}};
 function renderResults(){const data=api.data();results.replaceChildren();detail.replaceChildren();for(const b of [add,mass,pr,missing,archiveFilter,search])b.disabled=!data||api.busy();if(!data){results.append(el("p","Abra ou crie um documento para pesquisar."));return;}
 let found=(query.trim()?C.search(data,query,archived):data.items.filter(i=>!!i.archivedAt===archived)).filter(i=>!filter||i.priceCents===null);const suggestions=query.trim()&&!found.length?C.similar(data,query,archived).filter(i=>!filter||i.priceCents===null):[];const approximate=suggestions.length>0;if(approximate)found=suggestions;archiveFilter.textContent=archived?"Voltar aos ativos":"Arquivados";missing.textContent=filter?"Mostrar todos":"Sem preço";if(approximate)results.append(el("p","Nenhum resultado exato. Sugestões por grafia semelhante — confirme nome e apresentação; não são substitutos.","warning"));results.append(el("p",found.length+" produto(s)"+(archived?" arquivado(s)":"")+(filter?" sem preço":""),"muted"));
 for(const item of found){const row=el("div",null,"catalog-row"),info=el("div");info.append(el("strong",C.label(item)),el("div",C.money(item.priceCents)),el("small",[item.manufacturer,item.activeIngredient].filter(Boolean).join(" · ")));const loc=btn("Localizar",()=>{selected=item.id;locationId=null;renderDetail();});loc.className=approximate?"suggestion-item":"locate-item";row.append(photo(item),info,loc,btn("Editar",()=>edit(item)),btn("Duplicar",()=>edit(item,true)),btn(item.archivedAt?"Reativar":"Arquivar",()=>{if(confirm(item.archivedAt?"Reativar este produto?":"Arquivar este produto? Foto, preços e localizações serão preservados."))api.change(n=>C.archive(n,item.id,!item.archivedAt));}));results.append(row);}
 renderDetail();
 }
 function renderDetail(){detail.replaceChildren();const data=api.data(),item=data?.items.find(i=>i.id===selected);if(!item||!!item.archivedAt!==archived)return;const title=el("div",null,"located-title");title.append(photo(item,"detail-photo"),el("h3",C.label(item)+(item.archivedAt?" · Arquivado":"")),el("strong",C.money(item.priceCents)));detail.append(title);
 const history=data.priceHistory.filter(p=>p.itemId===item.id);if(history.length){const h=el("details"),s=el("summary","Histórico de preços ("+history.length+")");h.append(s);for(const p of history.slice().reverse())h.append(el("p",new Date(p.changedAt).toLocaleString("pt-BR")+" · "+C.money(p.oldPriceCents)+" → "+C.money(p.newPriceCents)));detail.append(h);}
 const locations=C.locations(data,item.id);if(!locations.length){detail.append(el("p","Produto sem localização cadastrada."));return;}
 const loc=locations.find(l=>l.placement.id===locationId)||locations[0];const choices=el("div",null,"fields");for(const p of locations)choices.append(btn(p.sector.name+" / "+p.structure.name+" / "+p.shelf.name,()=>{locationId=p.placement.id;renderDetail();}));detail.append(choices,el("p",loc.sector.name+" › "+loc.structure.name+" › "+loc.shelf.name+" › "+loc.position,"found-location"));
 if(loc.neighbors.length)detail.append(el("p","Próximos: "+loc.neighbors.map(C.label).join(" · "),"muted"));
 detail.append(root.PetLocator.render(data,loc,item.id));
 }
 return {render:renderResults,createAt:target=>edit(null,false,target),reset(){query="";search.value="";selected=locationId=null;filter=false;archived=false;},focus(){search.focus();}};
 }
 root.PetCatalogUI={create};
})(globalThis);
