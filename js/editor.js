"use strict";
(function(root){
 const L=root.PetLayout,M=root.PetModel;
 const types={shelf:"Estante",counter:"Balcão expositor",display:"Expositor",freezerVertical:"Freezer vertical",freezerHorizontal:"Freezer horizontal",custom:"Personalizado"};
 function create(host,api){
 let sectorId,structureId,shelfId,spaceId;const views=new Map();
 const el=(tag,t,c)=>{const x=document.createElement(tag);if(t!=null)x.textContent=t;if(c)x.className=c;return x;};
 const button=(t,fn,disabled=false)=>{const b=el("button",t);b.type="button";b.disabled=disabled||api.busy();b.onclick=fn;return b;};
 const row=p=>{const r=el("div",null,"fields");p.append(r);return r;};
 function field(p,t,v,type="text"){const l=el("label",t),x=el("input");x.type=type;x.value=v??"";if(type==="number")x.step="any";x.disabled=api.busy();l.append(x);p.append(l);return x;}
 function select(p,t,opts,v,fn){const l=el("label",t),x=el("select");for(const [id,name] of opts){const o=el("option",name);o.value=id;x.append(o);}x.value=v??"";x.disabled=api.busy();if(fn)x.onchange=()=>fn(x.value);l.append(x);p.append(l);return x;}
 const svg=(tag,attrs)=>{const x=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);return x;};
 const remove=(name,n)=>confirm("Remover "+name+"? "+n+" associação(ões) serão retiradas. Os produtos permanecem cadastrados.");
 function render(){
 host.replaceChildren();const d=api.data();if(!d?.sectors.length){host.append(el("p","Crie um setor físico para começar."));return;}
 const sectors=L.ordered(d.sectors);if(!sectors.some(v=>v.id===sectorId))sectorId=sectors[0].id;
 const sector=L.find(sectors,sectorId),ss=L.ordered(d.structures.filter(v=>v.sectorId===sectorId));if(!ss.some(v=>v.id===structureId))structureId=ss[0]?.id;
 const s=ss.find(v=>v.id===structureId),bar=row(host);
 select(bar,"Setor",sectors.map(v=>[v.id,v.name]),sectorId,v=>{sectorId=v;structureId=shelfId=spaceId=null;render();});
 const sn=field(bar,"Nome",sector.name),pw=field(bar,"Largura",sector.plan.width,"number"),ph=field(bar,"Profundidade",sector.plan.height,"number");
 bar.append(button("Aplicar setor",()=>api.change(n=>Object.assign(L.find(n.sectors,sectorId),{name:sn.value.trim(),plan:{...sector.plan,width:Number(pw.value),height:Number(ph.value)}}))),button("Excluir setor",()=>{if(remove(sector.name,L.impact(d,ss.flatMap(v=>L.spacesFor(d,v.id)))))api.change(n=>L.removeSector(n,sectorId));}));
 const add=row(host),kind=select(add,"Tipo",Object.entries(types),"shelf"),name=field(add,"Nome","");
 add.append(button("Adicionar estrutura",()=>api.change(n=>{structureId=L.addStructure(n,sectorId,kind.value,name.value.trim()||types[kind.value]);shelfId=spaceId=null;})));
 const grid=el("div",null,"editor-grid"),left=el("div",null,"panel"),right=el("div",null,"panel");grid.append(left,right);host.append(grid);
 left.append(el("h3","Planta do setor"),el("p","Arraste a estrutura ou selecione e ajuste pelos campos. A linha verde indica a face de acesso.","muted"));
 const plan=svg("svg",{viewBox:"0 0 "+sector.plan.width+" "+sector.plan.height,class:"plan","aria-label":"Planta editável"});left.append(plan);if(!views.has(sectorId))views.set(sectorId,{zoom:1,x:0,y:0});root.PetMapView.mount(left,plan,sector.plan.width,sector.plan.height,views.get(sectorId));
 const transform=g=>"rotate("+g.rotation+" "+(g.x+g.width/2)+" "+(g.y+g.depth/2)+")";
 function point(e){const p=plan.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(plan.getScreenCTM().inverse());}
 for(const v of ss){const g=v.footprint,group=svg("g",{transform:transform(g),role:"button",tabindex:api.busy()?-1:0,"aria-label":v.name,"aria-pressed":v.id===structureId});
 const rect=svg("rect",{x:g.x,y:g.y,width:g.width,height:g.depth,rx:3,fill:v.color||(v.type==="counter"?"#e9d9bf":v.type.startsWith("freezer")?"#c4e4ed":"#d9e4eb"),stroke:v.id===structureId?"#2563eb":"#7892a1","stroke-width":v.id===structureId?4:2});group.append(rect);
 const t=svg("text",{x:g.x+g.width/2,y:g.y+g.depth/2,"text-anchor":"middle","dominant-baseline":"middle","font-size":Math.min(18,g.depth*.3,g.width/Math.max(3,v.name.length)*1.5),fill:"#203340","pointer-events":"none"});t.textContent=v.name;group.append(t);
 const e={bottom:[g.x,g.y+g.depth,g.x+g.width,g.y+g.depth],top:[g.x,g.y,g.x+g.width,g.y],left:[g.x,g.y,g.x,g.y+g.depth],right:[g.x+g.width,g.y,g.x+g.width,g.y+g.depth]}[g.accessSide];group.append(svg("line",{x1:e[0],y1:e[1],x2:e[2],y2:e[3],stroke:"#176b5b","stroke-width":5,"pointer-events":"none"}));
 let drag=null;group.onpointerdown=e=>{if(api.busy()||e.button!==0)return;e.preventDefault();structureId=v.id;drag={p:point(e),dx:0,dy:0,id:e.pointerId};group.setPointerCapture(e.pointerId);};
 group.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;const p=point(e),b=L.bounds(g);drag.dx=Math.max(-b.left,Math.min(sector.plan.width-b.right,p.x-drag.p.x));drag.dy=Math.max(-b.top,Math.min(sector.plan.height-b.bottom,p.y-drag.p.y));group.setAttribute("transform","translate("+drag.dx+" "+drag.dy+") "+transform(g));};
 group.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return;const a=drag;drag=null;if(Math.abs(a.dx)+Math.abs(a.dy)<1){render();return;}if(!api.change(n=>{const x=L.find(n.structures,v.id).footprint;x.x+=a.dx;x.y+=a.dy;}))render();};
 group.onpointercancel=()=>{drag=null;render();};group.onkeydown=e=>{if(api.busy())return;const dirs={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5]};if(e.key==="Enter"||e.key===" "){e.preventDefault();structureId=v.id;render();}else if(dirs[e.key]){e.preventDefault();structureId=v.id;api.change(n=>{const x=L.find(n.structures,v.id).footprint;x.x+=dirs[e.key][0];x.y+=dirs[e.key][1];});}};plan.append(group);
 if(v.id===structureId&&!api.busy()){
 const handle=svg("rect",{x:g.x+g.width-7,y:g.y+g.depth-7,width:14,height:14,fill:"#2563eb",stroke:"#fff","stroke-width":2,transform:transform(g),class:"resize-handle"});plan.append(handle);
 let resized=null,active=false,origin=null;const angle=g.rotation*Math.PI/180,corner={x:g.x+g.width/2+Math.cos(angle)*g.width/2-Math.sin(angle)*g.depth/2,y:g.y+g.depth/2+Math.sin(angle)*g.width/2+Math.cos(angle)*g.depth/2};handle.onpointerdown=e=>{if(e.button!==0)return;e.stopPropagation();e.preventDefault();active=true;origin=point(e);resized=null;handle.setPointerCapture(e.pointerId);};
 handle.onpointermove=e=>{if(!active)return;const p=point(e),candidate=root.PetMapView.resize(g,{x:corner.x+p.x-origin.x,y:corner.y+p.y-origin.y}),b=L.bounds(candidate);if(b.left<-.00001||b.top<-.00001||b.right>sector.plan.width+.00001||b.bottom>sector.plan.height+.00001)return;resized=candidate;rect.setAttribute("x",candidate.x);rect.setAttribute("y",candidate.y);rect.setAttribute("width",candidate.width);rect.setAttribute("height",candidate.depth);group.setAttribute("transform",transform(candidate));handle.setAttribute("x",candidate.x+candidate.width-7);handle.setAttribute("y",candidate.y+candidate.depth-7);handle.setAttribute("transform",transform(candidate));};
 handle.onpointerup=()=>{if(!active)return;active=false;if(resized){if(!api.change(n=>Object.assign(L.find(n.structures,v.id).footprint,resized)))render();}else render();};handle.onpointercancel=()=>{active=false;render();};
 }
 }
 if(ss.some((v,i)=>ss.slice(i+1).some(w=>L.overlap(v.footprint,w.footprint))))left.append(el("p","Possível sobreposição de estruturas.","warning"));
 right.append(el("h3","Estrutura selecionada"));if(!s)return;
 select(right,"Estrutura",ss.map(v=>[v.id,v.name]),structureId,v=>{structureId=v;shelfId=spaceId=null;render();});
 const r=row(right),nm=field(r,"Nome",s.name),tp=select(r,"Tipo",Object.entries(types),s.type),target=select(r,"Setor",sectors.map(v=>[v.id,v.name]),sectorId),vw=select(r,"Vista",[["front","Frontal"],["top","Superior"]],s.view),color=field(r,"Cor (#RRGGBB)",s.color);
 const g=s.footprint,geo=row(right),x=field(geo,"X",g.x,"number"),y=field(geo,"Y",g.y,"number"),w=field(geo,"Largura",g.width,"number"),h=field(geo,"Profundidade",g.depth,"number"),a=field(geo,"Rotação °",g.rotation,"number"),access=select(geo,"Acesso",[["top","Superior"],["bottom","Inferior"],["left","Esquerda"],["right","Direita"]],g.accessSide);
 row(right).append(button("Aplicar estrutura",()=>{const to=target.value;if(api.change(n=>Object.assign(L.find(n.structures,s.id),{name:nm.value.trim(),type:tp.value,sectorId:to,view:vw.value,color:color.value.trim()||null,footprint:{x:Number(x.value),y:Number(y.value),width:Number(w.value),depth:Number(h.value),rotation:Number(a.value),accessSide:access.value}}))){sectorId=to;structureId=s.id;render();}}),button("Girar 90°",()=>api.change(n=>{L.find(n.structures,s.id).footprint.rotation=(g.rotation+90)%360;})),button("Duplicar vazia",()=>api.change(n=>{structureId=L.duplicate(n,s.id);})),button("Excluir",()=>{if(remove(s.name,L.impact(d,L.spacesFor(d,s.id))))api.change(n=>M.removeStructure(n,s.id));}));
 right.append(el("h3",s.view==="top"?"Compartimentos":"Prateleiras"));const shelves=L.ordered(d.shelves.filter(v=>v.structureId===s.id));
 right.append(button("Adicionar nível",()=>api.change(n=>{shelfId=L.addShelf(n,s.id,"Prateleira "+(shelves.length+1));spaceId=L.addSpace(n,shelfId);})));
 if(!shelves.some(v=>v.id===shelfId))shelfId=shelves[0]?.id;
 for(const sh of shelves){const block=el("div",null,"shelf-row");block.append(button(sh.name,()=>{shelfId=sh.id;spaceId=null;render();}));const spaces=el("div",null,"spaces");spaces.style.minHeight=Math.min(240,Math.max(50,sh.relativeHeight*65))+"px";block.append(spaces);
 for(const sp of L.ordered(d.spaces.filter(v=>v.shelfId===sh.id))){const items=d.placements.filter(p=>p.spaceId===sp.id).map(p=>L.find(d.items,p.itemId));const b=button(sp.label||(items.length?items.map(i=>i.name+(i.archivedAt?" (arquivado)":"")).join(" · "):"Vazio"),()=>{shelfId=sh.id;spaceId=sp.id;render();});b.className="space"+(sp.id===spaceId?" selected":"");b.style.flex=sp.relativeWidth+" 1 0";if(sp.color)b.style.backgroundColor=sp.color;b.title=items.map(i=>i.name).join(", ");if(items[0]?.image){const img=el("img",null,"shelf-photo");img.src=root.PetImages.src(items[0].image);img.alt=items[0].name;b.prepend(img);}spaces.append(b);}right.append(block);}
 const sh=shelves.find(v=>v.id===shelfId);if(!sh)return;
 const sr=row(right),shn=field(sr,"Prateleira",sh.name),shh=field(sr,"Altura relativa",sh.relativeHeight,"number");sr.append(button("Aplicar",()=>api.change(n=>Object.assign(L.find(n.shelves,sh.id),{name:shn.value.trim(),relativeHeight:Number(shh.value)}))),button("↑",()=>api.change(n=>L.moveOrder(n.shelves.filter(v=>v.structureId===s.id),sh.id,-1))),button("↓",()=>api.change(n=>L.moveOrder(n.shelves.filter(v=>v.structureId===s.id),sh.id,1))),button("Excluir nível",()=>{if(remove(sh.name,L.impact(d,d.spaces.filter(v=>v.shelfId===sh.id).map(v=>v.id))))api.change(n=>L.removeShelf(n,sh.id));}));
 right.append(button("Adicionar espaço",()=>api.change(n=>{spaceId=L.addSpace(n,sh.id);})),button("Cadastrar em novo espaço",()=>api.createProduct({shelfId:sh.id,label:s.name+" / "+sh.name+" / novo espaço"})));
 const sp=d.spaces.find(v=>v.id===spaceId&&v.shelfId===sh.id);if(!sp)return;
 const spr=row(right),label=field(spr,"Identificação",sp.label),sw=field(spr,"Largura relativa",sp.relativeWidth,"number"),sc=field(spr,"Cor (#RRGGBB)",sp.color);spr.append(button("Aplicar espaço",()=>api.change(n=>Object.assign(L.find(n.spaces,sp.id),{label:label.value.trim()||null,relativeWidth:Number(sw.value),color:sc.value.trim()||null}))),button("←",()=>api.change(n=>L.moveOrder(n.spaces.filter(v=>v.shelfId===sh.id),sp.id,-1))),button("→",()=>api.change(n=>L.moveOrder(n.spaces.filter(v=>v.shelfId===sh.id),sp.id,1))),button("Excluir espaço",()=>{if(remove("espaço",L.impact(d,[sp.id])))api.change(n=>L.removeSpace(n,sp.id));}));
 right.append(button("Cadastrar produto neste espaço",()=>api.createProduct({spaceId:sp.id,label:s.name+" / "+sh.name+" / "+(sp.label||"Espaço "+(sp.order+1))})));const ar=row(right),available=d.items.filter(i=>!i.archivedAt&&!d.placements.some(p=>p.itemId===i.id&&p.spaceId===sp.id)),item=select(ar,"Associar produto",available.map(i=>[i.id,i.name+(i.strength?" "+i.strength:"")]),available[0]?.id);
 ar.append(button("Associar",()=>api.change(n=>L.attach(n,item.value,sp.id)),!available.length));
 for(const p of d.placements.filter(p=>p.spaceId===sp.id))row(right).append(el("span",L.find(d.items,p.itemId).name),button("Retirar associação",()=>{if(confirm("Retirar somente esta localização?"))api.change(n=>{n.placements=n.placements.filter(v=>v.id!==p.id);});}));
 }
 return {render,reset(){sectorId=structureId=shelfId=spaceId=null;views.clear();}};
 }
 root.PetEditor={create};
})(globalThis);
