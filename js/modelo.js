"use strict";
(function(root){
 const arrays=["sectors","structures","shelves","spaces","items","placements","priceHistory"];
 const types=["shelf","counter","display","freezerVertical","freezerHorizontal","custom"];
 const fail=(path,msg)=>{throw new Error(path+": "+msg);};
 const check=(ok,p,m)=>{if(!ok)fail(p,m);};
 const obj=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
 const str=v=>typeof v==="string"&&v.trim().length>0;
 const optional=v=>v==null||typeof v==="string";
 const positive=v=>Number.isFinite(v)&&v>0;
 const finite=v=>Number.isFinite(v);
 const int=v=>Number.isSafeInteger(v)&&v>=0;
 const date=v=>typeof v==="string"&&Number.isFinite(Date.parse(v));
 const price=v=>v===null||int(v);
 const clone=v=>JSON.parse(JSON.stringify(v));
 const uid=()=>Array.from(root.crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,"0")).join("");
 const now=()=>new Date().toISOString();
 function empty(){return {schemaVersion:1,revision:0,updatedAt:now(),settings:{currency:"BRL"},...Object.fromEntries(arrays.map(k=>[k,[]]))};}
 function image(v,p){
  if(v===null||v===undefined)return;
  check(obj(v)&&["image/jpeg","image/png","image/webp"].includes(v.mime),p,"imagem raster inválida");
  check(int(v.width)&&v.width>0&&v.width<=640&&int(v.height)&&v.height>0&&v.height<=640,p,"dimensões de imagem inválidas");
  check(int(v.byteLength)&&v.byteLength>0&&v.byteLength<=102400,p,"tamanho de imagem inválido");
  check(typeof v.base64==="string"&&v.base64.length===4*Math.ceil(v.byteLength/3)&&/^[A-Za-z0-9+/]+={0,2}$/.test(v.base64),p,"base64 inválido");
  let raw;try{raw=atob(v.base64);}catch(e){fail(p,"base64 inválido");}
  check(raw.length===v.byteLength,p,"tamanho incompatível");
  const signature=v.mime==="image/jpeg"?raw.charCodeAt(0)===255&&raw.charCodeAt(1)===216&&raw.charCodeAt(2)===255:v.mime==="image/png"?raw.startsWith("\x89PNG\r\n\x1a\n"):raw.startsWith("RIFF")&&raw.slice(8,12)==="WEBP";
  check(signature,p,"assinatura raster inválida");
 }
 function validate(d){
  check(obj(d),"documento","objeto esperado");
  check(d.schemaVersion===1,"schemaVersion","versão desconhecida; original preservado");
  check(int(d.revision)&&date(d.updatedAt),"documento","revisão/data inválidas");
  check(obj(d.settings)&&d.settings.currency==="BRL","settings","moeda inválida");
  for(const k of arrays)check(Array.isArray(d[k]),k,"lista obrigatória");
  const ids=new Set(), index={};
  for(const k of arrays.filter(k=>k!=="priceHistory")){
   index[k]=new Map();
   d[k].forEach((v,i)=>{const p=k+"["+i+"]";check(obj(v)&&str(v.id),p,"ID inválido");check(!ids.has(v.id),p,"ID repetido");ids.add(v.id);index[k].set(v.id,v);});
  }
  function ref(k,id,p){check(index[k].has(id),p,"referência inexistente");return index[k].get(id);}
  function named(v,p){check(str(v.name)&&int(v.order),p,"nome/ordem inválidos");}
  function color(v,p){check(v==null||/^#[0-9a-f]{6}$/i.test(v),p,"cor inválida");}
  d.sectors.forEach((v,i)=>{const p="sectors["+i+"]";named(v,p);color(v.color,p);check(obj(v.plan)&&positive(v.plan.width)&&positive(v.plan.height)&&Array.isArray(v.plan.elements),p,"planta inválida");v.plan.elements.forEach((e,j)=>{const q=p+".plan.elements["+j+"]";check(obj(e)&&str(e.id)&&!ids.has(e.id),q,"ID inválido ou repetido");ids.add(e.id);check(["wall","door","entrance","reference"].includes(e.type)&&str(e.name),q,"tipo/nome inválido");check(finite(e.x)&&finite(e.y)&&positive(e.width)&&positive(e.height)&&e.x>=0&&e.y>=0&&e.x+e.width<=v.plan.width&&e.y+e.height<=v.plan.height,q,"referência fora da planta");});});
  d.structures.forEach((v,i)=>{const p="structures["+i+"]";named(v,p);color(v.color,p);const s=ref("sectors",v.sectorId,p);check(types.includes(v.type)&&["front","top"].includes(v.view)&&positive(v.relativeWidth)&&positive(v.relativeHeight),p,"estrutura inválida");
   const g=v.footprint;check(obj(g)&&finite(g.x)&&finite(g.y)&&positive(g.width)&&positive(g.depth)&&finite(g.rotation)&&["top","bottom","left","right"].includes(g.accessSide),p,"geometria inválida");
   const a=g.rotation*Math.PI/180, w=Math.abs(Math.cos(a))*g.width+Math.abs(Math.sin(a))*g.depth,h=Math.abs(Math.sin(a))*g.width+Math.abs(Math.cos(a))*g.depth,cx=g.x+g.width/2,cy=g.y+g.depth/2;
   check(cx-w/2>=-0.00001&&cy-h/2>=-0.00001&&cx+w/2<=s.plan.width+0.00001&&cy+h/2<=s.plan.height+0.00001,p,"estrutura fora da planta");
  });
  d.shelves.forEach((v,i)=>{const p="shelves["+i+"]";named(v,p);ref("structures",v.structureId,p);check(positive(v.relativeHeight),p,"altura inválida");});
  d.spaces.forEach((v,i)=>{const p="spaces["+i+"]";ref("shelves",v.shelfId,p);check(int(v.order)&&positive(v.relativeWidth)&&optional(v.label),p,"espaço inválido");check(v.stacked===undefined||typeof v.stacked==="boolean",p,"empilhamento inválido");color(v.color,p);});
  d.items.forEach((v,i)=>{const p="items["+i+"]";check(str(v.name)&&["medicine","product"].includes(v.type),p,"nome/tipo inválido");check(price(v.priceCents)&&date(v.updatedAt)&&(v.priceUpdatedAt===null||date(v.priceUpdatedAt)),p,"preço/data inválidos");for(const k of ["strength","activeIngredient","manufacturer","category","presentation","barcode","notes"])check(optional(v[k]),p,k+" inválido");color(v.referenceColor,p);check(v.archivedAt==null||date(v.archivedAt),p,"data de arquivamento inválida");image(v.image,p+".image");});
  const pairs=new Map();
  d.placements.forEach((v,i)=>{const p="placements["+i+"]";ref("items",v.itemId,p);ref("spaces",v.spaceId,p);if(!pairs.has(v.itemId))pairs.set(v.itemId,new Set());check(!pairs.get(v.itemId).has(v.spaceId),p,"associação repetida");pairs.get(v.itemId).add(v.spaceId);});
  d.priceHistory.forEach((v,i)=>{const p="priceHistory["+i+"]";check(obj(v),p,"registro inválido");ref("items",v.itemId,p);check(price(v.oldPriceCents)&&price(v.newPriceCents)&&v.oldPriceCents!==v.newPriceCents&&date(v.changedAt),p,"histórico inválido");});
  return d;
 }
 async function validateImages(d){
  validate(d);
  for(const item of d.items){if(!item.image)continue;const img=new Image();img.src="data:"+item.image.mime+";base64,"+item.image.base64;try{await img.decode();}catch(e){fail(item.id,"imagem não decodificável");}check(img.naturalWidth===item.image.width&&img.naturalHeight===item.image.height,item.id,"dimensões reais incompatíveis");}
  return d;
 }
 function parse(raw){return validate(JSON.parse(raw));}
 function serialize(d){return JSON.stringify(validate(d),null,2)+"\n";}
 function transact(base,mutate){validate(base);const next=clone(base);mutate(next);next.revision=base.revision+1;next.updatedAt=now();return validate(next);}
 function newItem(name,type,priceCents=null){const t=now();return {id:uid(),name,type,priceCents,priceUpdatedAt:priceCents===null?null:t,updatedAt:t,strength:null,activeIngredient:null,manufacturer:null,category:null,presentation:null,barcode:null,notes:null,referenceColor:null,image:null};}
 function addItem(d,item){d.items.push(item);if(item.priceCents!==null)d.priceHistory.push({itemId:item.id,oldPriceCents:null,newPriceCents:item.priceCents,changedAt:item.updatedAt});}
 function removeStructure(d,id){const shelves=new Set(d.shelves.filter(v=>v.structureId===id).map(v=>v.id));const spaces=new Set(d.spaces.filter(v=>shelves.has(v.shelfId)).map(v=>v.id));d.placements=d.placements.filter(v=>!spaces.has(v.spaceId));d.spaces=d.spaces.filter(v=>!spaces.has(v.id));d.shelves=d.shelves.filter(v=>!shelves.has(v.id));d.structures=d.structures.filter(v=>v.id!==id);}
 function parsePrice(s){s=s.trim();if(!s)return null;check(/^\d+(,\d{1,2})?$/.test(s),"preço","use formato 19,90");const [whole,dec=""]=s.split(",");const cents=Number(whole)*100+Number(dec.padEnd(2,"0"));check(int(cents),"preço","valor inválido");return cents;}
 root.PetModel={empty,validate,validateImages,parse,serialize,transact,uid,now,newItem,addItem,removeStructure,parsePrice};
})(globalThis);
