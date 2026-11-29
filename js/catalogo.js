"use strict";
(function(root){
 const M=root.PetModel,L=root.PetLayout;
 const fields=["strength","activeIngredient","manufacturer","category","presentation","barcode","notes","referenceColor"];
 const norm=v=>String(v??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/(\d),(\d)/g,"$1.$2").replace(/(\d)\s+(?=[a-z])/g,"$1").replace(/\s+/g," ").trim();
 const label=v=>[v.name,v.strength,v.presentation].filter(Boolean).join(" · ");
 const money=v=>v===null?"Preço não informado":(v/100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
 function save(d,id,values){
 const old=id?L.find(d.items,id):null,t=M.now(),p=values.priceCents;
 const item=old||M.newItem(values.name,values.type,p);
 const previous=old?.priceCents??null;
 item.name=values.name.trim();item.type=values.type;for(const k of fields)if(Object.hasOwn(values,k))item[k]=values[k]?.trim()||null;
 if(Object.hasOwn(values,"image"))item.image=values.image;
 item.priceCents=p;item.updatedAt=t;
 if(previous!==p){item.priceUpdatedAt=t;d.priceHistory.push({itemId:item.id,oldPriceCents:previous,newPriceCents:p,changedAt:t});}
 if(!old)d.items.push(item);
 return item.id;
 }
 function archive(d,id,archived=true){const v=L.find(d.items,id);v.archivedAt=archived?M.now():null;v.updatedAt=M.now();}
 function remove(d,id){L.find(d.items,id);const affected=new Set(d.placements.filter(p=>p.itemId===id).map(p=>p.spaceId));d.items=d.items.filter(i=>i.id!==id);d.placements=d.placements.filter(p=>p.itemId!==id);d.priceHistory=d.priceHistory.filter(p=>p.itemId!==id);for(const sp of d.spaces)if(affected.has(sp.id)&&sp.stacked&&d.placements.filter(p=>p.spaceId===sp.id).length<2)delete sp.stacked;}
 function duplicates(d,v,except){return d.items.filter(i=>i.id!==except&&(v.barcode?.trim()&&i.barcode===v.barcode.trim()||norm(label(i))===norm(label(v))));}
 function search(d,q,archived=false){const query=norm(q);if(!query)return [];const terms=query.split(" ");return d.items.filter(i=>!!i.archivedAt===archived).map(i=>{const name=norm(i.name),full=norm(label(i)),code=norm(i.barcode),hay=norm([i.name,i.strength,i.presentation,i.activeIngredient,i.manufacturer,i.category,i.barcode].join(" "));const score=code&&code===query?100:full===query?95:name===query?90:full.startsWith(query)&&!terms.some(t=>/^\d/.test(t))?80:terms.every(t=>{if(!/^\d/.test(t))return hay.includes(t);let start=hay.indexOf(t);while(start!==-1){const before=hay[start-1]||"",after=hay[start+t.length]||"";if(!/[0-9.]/.test(before)&&!/[0-9.]/.test(after))return true;start=hay.indexOf(t,start+1);}return false;})?50:0;return {item:i,score};}).filter(v=>v.score).sort((a,b)=>b.score-a.score||label(a.item).localeCompare(label(b.item),"pt-BR")).map(v=>v.item);}
 function locations(d,id){return d.placements.filter(p=>p.itemId===id).map(p=>{const space=L.find(d.spaces,p.spaceId),shelf=L.find(d.shelves,space.shelfId),structure=L.find(d.structures,shelf.structureId),sector=L.find(d.sectors,structure.sectorId);const spaces=L.ordered(d.spaces.filter(x=>x.shelfId===shelf.id)),idx=spaces.findIndex(x=>x.id===space.id),total=spaces.reduce((a,b)=>a+b.relativeWidth,0),center=(spaces.slice(0,idx).reduce((a,b)=>a+b.relativeWidth,0)+space.relativeWidth/2)/total;return {placement:p,space,shelf,structure,sector,position:center<.34?"Lado esquerdo":center>.66?"Lado direito":"Centro",neighbors:spaces.filter((_,j)=>Math.abs(j-idx)===1).flatMap(s=>d.placements.filter(p=>p.spaceId===s.id).map(p=>L.find(d.items,p.itemId)))};});}
 function bulk(d,lines,spaceId){if(spaceId)L.find(d.spaces,spaceId);const result=[];for(const line of lines){const name=line.trim();if(!name)continue;const v={name,type:"product",priceCents:null};if(duplicates(d,v).length)throw Error("Possível duplicidade: "+name+". Nenhum item do lote foi aplicado.");const id=save(d,null,v);if(spaceId)L.attach(d,id,spaceId);result.push(id);}return result;}
 function distance(a,b){let row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(row[j]+1,next[j-1]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));row=next;}return row[b.length];}
 function similar(d,q,archived=false){const needle=norm(q);if(needle.length<4||needle.length>80||/\d/.test(needle)||search(d,q,archived).length)return [];const limit=needle.length<7?1:2;return d.items.filter(i=>!!i.archivedAt===archived).map(item=>({item,score:Math.min(distance(needle,norm(item.name).slice(0,100)),...norm(item.name).split(" ").filter(t=>t.length>2).slice(0,20).map(t=>distance(needle,t.slice(0,100))))})).filter(v=>v.score<=limit).sort((a,b)=>a.score-b.score||label(a.item).localeCompare(label(b.item),"pt-BR")).slice(0,8).map(v=>v.item);}
 function createAt(d,values,{spaceId=null,shelfId=null,index=null,stacked=false}={}){if(shelfId&&root.PetPosition)spaceId=root.PetPosition.place(d,shelfId,{spaceId,index:index??undefined,stacked});else{if(spaceId&&shelfId)throw Error("Selecione um único destino.");if(shelfId)spaceId=L.addSpace(d,shelfId);}if(spaceId&&stacked===true)root.PetPosition.setStack(d,spaceId,true);const id=save(d,null,values);if(spaceId)L.attach(d,id,spaceId);return id;}
 function unlocated(d,archived=false){const placed=new Set(d.placements.map(p=>p.itemId));return d.items.filter(i=>!!i.archivedAt===archived&&!placed.has(i.id));}
 function destinations(d){return L.ordered(d.sectors).flatMap(se=>L.ordered(d.structures.filter(st=>st.sectorId===se.id)).flatMap(st=>L.ordered(d.shelves.filter(sh=>sh.structureId===st.id)).flatMap(sh=>L.ordered(d.spaces.filter(sp=>sp.shelfId===sh.id)).map((sp,i)=>({id:sp.id,label:[se.name,st.name,sh.name,sp.label||"Espaço "+(i+1)].join(" / ")})))));}
 root.PetCatalog={fields,norm,label,money,save,archive,remove,duplicates,search,similar,createAt,locations,bulk,unlocated,destinations};
})(globalThis);
