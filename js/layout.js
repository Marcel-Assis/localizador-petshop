"use strict";
(function(root){
 const M=root.PetModel, ordered=a=>a.slice().sort((a,b)=>a.order-b.order),clone=v=>JSON.parse(JSON.stringify(v));
 const find=(a,id)=>{const v=a.find(x=>x.id===id);if(!v)throw Error("Registro não encontrado.");return v;};
 const next=a=>a.reduce((m,v)=>Math.max(m,v.order),-1)+1;
 function addStructure(d,sectorId,type,name){const {plan}=find(d.sectors,sectorId),id=M.uid();d.structures.push({id,sectorId,type,name,order:next(d.structures.filter(v=>v.sectorId===sectorId)),relativeWidth:1,relativeHeight:1,color:null,view:type==="freezerHorizontal"?"top":"front",footprint:{x:0,y:0,width:Math.min(plan.width/4,250),depth:Math.min(plan.height/6,100),rotation:0,accessSide:"bottom"}});return id;}
 function addShelf(d,structureId,name){find(d.structures,structureId);const id=M.uid();d.shelves.push({id,structureId,name,order:next(d.shelves.filter(v=>v.structureId===structureId)),relativeHeight:1});return id;}
 function addSpace(d,shelfId,label=null){find(d.shelves,shelfId);const id=M.uid();d.spaces.push({id,shelfId,label,order:next(d.spaces.filter(v=>v.shelfId===shelfId)),relativeWidth:1,color:null});return id;}
 function spacesFor(d,id){const sh=new Set(d.shelves.filter(v=>v.structureId===id).map(v=>v.id));return d.spaces.filter(v=>sh.has(v.shelfId)).map(v=>v.id);}
 function impact(d,ids){const s=new Set(ids);return d.placements.filter(v=>s.has(v.spaceId)).length;}
 function removeSpace(d,id){find(d.spaces,id);d.placements=d.placements.filter(v=>v.spaceId!==id);d.spaces=d.spaces.filter(v=>v.id!==id);}
 function removeShelf(d,id){find(d.shelves,id);for(const sp of d.spaces.filter(v=>v.shelfId===id))removeSpace(d,sp.id);d.shelves=d.shelves.filter(v=>v.id!==id);}
 function removeSector(d,id){find(d.sectors,id);for(const s of d.structures.filter(v=>v.sectorId===id))M.removeStructure(d,s.id);d.sectors=d.sectors.filter(v=>v.id!==id);}
 function duplicate(d,id){const s=find(d.structures,id),newId=addStructure(d,s.sectorId,s.type,s.name+" (cópia)");Object.assign(find(d.structures,newId),{relativeWidth:s.relativeWidth,relativeHeight:s.relativeHeight,color:s.color,view:s.view,footprint:clone(s.footprint)});for(const sh of ordered(d.shelves.filter(v=>v.structureId===id))){const a=addShelf(d,newId,sh.name);find(d.shelves,a).relativeHeight=sh.relativeHeight;for(const sp of ordered(d.spaces.filter(v=>v.shelfId===sh.id))){const b=addSpace(d,a,sp.label);Object.assign(find(d.spaces,b),{relativeWidth:sp.relativeWidth,color:sp.color});}}return newId;}
 function moveOrder(a,id,delta){const s=ordered(a),i=s.findIndex(v=>v.id===id),j=i+delta;if(i<0||j<0||j>=s.length)return;[s[i],s[j]]=[s[j],s[i]];s.forEach((v,k)=>v.order=k);}
 function restore(current,snapshot){return M.transact(current,d=>Object.assign(d,clone(snapshot)));}
 function bounds(g){const a=g.rotation*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a)),w=c*g.width+s*g.depth,h=s*g.width+c*g.depth;return {left:g.x+g.width/2-w/2,right:g.x+g.width/2+w/2,top:g.y+g.depth/2-h/2,bottom:g.y+g.depth/2+h/2};}
 function overlap(a,b){const A=bounds(a),B=bounds(b);return A.left<B.right-1e-6&&A.right>B.left+1e-6&&A.top<B.bottom-1e-6&&A.bottom>B.top+1e-6;}
 function attach(d,itemId,spaceId){find(d.items,itemId);find(d.spaces,spaceId);if(d.placements.some(p=>p.itemId===itemId&&p.spaceId===spaceId))throw Error("Associação já existe.");d.placements.push({id:M.uid(),itemId,spaceId});}
 function addElement(d,sectorId,type,name){const p=find(d.sectors,sectorId).plan,id=M.uid();p.elements.push({id,type,name,x:0,y:0,width:Math.min(p.width/4,180),height:Math.min(p.height/8,type==="wall"?12:45)});return id;}
 function movePlacement(d,placementId,destination){const p=find(d.placements,placementId);find(d.spaces,destination);if(p.spaceId===destination)return;if(d.placements.some(v=>v.id!==p.id&&v.itemId===p.itemId&&v.spaceId===destination))throw Error("Produto já está no destino. Retire apenas o vínculo de origem se necessário.");p.spaceId=destination;if(find(d.spaces,destination).stacked){d.placements=d.placements.filter(v=>v.id!==p.id);d.placements.push(p);}}
 function relocateAll(d,source,destination){find(d.spaces,source);find(d.spaces,destination);if(source===destination)throw Error("Escolha outro espaço.");const moving=d.placements.filter(p=>p.spaceId===source);for(const p of moving)movePlacement(d,p.id,destination);return moving.length;}
 root.PetLayout={ordered,find,addStructure,addShelf,addSpace,spacesFor,impact,removeSpace,removeShelf,removeSector,duplicate,moveOrder,restore,bounds,overlap,attach,addElement,movePlacement,relocateAll};
})(globalThis);
