"use strict";
const executarTestes = (async function(M,S,fixture){
 let count=0;const assert=(ok,msg)=>{if(!ok)throw Error(msg);count++;};
 const reject=async(fn,msg)=>{let failed=false;try{await fn();}catch(e){failed=true;}assert(failed,msg);};
 const v=JSON.parse(fixture);M.validate(v);assert(M.parse(M.serialize(v)).items.length===3,"round trip");
 assert(M.parsePrice("19,9")===1990&&M.parsePrice("0")===0&&M.parsePrice("")===null,"price");
 await reject(()=>M.parsePrice("1.000"),"ambiguous price");
 await reject(()=>M.transact(v,d=>d.items.push(d.items[0])),"duplicate");
 await reject(()=>M.transact(v,d=>d.placements[0].spaceId="missing"),"reference");
 await reject(()=>M.transact(v,d=>d.structures[0].footprint.x=-999),"geometry");
 await reject(()=>M.parse('{"schemaVersion":2}'),"future version");
 await reject(()=>M.parse("{"),"truncated");
 assert(v.items.length===3&&v.placements[0].spaceId==="space-demo-1","original preserved");
 const moved=M.transact(v,d=>d.structures[0].footprint.x+=50);
 assert(JSON.stringify(moved.items)===JSON.stringify(v.items)&&JSON.stringify(moved.placements)===JSON.stringify(v.placements),"move preserves catalog");
 const removed=M.transact(v,d=>M.removeStructure(d,d.structures[0].id));assert(removed.items.length===3&&removed.placements.length===1,"remove preserves items");
 function memDir(){
  const files=new Map(),dirs=new Map();const state={failBackup:false,failMain:false,corruptMain:false,writes:0};
  const missing=()=>Object.assign(new Error("missing"),{name:"NotFoundError"});
  function handle(name){return {getFile:async()=>({text:async()=>files.get(name)}),createWritable:async()=>{let staged;return {write:async raw=>{if(state.failMain&&name==="petshop.json")throw Error("write failure");staged=raw;},close:async()=>{files.set(name,state.corruptMain&&name==="petshop.json"?"{":staged);state.writes++;},abort:async()=>{}};}};}
  return {files,dirs,state,getFileHandle:async(name,opt)=>{if(!files.has(name)){if(!opt?.create)throw missing();files.set(name,"");}return handle(name);},getDirectoryHandle:async(name,opt)=>{if(state.failBackup)throw Error("backup unavailable");if(!dirs.has(name)){if(!opt?.create)throw missing();dirs.set(name,memDir());}return dirs.get(name);}};
 }
 const validate=async d=>M.validate(d);
 const dir=memDir();const opened=await S.open(dir,validate);assert(opened.data===null,"new folder");
 const session=S.createSession(opened,validate);await session.save(v);assert(M.parse(dir.files.get("petshop.json")).revision===0,"save verified");
 await session.save(moved);assert(dir.dirs.get("backups").files.size===1,"backup");
 assert([...dir.dirs.get("backups").files.values()][0]===M.serialize(v),"backup exact");
 const newer=M.transact(moved,d=>d.items[0].name="Renamed");
 dir.state.failBackup=true;await reject(()=>session.save(newer),"backup failure");assert(dir.files.get("petshop.json")===M.serialize(moved),"backup failure preserves main");dir.state.failBackup=false;
 dir.files.set("petshop.json",M.serialize(newer));await reject(()=>session.save(newer),"external conflict");
 const session2=S.createSession(await S.open(dir,validate),validate);const latest=M.transact(newer,d=>d.items[0].name="New");
 dir.state.failMain=true;await reject(()=>session2.save(latest),"write fails");assert(session2.uncertain&&dir.files.get("petshop.json")===M.serialize(newer),"write failure retains main and blocks retry");
 dir.state.failMain=false;const session3=S.createSession(await S.open(dir,validate),validate);dir.state.corruptMain=true;await reject(()=>session3.save(latest),"verify fails");assert(session3.uncertain&&[...dir.dirs.get("backups").files.values()].includes(M.serialize(newer)),"verify failure retains backup");
 await reject(()=>S.open(dir,validate),"corrupt main rejected");
 const large=M.transact(v,d=>{for(let i=0;i<1000;i++)M.addItem(d,M.newItem("Produto fictício "+i,"product"));});assert(M.parse(M.serialize(large)).items.length===1003,"1000 items roundtrip");
 return count;
});
