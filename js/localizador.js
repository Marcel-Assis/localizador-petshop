"use strict";
(function(root){
 const L=root.PetLayout,C=root.PetCatalog,I=root.PetImages;
 const el=(tag,t,cls)=>{const n=document.createElement(tag);if(t!=null)n.textContent=t;if(cls)n.className=cls;return n;};
 const svg=(tag,attrs)=>{const n=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n;};
 function render(d,loc,itemId){
 const grid=el("div",null,"locator-grid"),left=el("div",null,"panel locator-plan"),right=el("div",null,"panel locator-shelves");grid.append(left,right);
 left.append(el("h3","1. Encontre a estrutura"),el("p",loc.sector.name,"map-caption"));const p=loc.sector.plan,plan=svg("svg",{viewBox:"0 0 "+p.width+" "+p.height,class:"plan","aria-label":"Localização na planta"});left.append(plan);root.PetMapView.mount(left,plan,p.width,p.height,{zoom:1,x:0,y:0});
 const sector=loc.sector;
 for(const e of sector.plan.elements){const g=svg("g",{"pointer-events":"none"});g.append(svg("rect",{x:e.x,y:e.y,width:e.width,height:e.height,fill:e.type==="wall"?"#526775":e.type==="door"?"#f5d8a4":"#e1e9ed",stroke:"#718695","stroke-dasharray":e.type==="wall"?"none":"5 3"}));const t=svg("title",{});t.textContent=e.name;g.append(t);if(e.type!=="wall"){const l=svg("text",{x:e.x+e.width/2,y:e.y+e.height/2,"text-anchor":"middle","dominant-baseline":"middle","font-size":Math.min(14,e.height*.55),fill:"#203340"});l.textContent=e.name;g.append(l);}plan.append(g);}
 for(const s of L.ordered(d.structures.filter(s=>s.sectorId===loc.sector.id))){const g=s.footprint,active=s.id===loc.structure.id,group=svg("g",{transform:"rotate("+g.rotation+" "+(g.x+g.width/2)+" "+(g.y+g.depth/2)+")"});group.append(svg("rect",{x:g.x,y:g.y,width:g.width,height:g.depth,rx:4,fill:active?"#bbf7d0":s.color||"#dbe5eb",stroke:active?"#15803d":"#94a3b8","stroke-width":active?6:2}));const label=svg("text",{x:g.x+g.width/2,y:g.y+g.depth/2,"text-anchor":"middle","dominant-baseline":"middle","font-size":Math.min(20,g.depth*.3,g.width/Math.max(3,s.name.length)*1.5),fill:"#203340","font-weight":active?"bold":"normal"});label.textContent=s.name;group.append(label);const t=svg("title",{});t.textContent=s.name;group.append(t);plan.append(group);}
 right.append(el("h3","2. Encontre o produto"),el("p",loc.structure.name+(loc.structure.view==="top"?" · Vista superior":" · Vista frontal"),"map-caption"));
 const scroll=el("div",null,"shelf-scroll");right.append(scroll);
 for(const sh of L.ordered(d.shelves.filter(s=>s.structureId===loc.structure.id))){const row=el("div",null,"shelf-row"+(sh.id===loc.shelf.id?" target-shelf":"")),slots=el("div",null,"spaces");row.append(el("strong",sh.name),slots);slots.style.minHeight=Math.min(240,Math.max(65,sh.relativeHeight*80))+"px";
 for(const sp of L.ordered(d.spaces.filter(s=>s.shelfId===sh.id))){const active=sp.id===loc.space.id,items=d.placements.filter(p=>p.spaceId===sp.id).map(p=>L.find(d.items,p.itemId)),chosen=active?items.find(i=>i.id===itemId):(items.find(i=>!i.archivedAt)||items[0]),box=el("div",null,"space locator-space"+(active?" located-space":""));box.style.flex=sp.relativeWidth+" 1 0";if(!active&&sp.color)box.style.backgroundColor=sp.color;box.title=items.map(C.label).join(" · ")||"Vazio";
 if(chosen?.image){const img=el("img",null,"shelf-photo");img.src=I.src(chosen.image);img.alt=C.label(chosen);img.loading="lazy";box.append(img);}
 box.append(el("span",chosen?C.label(chosen)+(chosen.archivedAt?" (arquivado)":""):sp.label||"Vazio"));if(items.length>1)box.append(el("small",(items.length-1)+" outro(s)"));if(active)box.append(el("strong","LOCALIZADO"));slots.append(box);}
 scroll.append(row);}
 return grid;
 }
 root.PetLocator={render};
})(globalThis);
