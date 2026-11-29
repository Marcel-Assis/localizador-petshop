"use strict";
(function(root){
 const src=v=>v?"data:"+v.mime+";base64,"+v.base64:"";
 const encode=(canvas,quality)=>new Promise((resolve,reject)=>canvas.toBlob(b=>b&&b.type==="image/jpeg"?resolve(b):reject(Error("Falha ao codificar imagem.")),"image/jpeg",quality));
 async function compress(file,crop=null){
 if(!["image/png","image/jpeg","image/webp"].includes(file.type)||file.size>20*1024*1024)throw Error("Use PNG, JPEG ou WebP de até 20 MiB.");
 const url=URL.createObjectURL(file),img=new Image();try{
 img.src=url;await img.decode();const iw=img.naturalWidth,ih=img.naturalHeight;if(!iw||!ih||iw*ih>24000000)throw Error("Dimensões inválidas ou superiores a 24 megapixels.");
 const r=crop||{x:0,y:0,w:iw,h:ih};if(![r.x,r.y,r.w,r.h].every(Number.isFinite)||r.x<0||r.y<0||r.w<1||r.h<1||r.x+r.w>iw||r.y+r.h>ih)throw Error("Recorte fora da imagem.");
 for(const side of [640,512,400,320]){const scale=Math.min(1,side/Math.max(r.w,r.h)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(r.w*scale));c.height=Math.max(1,Math.round(r.h*scale));const ctx=c.getContext("2d");if(!ctx)throw Error("Canvas indisponível.");ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,r.x,r.y,r.w,r.h,0,0,c.width,c.height);
 for(const quality of [.88,.75,.62]){const b=await encode(c,quality);if(b.size>102400)continue;const bytes=new Uint8Array(await b.arrayBuffer());let binary="";for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));return {mime:b.type,base64:btoa(binary),width:c.width,height:c.height,byteLength:b.size};}}
 throw Error("Imagem grande demais; tente um recorte menor.");
 }finally{URL.revokeObjectURL(url);}
 }
 function blob(v){const raw=atob(v.base64),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));return new Blob([bytes],{type:v.mime});}
 root.PetImages={src,compress,blob};
})(globalThis);
