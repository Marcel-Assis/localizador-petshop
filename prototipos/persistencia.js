"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const note = $("note");
  const direct = typeof window.showOpenFilePicker === "function" && typeof window.showSaveFilePicker === "function";
  let handle = null, dirty = true, busy = false;
  const types = [{description:"JSON de teste",accept:{"application/json":[".json"]}}];
  const snapshot = () => ({format:"pet-localiza-test-v1",note:note.value});
  function render(message) {
    $("preview").textContent = JSON.stringify(snapshot(),null,2);
    $("status").textContent = message + (dirty ? "\nAlterações ainda não confirmadas em arquivo." : "\nDados atuais correspondem ao arquivo lido ou gravado.");
    $("open").disabled = busy || !direct; $("new").disabled = busy || !direct;
    $("save").disabled = busy || !handle; $("import").disabled = busy; $("download").disabled = busy; note.disabled = busy;
  }
  function validate(value) {
    if (!value || value.format !== "pet-localiza-test-v1" || typeof value.note !== "string") throw new Error("Formato de teste inválido.");
    return value;
  }
  async function read(file) { return validate(JSON.parse(await file.text())); }
  async function write(target) {
    const stream = await target.createWritable();
    try { await stream.write(JSON.stringify(snapshot(),null,2)+"\n"); await stream.close(); }
    catch(error) { try { await stream.abort(); } catch {} throw error; }
  }
  async function run(action) {
    if (busy) return;
    busy = true; render("Processando...");
    let message;
    try { message = await action(); }
    catch(error) { message = error.name === "AbortError" ? "Operação cancelada." : "Falha: " + error.message; }
    finally { busy = false; render(message); }
  }
  const allowReplace = () => !dirty || window.confirm("Descartar alterações de teste não gravadas?");
  $("capability").textContent = "Contexto: " + location.protocol + " | API de arquivos: " + (direct ? "detectada; autorização e gravação ainda precisam ser testadas" : "indisponível; use importação/exportação");
  note.addEventListener("input",()=>{ dirty=true; render("Texto alterado."); });
  $("open").addEventListener("click",()=>{ if(!allowReplace()) return; run(async()=>{const [candidate] = await window.showOpenFilePicker({types,multiple:false}); const value = await read(await candidate.getFile()); handle=candidate; note.value=value.note; dirty=false; return "Arquivo de teste aberto.";}); });
  $("new").addEventListener("click",()=>run(async()=>{const target=await window.showSaveFilePicker({types,suggestedName:"petshop-teste.local.json"}); await write(target); handle=target; dirty=false; return "Gravação concluída."; }));
  $("save").addEventListener("click",()=>run(async()=>{await write(handle); dirty=false; return "Gravação concluída."; }));
  $("import").addEventListener("change",()=>{const file=$("import").files[0]; $("import").value=""; if(!file||!allowReplace()) return; run(async()=>{const value=await read(file); handle=null; note.value=value.note; dirty=false; return "Arquivo importado; gravação direta não vinculada.";});});
  $("download").addEventListener("click",()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(snapshot(),null,2)+"\n"],{type:"application/json"})); const a=document.createElement("a"); a.href=url;a.download="petshop-teste.local.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);render("Download solicitado; confira o arquivo. Não há confirmação de gravação.");});
  window.addEventListener("beforeunload",event=>{if(dirty){event.preventDefault();event.returnValue="";}});
  render("Pronto para teste.");
})();
