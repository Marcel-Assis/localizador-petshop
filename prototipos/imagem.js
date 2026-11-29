"use strict";
(() => {
 const $=id=>document.getElementById(id);
 const supported=new Set(["image/png","image/jpeg","image/webp"]);
 const maxBytes=100*1024;
 let photo=null, busy=false;
 const status=message=>{$("status").textContent=message;};
 function render(){const el=$("preview");el.hidden=!photo;if(photo)el.src="data:"+photo.mime+";base64,"+photo.base64;else el.removeAttribute("src");$("remove").disabled=busy||!photo;$("export").disabled=busy||!photo;$("file").disabled=busy;}
 const encode=(canvas,type,quality)=>new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("Não foi possível codificar a imagem.")),type,quality));
 async function compress(file){
  if(!supported.has(file.type)||file.size>20*1024*1024)throw new Error("Use PNG, JPEG ou WebP de até 20 MiB.");
  const url=URL.createObjectURL(file);const img=new Image();
  try{
   img.src=url;await img.decode();
   if(!img.naturalWidth||!img.naturalHeight||img.naturalWidth*img.naturalHeight>24000000)throw new Error("Dimensões inválidas ou acima de 24 megapixels.");
   for(const side of [640,512,400,320]){
    const scale=Math.min(1,side/Math.max(img.naturalWidth,img.naturalHeight));
    const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
    const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Canvas indisponível.");
    ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
    for(const quality of [0.88,0.75,0.62]){
     const blob=await encode(canvas,"image/jpeg",quality);
     if(blob.size>maxBytes||blob.type!=="image/jpeg")continue;
     const bytes=new Uint8Array(await blob.arrayBuffer());let binary="";for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
     return {mime:blob.type,base64:btoa(binary),width:canvas.width,height:canvas.height,byteLength:blob.size};
    }
   }
   throw new Error("Imagem não coube no limite de teste. Use um recorte menor.");
  }finally{URL.revokeObjectURL(url);}
 }
 async function accept(file){if(!file||busy)return;busy=true;render();status("Processando localmente...");
  try{const candidate=await compress(file);photo=candidate;status("Prévia pronta: "+photo.width+" × "+photo.height+" px, "+Math.ceil(photo.byteLength/1024)+" KiB. Confira a legibilidade.");}
  catch(e){status("Não foi possível carregar: "+e.message+". Imagem anterior preservada.");}
  finally{busy=false;render();}
 }
 $("form").addEventListener("paste",event=>{const item=Array.from(event.clipboardData?.items||[]).find(i=>i.kind==="file"&&i.type.startsWith("image/"));if(!item)return;const file=item.getAsFile();if(!file)return;event.preventDefault();accept(file);});
 $("drop").addEventListener("dragover",e=>e.preventDefault());$("drop").addEventListener("drop",e=>{e.preventDefault();accept(e.dataTransfer.files[0]);});
 $("file").addEventListener("change",()=>{const file=$("file").files[0];$("file").value="";accept(file);});
 $("remove").addEventListener("click",()=>{if(!confirm("Remover a imagem de teste?"))return;photo=null;render();status("Imagem removida.");});
 $("export").addEventListener("click",()=>{if(!photo||busy)return;const data={format:"pet-localiza-image-test-v1",name:$("name").value,image:photo};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="imagem-teste.local.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status("Download solicitado; confira o arquivo. Não há confirmação de gravação.");});
 render();
})();
