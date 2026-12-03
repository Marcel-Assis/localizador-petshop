"""Optional developer smoke test. Requires Python Playwright and Chromium.
Run from any directory: python tests/browser-smoke.py
Set CHROMIUM_PATH for a locally installed Chromium. Uses fictitious data only.
"""
import json
import os
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]

@contextmanager
def test_origin():
    # Loopback only, ephemeral port, no external network or production server.
    handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/index.html"
        finally:
            server.shutdown()
            thread.join()

with sync_playwright() as p:
    options = {"headless": True}
    if os.environ.get("CHROMIUM_PATH"):
        options["executable_path"] = os.environ["CHROMIUM_PATH"]
    browser = p.chromium.launch(**options)
    context = browser.new_context(accept_downloads=True, viewport={"width":1440,"height":900})
    page = context.new_page()
    page.set_default_timeout(8000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("dialog", lambda dialog: dialog.accept())
    page.goto((ROOT / "tests/index.html").as_uri())
    expect(page.locator("#result")).to_contain_text("211 verificações aprovadas")
    page.goto((ROOT / "index.html").as_uri())
    expect(page.locator("link[rel=icon]")).to_have_attribute("href","assets/favicon.svg")
    expect(page.locator(".brand-mark")).to_be_visible()
    assert page.locator(".brand-mark").evaluate("(img) => img.complete && img.naturalWidth > 0")
    expect(page.get_by_role("button",name="Conectar catálogo")).to_be_visible()
    expect(page.locator("#pilotNotice")).to_be_hidden()
    expect(page.locator("#quickTest")).to_be_hidden()
    expect(page.locator("body")).to_have_attribute("data-edition","production")
    expect(page.locator("#catalogPage")).to_be_hidden()
    expect(page.locator("#globalSearch")).to_be_hidden()
    expect(page.locator("[data-page=catalog]")).to_be_disabled()
    expect(page.locator("[data-page=layout]")).to_be_disabled()
    for width,height in [(1366,552),(1440,900)]:
        page.set_viewport_size({"width":width,"height":height})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        expect(page.locator("#welcomeFiles")).to_be_visible()
        for error,message in [("AbortError","Seleção de pasta não concluída"),("NotAllowedError","Acesso à pasta não autorizado"),("SecurityError","O navegador bloqueou")]:
            page.evaluate("(name)=>{window.showDirectoryPicker=async()=>{throw new DOMException('technical message',name)}}",error)
            page.locator("#quickNew").click()
            expect(page.locator("#status")).to_contain_text(message)
            expect(page.locator("#status")).not_to_contain_text("technical message")
            expect(page.locator("#catalogPage")).to_be_hidden()
            expect(page.locator("#quickNew")).to_be_enabled()
            expect(page.locator("body")).to_have_attribute("data-ready","false")
    page.keyboard.press("F2")
    expect(page.locator("#quickNew")).to_be_focused()
    page.locator("[data-page=settings]").click()
    expect(page.locator("#welcomeFiles")).to_be_hidden()
    expect(page.locator("#settingsPage")).to_be_visible()
    page.locator("[data-page=search]").click()
    expect(page.locator("#welcomeFiles")).to_be_visible()
    page.goto((ROOT / "index.html").as_uri()+"?piloto=1")
    expect(page.locator("#pilotNotice")).to_be_visible()
    expect(page.locator("#quickTest")).to_be_visible()
    expect(page.get_by_role("button",name="Importar JSON")).to_be_hidden()
    page.locator("#themeToggle").click()
    theme = page.locator("html").get_attribute("data-theme")
    page.reload()
    expect(page.locator("html")).to_have_attribute("data-theme",theme)
    page.locator("[data-page=settings]").click()
    page.locator("#themeChoice").select_option("dark")
    expect(page.locator("html")).to_have_attribute("data-theme","dark")
    page.locator("#import").set_input_files(ROOT / "exemplos/petshop.exemplo.json")
    expect(page.locator("#summary")).to_contain_text("3 itens")
    page.locator("[data-page=search]").click()
    expect(page.locator("[data-page=search]")).to_have_attribute("aria-current","page")
    expect(page.locator("#layoutPage")).to_be_hidden()
    expect(page.locator("#settingsPage")).to_be_hidden()
    expect(page.get_by_role("button",name="Novo produto",exact=True)).to_be_hidden()
    search = page.locator("#globalSearch")
    expect(page.locator(".home-prompt")).to_be_visible()
    expect(page.locator(".catalog-results .catalog-row")).to_have_count(3)
    expect(page.locator(".locator-detail")).to_contain_text("Selecione um produto para destacar")
    search.fill("Medicamento fictício")
    expect(page.locator(".located-space")).to_have_attribute("aria-current","true")
    expect(page.locator(".catalog-results .is-selected .result-price")).to_be_visible()
    expect(page.locator(".locator-detail .price-block")).to_have_count(0)
    preview=page.locator(".lookup-product-preview")
    expect(preview).to_be_visible()
    expect(preview.locator(".preview-name")).to_have_text("Medicamento fictício · 10 mg")
    expect(preview.locator(".preview-price strong")).to_have_text(page.locator(".catalog-row.is-selected .result-price").inner_text())
    expect(preview.locator(".preview-no-photo")).to_have_text("Sem foto cadastrada")
    expect(page.locator(".locator-detail .map-target")).to_have_count(1)
    expect(page.locator(".map-target")).to_have_attribute("aria-current","true")
    expect(page.locator(".target-shelf .rack-here")).to_have_text("AQUI")
    assert page.locator(".map-target").evaluate("(e)=>Number(getComputedStyle(e).opacity)===1")
    assert page.locator(".map-structure:not(.map-target)").evaluate_all("(els)=>els.every(e=>Number(getComputedStyle(e).opacity)===0.65)")
    assert page.locator(".located-space").evaluate("(e)=>Number(getComputedStyle(e).opacity)===1 && getComputedStyle(e).outlineWidth==='2px'")
    fixture=json.loads((ROOT / "exemplos/petshop.exemplo.json").read_text(encoding="utf-8"))
    target_id=page.locator(".map-target").get_attribute("data-structure-id")
    target=next(s for s in fixture["structures"] if s["id"]==target_id)
    expect(page.locator(".locator-detail .map-structure")).to_have_count(sum(s["sectorId"]==target["sectorId"] for s in fixture["structures"]))
    expect(page.locator(".lookup-center .locator-plan")).to_have_count(0)
    expect(page.locator(".rack-target-label")).to_be_visible()
    expect(page.locator(".rack-legend")).to_contain_text("Produto localizado")
    page.get_by_role("button",name="Detalhada",exact=True).click()
    expect(page.locator(".rack-overview")).to_have_attribute("data-density","detail")
    detailed_min=page.locator(".rack-overview .space").first.evaluate("(e)=>parseFloat(getComputedStyle(e).minHeight)")
    page.get_by_role("button",name="Compacta",exact=True).click()
    expect(page.locator(".rack-overview")).to_have_attribute("data-density","compact")
    assert page.locator(".rack-overview .locator-space:not(.empty-position) .rack-slot-name").evaluate_all("(els)=>els.every(e=>e.closest(\".located-space\") || e.textContent.trim().split(/\\s+/).length===1 && getComputedStyle(e).whiteSpace===\"nowrap\")")
    assert page.locator(".rack-overview .shelf-row:not(.target-shelf) .locator-space").evaluate_all("(els)=>els.every(e=>e.getBoundingClientRect().height<=20)")
    assert page.locator(".rack-overview .space").first.evaluate("(e)=>parseFloat(getComputedStyle(e).minHeight)") < detailed_min
    expect(page.locator(".rack-overview .rack-level-count")).to_have_count(len([s for s in fixture["shelves"] if s["structureId"]==target_id]))
    assert page.locator(".rack-overview .locator-space").count()==sum(1 for sp in fixture["spaces"] if any(sh["id"]==sp["shelfId"] and sh["structureId"]==target_id for sh in fixture["shelves"]))
    expect(page.locator(".lookup-workspace")).to_have_class("lookup-workspace operational has-selection")
    expect(page.locator(".catalog-results")).to_be_visible()
    for width,height in [(1440,900),(1366,552)]:
        page.set_viewport_size({"width":width,"height":height})
        left=page.locator(".lookup-sidebar").bounding_box()
        center=page.locator(".lookup-center").bounding_box()
        right=page.locator(".locator-detail").bounding_box()
        assert left["x"] < center["x"] < right["x"]
        assert center["width"] > left["width"] and center["width"] > right["width"]
        assert abs(left["y"]-center["y"])<3 and abs(center["y"]-right["y"])<3
        assert center["y"]+center["height"] <= height+2
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        expect(page.locator(".located-space")).to_be_visible()
        search.focus()
        assert search.evaluate("(e)=>getComputedStyle(e).borderTopWidth==='0px' && getComputedStyle(e).outlineStyle==='none' && getComputedStyle(e).boxShadow==='none'")
        assert page.locator(".search-line").evaluate("(e)=>getComputedStyle(e).borderTopColor===getComputedStyle(e).getPropertyValue('--accent').trim() || getComputedStyle(e).boxShadow!=='none'")
    page.set_viewport_size({"width":900,"height":900})
    expect(page.locator(".located-space")).to_be_visible()
    page.set_viewport_size({"width":1440,"height":900})
    page.locator(".locator-detail").get_by_role("button", name="Aumentar zoom").click()
    expect(page.locator(".locator-detail .map-tools span")).to_have_text("125%")
    page.locator(".locator-detail").get_by_role("button",name="Planta inteira",exact=True).click()
    expect(page.locator(".locator-detail .plan")).to_have_attribute("viewBox","0 0 1000 700")
    page.locator(".locator-detail").get_by_role("button",name="Enquadrar",exact=True).click()
    assert page.locator(".locator-detail .plan").get_attribute("viewBox")!="0 0 1000 700"
    page.get_by_role("button",name="Limpar",exact=True).click()
    expect(search).to_have_value("")
    expect(preview).to_be_hidden()
    search.fill("xzz inexistente")
    expect(page.locator(".lookup-empty")).to_contain_text("Nenhum produto encontrado")
    search.fill("medicamento fictíci")
    expect(page.locator(".locate-item")).to_have_count(1)
    search.fill("")
    page.locator("[data-page=catalog]").click()
    expect(page.get_by_role("button",name="Novo produto",exact=True)).to_be_visible()
    for theme in ["dark","light"]:
        page.locator("[data-page=settings]").click()
        page.locator("#themeChoice").select_option(theme)
        page.locator("[data-page=catalog]").click()
        expect(page.locator("html")).to_have_attribute("data-theme",theme)
        search.focus()
        assert page.locator(".catalog-bar").evaluate("(e)=>getComputedStyle(e).backgroundColor===getComputedStyle(e.closest(\"#catalogPage\")).backgroundColor")
        assert search.evaluate("(e)=>getComputedStyle(e).borderTopWidth===\"0px\" && getComputedStyle(e).outlineStyle===\"none\" && getComputedStyle(e).boxShadow===\"none\"")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.locator("[data-page=settings]").click()
    page.locator("#themeChoice").select_option("dark")
    page.locator("[data-page=catalog]").click()
    page.get_by_role("button",name="Sem localização (0)",exact=True).click()
    expect(page.locator(".catalog-actions button[aria-pressed=true]")).to_have_count(1)
    expect(page.locator(".catalog-results .catalog-row")).to_have_count(0)
    page.get_by_role("button",name="Mostrar localizados e não localizados (0)",exact=True).click()
    page.locator("[data-page=layout]").click()
    expect(page.locator("#catalogPage")).to_be_hidden()
    original_levels = page.locator("#editor .levels-nav button").count()
    page.get_by_text("Adicionar mais prateleiras",exact=True).click()
    page.get_by_label("Quantidade de níveis").fill("2")
    page.get_by_label("Espaços por nível").fill("2")
    page.get_by_role("button",name="Adicionar níveis").click()
    expect(page.locator("#editor .levels-nav button")).to_have_count(original_levels + 2)
    expect(page.locator("#editor .shelf-row")).to_have_count(1)
    page.get_by_text("Editar planta do ambiente",exact=True).click()
    page.get_by_role("button", name="Adicionar referência").click()
    ref = page.get_by_role("combobox", name="Referência", exact=True)
    expect(ref).to_be_visible()
    expect(ref.locator("option:checked")).to_have_text("Parede")
    page.locator("#editor .shelf-row").last.locator(".insert-position").first.click()
    page.locator("dialog[open]").get_by_role("button",name="Escolher produto já cadastrado").click()
    association = page.locator("dialog[open]").last
    association.get_by_label("Pesquisar produtos").fill("Medicamento fictício")
    association.locator(".association-list input[type=checkbox]").first.check()
    association.get_by_role("button",name="Associar selecionados").click()
    expect(page.locator("dialog[open]")).to_have_count(0)
    page.locator("#editor .shelf-row").last.locator(".insert-position").first.click()
    page.locator("dialog[open]").get_by_role("button",name="Cadastrar novo produto").click()
    modal = page.locator("dialog[open]").last
    modal.get_by_label("Nome comercial").fill("Produto teste navegador")
    modal.get_by_label("Preço (R$)").fill("12,90")
    modal.get_by_role("button",name="Cor de referência").click()
    page.locator(".palette-dialog").get_by_role("button",name="Verde",exact=True).click()
    expect(modal.get_by_role("button",name="Cor de referência")).to_contain_text("Verde")
    expect(modal.get_by_label("Largura",exact=True)).to_have_count(0)
    # Synthetic paste validates app handling, not Windows OS clipboard.
    modal.locator("form").evaluate("""async form => {
      const canvas=document.createElement('canvas');canvas.width=120;canvas.height=80;
      const ctx=canvas.getContext('2d');ctx.fillStyle='#176b5b';ctx.fillRect(0,0,120,80);
      const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));
      const dt=new DataTransfer();dt.items.add(new File([blob],'fixture.png',{type:'image/png'}));
      form.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}));
    }""")
    expect(modal.locator(".full-photo")).to_be_visible()
    expect(modal.get_by_role("button", name="Aplicar recorte")).to_be_disabled()
    img=modal.locator(".full-photo")
    img.scroll_into_view_if_needed()
    expect(img).to_be_visible()
    bounds=img.bounding_box()
    page.mouse.move(bounds["x"]+5,bounds["y"]+5)
    page.mouse.down()
    page.mouse.move(bounds["x"]+bounds["width"]*.75,bounds["y"]+bounds["height"]*.75)
    page.mouse.up()
    expect(modal.get_by_role("button",name="Aplicar recorte")).to_be_enabled()
    modal.get_by_role("button",name="Aplicar recorte").click()
    expect(modal.get_by_role("button",name="Salvar cadastro")).to_be_enabled()
    modal.get_by_role("button",name="Salvar cadastro").click()
    expect(page.locator("#summary")).to_contain_text("4 itens")
    page.locator("[data-page=search]").click()
    search.fill("Produto teste navegador")
    expect(preview.locator(".preview-name")).to_contain_text("Produto teste navegador")
    expect(preview.locator(".preview-price strong")).to_have_text(page.locator(".catalog-row.is-selected .result-price").inner_text())
    assert preview.locator(".preview-photo").evaluate("(e)=>e.complete && e.naturalWidth>0")
    for width,height in [(1440,900),(1366,552)]:
        page.set_viewport_size({"width":width,"height":height})
        assert preview.evaluate("(e)=>{const a=e.getBoundingClientRect(),b=e.closest('.lookup-sidebar').getBoundingClientRect();return a.top>=b.top && a.bottom<=b.bottom}")
        assert page.locator(".catalog-results").evaluate("(e)=>e.clientHeight>=72")
        assert preview.locator(".preview-photo").evaluate("(e)=>e.getBoundingClientRect().height>65 && getComputedStyle(e).objectFit==='contain'")
    preview.get_by_role("button",name="Ampliar foto da embalagem de Produto teste navegador",exact=False).click()
    expect(page.locator(".preview-photo-dialog .preview-full-photo")).to_be_visible()
    page.locator(".preview-photo-dialog").get_by_role("button",name="Fechar").click()
    expect(page.locator(".preview-photo-dialog")).to_have_count(0)
    page.get_by_role("button",name="Limpar",exact=True).click()
    expect(preview).to_be_hidden()
    page.get_by_role("button",name="Localizar Petisco fictício",exact=False).click()
    expect(preview.locator(".preview-name")).to_have_text("Petisco fictício · Pacote de 100 g")
    expect(preview.locator(".preview-no-photo")).to_be_visible()
    expect(preview.locator(".preview-price strong")).to_have_text(page.locator(".catalog-row.is-selected .result-price").inner_text())
    page.set_viewport_size({"width":1440,"height":900})
    page.locator("[data-page=catalog]").click()
    search.fill("Produto teste navegador")
    page.locator(".catalog-results .locate-item").click()
    page.get_by_role("button",name="Detalhada",exact=True).click()
    expect(page.locator(".located-space img")).to_be_visible()
    page.get_by_role("button",name="Realocar localização selecionada").click()
    move = page.locator("dialog[open]").last
    move.get_by_label("Estante de destino").select_option(index=1)
    move.get_by_label("Prateleira de destino").select_option(index=1)
    move.get_by_label("Posição",exact=True).select_option("new:0")
    move.get_by_role("button",name="Confirmar movimentação").click()
    page.get_by_role("button",name="Detalhada",exact=True).click()
    expect(page.locator(".located-space img")).to_be_visible()
    page.locator("[data-page=settings]").click()
    expect(page.get_by_role("button",name="Importar JSON")).to_be_visible()
    with page.expect_download() as download:
        page.locator("#export").click()
    data=json.loads(Path(download.value.path()).read_text(encoding="utf-8"))
    assert any(e["name"] == "Parede" and e["type"] == "wall" for s in data["sectors"] for e in s["plan"]["elements"])
    item=next(i for i in data["items"] if i["name"]=="Produto teste navegador")
    assert item["referenceColor"] == "#86EFAC"
    assert item["priceCents"] == 1290 and item["image"]["mime"] == "image/jpeg"
    assert item["image"]["width"] < 120
    assert any(v["itemId"] == item["id"] for v in data["placements"])
    assert not errors, errors
    print("Interface aprovada em Chromium: pesquisa, dois painéis, layout, cadastro, imagem e exportação.", flush=True)

    fresh = context.new_page()
    fresh.goto((ROOT / "index.html").as_uri()+"?piloto=1")
    fresh.locator("#quickTest").click()
    fresh.locator("[data-page=layout]").click()
    fresh.get_by_role("button",name="+ Criar estante ou estrutura").click()
    fresh.locator("dialog[open]").get_by_label("Nome da estrutura").fill("Estante piloto")
    fresh.locator("dialog[open]").get_by_label("Número de prateleiras").fill("7")
    fresh.locator("dialog[open]").get_by_role("button",name="Criar estrutura",exact=True).click()
    expect(fresh.locator("#editor .levels-nav button")).to_have_count(7)
    assert fresh.locator("#editor .rack-level-button").evaluate_all("(rows)=>rows.every((r,i)=>i===0 || r.getBoundingClientRect().top>=rows[i-1].getBoundingClientRect().bottom)")
    expect(fresh.locator("#editor .shelf-row")).to_have_count(1)
    expect(fresh.locator("#editor .insert-position")).to_have_count(1)
    fresh.locator("#editor .levels-nav button").last.click()
    fresh.locator("#editor .insert-position").first.click()
    expect(fresh.locator("dialog[open]").get_by_role("button",name="Cadastrar novo produto")).to_be_visible()
    fresh.locator("dialog[open]").get_by_role("button",name="Cadastrar novo produto").click()
    new_item = fresh.locator("dialog[open]")
    new_item.get_by_label("Nome comercial").fill("Produto de movimentação")
    new_item.get_by_label("Preço (R$)").fill("19,90")
    new_item.get_by_role("button",name="Salvar cadastro").click()
    expect(fresh.locator("#editor .rack-level-button").last).to_contain_text("1 item(ns)")
    expect(fresh.locator("#editor .rack-level-button").last.locator(".mini-item-name")).to_contain_text("Produto de movimentação")
    fresh.locator("[data-page=search]").click()
    fresh.locator("#globalSearch").fill("Produto de movimentação")
    fresh.get_by_role("button",name="Compacta",exact=True).click()
    for width,height in [(1366,552),(1440,900)]:
        fresh.set_viewport_size({"width":width,"height":height})
        rack=fresh.locator(".rack-overview")
        expect(rack.locator(".shelf-row")).to_have_count(7)
        expect(rack.locator(".target-shelf")).to_contain_text("Prateleira 7")
        expect(fresh.locator(".rack-target-label")).to_contain_text("7 de 7")
        assert rack.evaluate("(e)=>getComputedStyle(e).overflowY==='visible' && e.scrollHeight<=e.clientHeight+2")
        assert rack.locator(".shelf-row").evaluate_all("(rows)=>rows.every((r,i)=>i===0 || r.getBoundingClientRect().top>=rows[i-1].getBoundingClientRect().bottom)")
        assert rack.evaluate("(e)=>{const a=e.getBoundingClientRect(),b=e.closest('.lookup-center').getBoundingClientRect();return a.top>=b.top && a.bottom<=b.bottom+2}")
        assert rack.locator(".spaces").evaluate_all("(rows)=>rows.every(r=>r.scrollWidth<=r.clientWidth+2 && getComputedStyle(r).overflowX==='visible')")
    fresh.locator("[data-page=layout]").click()
    fresh.locator("#editor .levels-nav button").last.click()
    fresh.locator("#editor .space").first.click()
    fresh.get_by_role("button",name="Mover",exact=True).click()
    move = fresh.locator("dialog[open]")
    move.get_by_label("Estante de destino").select_option(index=1)
    move.get_by_label("Prateleira de destino").select_option(index=1)
    move.get_by_label("Posição",exact=True).select_option("new:0")
    move.get_by_role("button",name="Confirmar movimentação").click()
    fresh.locator("#editor .levels-nav button").first.click()
    fresh.locator("#editor .space").first.click()
    fresh.on("dialog",lambda dialog: dialog.accept())
    fresh.get_by_role("button",name="Remover da prateleira").click()
    expect(fresh.locator("#summary")).to_contain_text("1 itens")
    expect(fresh.locator("#summary")).to_contain_text("0 associações")
    fresh.locator("#undo").click()
    expect(fresh.locator("#summary")).to_contain_text("1 associações")
    fresh.close()

    # Real browser storage APIs, isolated from any user-selected directory.
    # OPFS is browser-managed storage, not the Windows native directory picker.
    # The same browser can restrict OPFS on file://. Exercise storage from
    # a secure loopback origin; the interface above is still tested via file://.
    with test_origin() as url:
        page.goto(url)
        expect(page.locator("#quickNew")).to_be_visible()
        storage_result = page.evaluate("""async raw => {
      const M=PetModel,S=PetStorage,R=PetRecovery;
      const base=M.parse(raw);
      if(!navigator.storage?.getDirectory)throw Error("OPFS indisponível no navegador de teste");
      const root=await navigator.storage.getDirectory();
      console.log("OPFS: origem segura",location.origin);
      const name="pet-localiza-test-"+M.uid();
      const dir=await root.getDirectoryHandle(name,{create:true});
      const recoveryId="browser-test-"+M.uid();
      const check=(v,msg)=>{if(!v)throw Error(msg);};
      try{
        const opened=await S.open(dir);
        check(opened.data===null,"pasta de teste não vazia");
        const session=S.createSession(opened);
        await session.save(base);
        console.log("OPFS: primeira gravação concluída");
        const first=await S.open(dir);
        check(M.serialize(first.data)===M.serialize(base),"releitura inicial");
        const newer=M.transact(base,d=>{d.items[0].name+=" — alterado";});
        await session.save(newer);
        console.log("OPFS: backup e segunda gravação concluídos");
        const backups=await S.listBackups(dir);
        check(backups.length===1&&backups[0].valid,"backup real inválido");
        const old=await S.readBackup(backups[0]);
        check(M.serialize(old)===M.serialize(base),"backup não preservou dados/fotos");
        const restored=S.restored(newer,old);
        await session.save(restored);
        const final=await S.open(dir);
        check(M.serialize(final.data)===M.serialize(restored),"restauração não persistiu");
        const stale=S.createSession(first);
        let conflict=false;
        try{await stale.save(M.transact(base,d=>{d.items[0].name="conflito";}));}catch(e){conflict=true;}
        check(conflict,"sobrescrita de revisão externa");
        if(navigator.locks?.request){
          let rejected=false;
          await navigator.locks.request("pet-localiza-write-v1",async()=>{
            try{await session.save(M.transact(restored,d=>{d.items[0].name="bloqueado";}));}
            catch(e){rejected=true;}
          });
          check(rejected,"lock concorrente não recusado");
        }
        const record=R.record(recoveryId,newer,base.revision);
        await R.put(record);
        const recovered=(await R.list()).find(r=>r.id===recoveryId);
        check(recovered&&M.serialize(R.validateRecord(recovered))===M.serialize(newer),"IndexedDB não recuperou rascunho");
        await R.remove(recoveryId);
        check(!(await R.list()).some(r=>r.id===recoveryId),"remoção auxiliar falhou");
        const main=await dir.getFileHandle("petshop.json");
        const stream=await main.createWritable();
        await stream.write("{");await stream.close();
        let invalid=false;try{await S.open(dir);}catch(e){invalid=true;}
        check(invalid,"principal corrompido aceito");
        const valid=(await S.listBackups(dir)).find(e=>e.valid);
        check(!!valid,"backup não preservado após corrupção");
        const safe=await S.readBackup(valid);
        check(safe.items.length===base.items.length,"recuperação incompleta");
        check(await (await main.getFile()).text()==="{","principal corrompido alterado");
        return {opfs:true,indexedDB:true,webLocks:!!navigator.locks?.request};
      }finally{
        await R.remove(recoveryId).catch(()=>{});
        await root.removeEntry(name,{recursive:true});
      }
    }""", json.dumps(data,ensure_ascii=False))
        # Wrong directory must leave onboarding visible and not create db.
        page.evaluate("""async()=>{const root=await navigator.storage.getDirectory();window.badProject=await root.getDirectoryHandle("wrong-"+PetModel.uid(),{create:true});await window.badProject.getFileHandle("index.html",{create:true});window.showDirectoryPicker=async()=>window.badProject}""")
        page.locator("#quickNew").click()
        expect(page.locator("#status")).to_contain_text("Pasta incorreta")
        expect(page.locator("#welcomeFiles")).to_be_visible()
        expect(page.locator("#catalogPage")).to_be_hidden()
        assert page.evaluate("""async()=>{try{await window.badProject.getDirectoryHandle("db");return false}catch(e){return e.name==="NotFoundError"}}""")
        # Exercise the actual UI autosave flow using a test-only picker adapter.
        # The file handles are real OPFS handles; the native picker is not automated.
        page.evaluate("""async () => {
          const root=await navigator.storage.getDirectory();
          window.testProject=await root.getDirectoryHandle("ui-autosave-"+PetModel.uid(),{create:true});
          await window.testProject.getFileHandle("index.html",{create:true});
          await window.testProject.getDirectoryHandle("js",{create:true});
          window.testAutoDir=await root.getDirectoryHandle("permanent-data-"+PetModel.uid(),{create:true});
          window.showDirectoryPicker=async()=>window.testAutoDir;
        }""")
        page.locator("#quickNew").click()
        expect(page.locator("#status")).to_contain_text("Nenhum catálogo encontrado")
        assert page.evaluate("async()=> (await PetStorage.open(window.testAutoDir)).data===null")
        page.locator("#quickCreate").click()
        expect(page.locator("#saveState")).to_have_text("Salvo")
        expect(page.locator("#welcomeFiles")).to_be_hidden()
        expect(page.locator("[data-page=layout]")).to_be_enabled()
        expect(page.locator("#save")).to_be_hidden()
        page.get_by_role("button",name="+ Criar estante ou estrutura").click()
        page.locator("dialog[open]").get_by_label("Nome da estrutura").fill("Estante auto")
        page.locator("dialog[open]").get_by_label("Número de prateleiras").fill("2")
        page.locator("dialog[open]").get_by_role("button",name="Criar estrutura",exact=True).click()
        expect(page.locator("#saveState")).to_have_text("Salvo")
        assert page.evaluate("async()=> (await PetStorage.open(window.testAutoDir)).data.shelves.length") == 2
        page.locator("#editor .insert-position").first.click()
        page.locator("dialog[open]").get_by_role("button",name="Cadastrar novo produto").click()
        page.locator("dialog[open]").get_by_label("Nome comercial").fill("Produto autosave")
        page.locator("dialog[open]").get_by_label("Preço (R$)").fill("12,90")
        page.locator("dialog[open]").get_by_role("button",name="Salvar cadastro").click()
        expect(page.locator("#saveState")).to_have_text("Salvo")
        assert page.evaluate("async()=> (await PetStorage.open(window.testAutoDir)).data.items[0].priceCents") == 1290
        page.locator("[data-page=catalog]").click()
        page.get_by_role("button",name="Editar",exact=True).click()
        page.locator("dialog[open]").get_by_label("Preço (R$)").fill("15,90")
        page.locator("dialog[open]").get_by_role("button",name="Salvar cadastro").click()
        expect(page.locator("#saveState")).to_have_text("Salvo")
        assert page.evaluate("async()=> (await PetStorage.open(window.testAutoDir)).data.items[0].priceCents") == 1590
        expect(page.locator("#save")).to_be_hidden()
        assert page.evaluate("async()=> (await PetStorage.listBackups(window.testAutoDir)).length") >= 3
        assert page.evaluate("""async()=>{const project=await PetDB.recall();return await project.isSameEntry(window.testAutoDir)}""")
        assert page.evaluate("""async()=>{try{await window.testProject.getFileHandle("petshop.json");return false}catch(e){return e.name==="NotFoundError"}}""")
        assert page.evaluate("""async()=>{const r=await PetDB.dataFolder(window.testAutoDir);return r.data.items[0].priceCents===1590}""")
        page.locator("[data-page=layout]").click()
        page.locator("#editor .insert-position").last.click()
        page.locator("dialog[open]").get_by_role("button",name="Cadastrar novo produto").click()
        page.locator("dialog[open]").get_by_label("Nome comercial").fill("Segundo produto")
        page.locator("dialog[open]").get_by_role("button",name="Salvar cadastro").click()
        expect(page.locator("#saveState")).to_have_text("Salvo")
        cards=page.locator("#editor .position-card")
        expect(cards).to_have_count(2)
        first=cards.first.get_attribute("data-space-id")
        second=cards.last.get_attribute("data-space-id")
        cards.first.get_by_role("button",name="Mover posição 1 para a direita").click()
        expect(cards.last).to_have_attribute("data-space-id",first)
        expect(page.locator("#saveState")).to_have_text("Salvo")
        assert page.evaluate("(async id=>{const d=(await PetStorage.open(window.testAutoDir)).data;return d.spaces.find(s=>s.id===id).order})",first)==1
        cards.last.locator(".space").drag_to(cards.first.locator(".space"))
        expect(cards.first).to_have_attribute("data-space-id",first)
        expect(cards.last).to_have_attribute("data-space-id",second)
        expect(page.locator("#saveState")).to_have_text("Salvo")
        assert page.evaluate("(async id=>{const d=(await PetStorage.open(window.testAutoDir)).data;return d.spaces.find(s=>s.id===id).order})",first)==0
        # Add a third product to the first physical position, not a new space.
        cards.first.get_by_role("button",name="+ Empilhar produto").click()
        page.locator("dialog[open]").get_by_role("button",name="Cadastrar novo produto").click()
        page.locator("dialog[open]").get_by_label("Nome comercial").fill("Produto empilhado")
        page.locator("dialog[open]").get_by_role("button",name="Salvar cadastro").click()
        expect(page.locator("#saveState")).to_have_text("Salvo")
        expect(cards).to_have_count(2)
        expect(cards.first.locator(".stack-unit")).to_have_count(2)
        assert page.evaluate("(async id=>{const d=(await PetStorage.open(window.testAutoDir)).data;return d.spaces.find(s=>s.id===id).stacked===true && d.placements.filter(p=>p.spaceId===id).length===2 && d.spaces.length===2})",first)
        cards.first.locator(".space").click()
        page.get_by_role("button",name="Subir Produto empilhado na pilha").click()
        expect(cards.first.locator(".stack-unit").first).to_contain_text("Produto empilhado")
        expect(page.locator("#saveState")).to_have_text("Salvo")
        page.locator("[data-page=search]").click()
        page.locator("#globalSearch").fill("Produto empilhado")
        expect(page.locator(".located-space .rack-slot-name")).to_have_text("Produto empilhado")
        expect(page.locator(".rack-stack-details")).to_be_visible()
        expect(page.locator(".preview-neighbors")).to_contain_text("Ao lado")
        expect(page.locator(".rack-stack-details .stack-target")).to_contain_text("Produto empilhado")
        expect(page.locator(".rack-target-label")).to_contain_text("Pilha 1 de 2")
        expect(page.locator(".rack-stack-details .stack-unit")).to_have_count(2)
        page.locator("[data-page=layout]").click()
        cards.first.get_by_role("button",name="+ Empilhar produto").click()
        page.locator("dialog[open]").get_by_role("button",name="Escolher produto já cadastrado").click()
        page.locator("dialog[open]").get_by_role("checkbox",name="Segundo produto").check()
        expect(page.locator("dialog[open]").get_by_label("Origem de Segundo produto")).not_to_have_value("")
        page.locator("dialog[open]").get_by_role("button",name="Empilhar selecionados").click()
        expect(page.locator("#saveState")).to_have_text("Salvo")
        expect(cards.first.locator(".stack-unit")).to_have_count(3)
        expect(cards).to_have_count(1)
        assert page.evaluate("async()=>{const d=(await PetStorage.open(window.testAutoDir)).data;return d.placements.length===3}")
        cards.first.locator(".space").click()
        page.locator(".position-item").filter(has_text="Segundo produto").get_by_role("button",name="Tirar da pilha").click()
        expect(page.locator("#saveState")).to_have_text("Salvo")
        expect(cards.first.locator(".stack-unit")).to_have_count(2)
        cards.first.locator(".space").click()
        page.get_by_role("button",name="Desfazer pilha",exact=True).click()
        expect(page.locator("#saveState")).to_have_text("Salvo")
        expect(cards.first.locator(".stack-unit")).to_have_count(0)
        assert page.evaluate("async()=>{const d=(await PetStorage.open(window.testAutoDir)).data;return d.items.length===3 && d.placements.length===3 && new Set(d.placements.map(p=>p.spaceId)).size===3}")
        # Manage a product directly in Catalog; cancellation, delete, undo and redo.
        page.locator("[data-page=catalog]").click()
        page.locator("#globalSearch").fill("Segundo produto")
        product=page.locator(".catalog-row")
        expect(product).to_have_count(1)
        for width,height in [(1366,552),(900,900)]:
            page.set_viewport_size({"width":width,"height":height})
            expect(product.get_by_role("button",name="Editar",exact=True)).to_be_visible()
            expect(product.get_by_role("button",name="Excluir",exact=True)).to_be_visible()
            assert product.locator(".secondary-actions").evaluate("(e)=>e.scrollWidth<=e.clientWidth+2")
        product.get_by_role("button",name="Editar",exact=True).click()
        page.locator("dialog[open]").get_by_label("Nome comercial").fill("Segundo produto revisado")
        page.locator("dialog[open]").get_by_role("button",name="Salvar cadastro").click()
        expect(page.locator("#saveState")).to_have_text("Salvo")
        expect(product).to_contain_text("Segundo produto revisado")
        product.get_by_role("button",name="Excluir",exact=True).click()
        expect(page.locator("dialog[open]")).to_contain_text("1 localização")
        page.locator("dialog[open]").get_by_role("button",name="Cancelar").click()
        expect(product).to_have_count(1)
        product.get_by_role("button",name="Excluir",exact=True).click()
        page.locator("dialog[open]").get_by_role("button",name="Excluir produto",exact=True).click()
        expect(page.locator("#saveState")).to_have_text("Salvo")
        expect(product).to_have_count(0)
        assert page.evaluate("async()=>{const d=(await PetStorage.open(window.testAutoDir)).data;return d.items.length===2 && d.placements.length===2}")
        page.locator(".catalog-actions").get_by_role("button",name="Desfazer",exact=True).click()
        expect(page.locator("#saveState")).to_have_text("Salvo")
        expect(product).to_have_count(1)
        page.locator(".catalog-actions").get_by_role("button",name="Refazer",exact=True).click()
        expect(page.locator("#saveState")).to_have_text("Salvo")
        expect(product).to_have_count(0)
        page.locator(".catalog-actions").get_by_role("button",name="Desfazer",exact=True).click()
        expect(page.locator("#saveState")).to_have_text("Salvo")
        expect(product).to_have_count(1)
        assert page.evaluate("async()=>{const d=(await PetStorage.open(window.testAutoDir)).data;return d.items.length===3 && d.placements.length===3}")
        page.set_viewport_size({"width":1440,"height":900})
        # Swap all positions between shelves without changing products or associations.
        page.locator("[data-page=layout]").click()
        before_swap=page.evaluate("async()=> (await PetStorage.open(window.testAutoDir)).data")
        levels=page.locator("#editor .rack-level-button")
        levels.first.click()
        source=levels.first.get_attribute("data-shelf-id")
        destination=levels.last.get_attribute("data-shelf-id")
        page.get_by_role("button",name="Trocar prateleiras",exact=True).click()
        swap=page.locator("dialog[open]")
        expect(swap.get_by_role("button",name="Confirmar troca")).to_be_disabled()
        swap.get_by_label("Prateleira de destino").select_option(destination)
        expect(swap.locator(".shelf-swap-preview")).to_contain_text("Depois da troca")
        swap.get_by_role("button",name="Cancelar").click()
        assert page.evaluate("async()=> (await PetStorage.open(window.testAutoDir)).data")==before_swap
        page.get_by_role("button",name="Trocar prateleiras",exact=True).click()
        swap.get_by_label("Prateleira de destino").select_option(destination)
        swap.get_by_role("button",name="Confirmar troca").click()
        expect(page.locator("#saveState")).to_have_text("Salvo")
        after_swap=page.evaluate("async()=> (await PetStorage.open(window.testAutoDir)).data")
        for key in ["items","placements","priceHistory","shelves","structures"]:
            assert after_swap[key]==before_swap[key]
        assert after_swap["spaces"]==[dict(v,shelfId=destination if v["shelfId"]==source else source if v["shelfId"]==destination else v["shelfId"]) for v in before_swap["spaces"]]
        page.locator("[data-page=search]").click()
        page.locator("#globalSearch").fill("Segundo produto revisado")
        expect(page.locator(".rack-target-label")).to_contain_text("Prateleira 2")
        page.locator("[data-page=layout]").click()
        page.locator("#undo").click()
        expect(page.locator("#saveState")).to_have_text("Salvo")
        assert page.evaluate("async()=> (await PetStorage.open(window.testAutoDir)).data.spaces")==before_swap["spaces"]
        levels.first.click()
        page.get_by_role("button",name="Trocar prateleiras",exact=True).click()
        swap.get_by_label("O que trocar?").select_option("order")
        swap.get_by_label("Prateleira de destino").select_option(destination)
        swap.get_by_role("button",name="Confirmar troca").click()
        expect(page.locator("#saveState")).to_have_text("Salvo")
        expect(levels.first).to_have_attribute("data-shelf-id",destination)
        expect(levels.last).to_have_attribute("data-shelf-id",source)
        assert page.evaluate("async()=> (await PetStorage.open(window.testAutoDir)).data.spaces")==before_swap["spaces"]
        page.locator("#undo").click()
        expect(page.locator("#saveState")).to_have_text("Salvo")
        expect(levels.first).to_have_attribute("data-shelf-id",source)
        print("Troca de prateleiras aprovada: conteúdo, ordem física, consulta, autosave e desfazer.",flush=True)
        # Reproduce the narrow-slot regression using a separate fictitious catalog.
        narrow=context.new_page()
        narrow.on("pageerror",lambda error:errors.append(str(error)))
        narrow.goto((ROOT / "index.html").as_uri()+"?piloto=1")
        narrow.locator("[data-page=settings]").click()
        sample=json.loads((ROOT / "exemplos/petshop.exemplo.json").read_text(encoding="utf-8"))
        sid=sample["shelves"][0]["id"]
        sp=next(s for s in sample["spaces"] if s["shelfId"]==sid)
        sp["stacked"]=True
        target_item=sample["items"][0]
        target_item["name"]="Produto longo Feliway Classic Difusor Refil 48 ml apresentação especial"
        # Add seven physical positions and another product to the existing shared slot.
        for i in range(1,8):
            sample["spaces"].append(dict(sp,id="narrow-space-"+str(i),order=i,stacked=False))
        second_item=dict(target_item,id="narrow-item",name="Outro produto de nome muito extenso com apresentação longa")
        sample["items"].append(second_item)
        sample["placements"].append({"id":"narrow-placement","itemId":second_item["id"],"spaceId":sp["id"]})
        # Ensure the selected item is in the intended stack regardless of fixture ordering.
        sample["placements"]=[p for p in sample["placements"] if not(p["itemId"]==target_item["id"] and p["spaceId"]==sp["id"])]
        sample["placements"].append({"id":"narrow-target","itemId":target_item["id"],"spaceId":sp["id"]})
        narrow.locator("#import").set_input_files({"name":"narrow.json","mimeType":"application/json","buffer":json.dumps(sample).encode()})
        narrow.locator("[data-page=search]").click()
        narrow.locator("#globalSearch").fill(target_item["name"])
        narrow.get_by_role("button",name="Compacta",exact=True).click()
        # Foco progressivo em ambos os temas e densidades, sem alterar os dados.
        for theme in ["light","dark"]:
            narrow.locator("[data-page=settings]").click()
            narrow.locator("#themeChoice").select_option(theme)
            narrow.locator("[data-page=search]").click()
            narrow.locator("#globalSearch").fill(target_item["name"])
            for density in ["Detalhada","Compacta"]:
                narrow.get_by_role("button",name=density,exact=True).click()
                expect(narrow.locator(".located-space")).to_have_count(1)
                assert narrow.locator(".located-space").evaluate("(e)=>getComputedStyle(e).opacity==='1' && getComputedStyle(e).outlineWidth==='2px'")
                same=narrow.locator(".target-shelf .locator-space:not(.located-space)")
                assert same.count()>=7
                assert same.evaluate_all("(els)=>els.every(e=>getComputedStyle(e).opacity==='0.78' && e.getBoundingClientRect().width>0)")
                other=narrow.locator(".shelf-row:not(.target-shelf) .locator-space")
                assert other.evaluate_all("(els)=>els.every(e=>getComputedStyle(e).opacity==='0.58' && e.getBoundingClientRect().width>0)")
                expect(narrow.locator(".target-shelf")).to_have_attribute("aria-current","true")
                expect(narrow.locator(".map-target")).to_have_attribute("aria-current","true")
            narrow.get_by_role("button",name="Limpar",exact=True).click()
            expect(narrow.locator(".located-space")).to_have_count(0)
        narrow.locator("#globalSearch").fill(target_item["name"])
        narrow.get_by_role("button",name="Compacta",exact=True).click()
        for width,height in [(1366,552),(1100,600),(900,900)]:
            narrow.set_viewport_size({"width":width,"height":height})
            expect(narrow.locator(".located-space")).to_be_visible()
            expect(narrow.locator(".located-space .rack-slot-name")).to_have_text(target_item["name"].strip())
            expect(narrow.locator(".rack-stack-details .stack-target")).to_contain_text(target_item["name"])
            assert narrow.locator(".located-space").evaluate("(e)=>e.getBoundingClientRect().height<=130")
            expect(narrow.locator(".located-space .rack-stack-count")).to_have_text(str(sum(p["spaceId"]==sp["id"] for p in sample["placements"])))
            expect(narrow.locator(".rack-stack-details .stack-target")).to_have_count(1)
            assert narrow.locator(".located-space .rack-slot-name").evaluate("(e)=>e.scrollWidth<=e.parentElement.clientWidth+2")
            assert narrow.locator(".target-shelf").evaluate("(e)=>e.getBoundingClientRect().height<160")
        narrow.locator("[data-page=layout]").click()
        expect(narrow.locator("#editor .stack-unit").first).to_be_visible()
        assert narrow.locator("#editor .stack-unit").evaluate_all("(units)=>units.every(u=>u.getBoundingClientRect().height<45 && u.querySelector('.stack-name').getBoundingClientRect().height<=20)")
        # Seven old empty slots remain until the user explicitly cleans them up.
        narrow.on("dialog",lambda dialog:dialog.accept())
        slots=narrow.locator("#editor .position-card")
        expect(slots).to_have_count(8)
        narrow.get_by_role("button",name="+ Adicionar produto",exact=True).click()
        expect(narrow.locator("dialog[open]")).to_contain_text("Posição 2")
        narrow.locator("dialog[open]").get_by_role("button",name="Cadastrar novo produto").click()
        narrow.locator("dialog[open]").get_by_label("Nome comercial").fill("Produto em espaço vazio")
        narrow.locator("dialog[open]").get_by_role("button",name="Salvar cadastro").click()
        expect(slots).to_have_count(8)
        expect(slots.nth(1)).to_contain_text("Produto em espaço vazio")
        narrow.get_by_role("button",name="Remover posição vazia 3",exact=True).click()
        expect(slots).to_have_count(7)
        narrow.get_by_role("button",name="Remover posições vazias",exact=True).click()
        expect(slots).to_have_count(2)
        expect(slots.first.locator(".stack-unit")).to_have_count(3)
        expect(slots.last).to_contain_text("Produto em espaço vazio")
        narrow.locator("#undo").click()
        expect(slots).to_have_count(7)
        narrow.close()
        print("Redesign aprovado: modos de visualização, posições reais, legenda e prateleiras responsivas.",flush=True)
        print("Limpeza de posições vazias aprovada: reaproveitamento, exclusão individual, coletiva e desfazer.",flush=True)
        print("Autosave em db aprovado: pilhas, transferência sem duplicar, separação e regressão visual.",flush=True)
        # Opening a new version must not create a new db or overwrite data.
        assert page.evaluate("""async()=>{try{await window.testProject.getDirectoryHandle("db");return false}catch(e){return e.name==="NotFoundError"}}""")
        assert page.evaluate("""async()=>{const root=await navigator.storage.getDirectory();const project=await root.getDirectoryHandle("legacy-"+PetModel.uid(),{create:true});await project.getFileHandle("index.html",{create:true});const legacy=await project.getDirectoryHandle("db",{create:true});const raw=PetModel.serialize(PetModel.empty());const h=await legacy.getFileHandle("petshop.json",{create:true});const w=await h.createWritable();await w.write(raw);await w.close();try{await PetDB.dataFolder(project);return false}catch(e){const opened=await PetDB.dataFolder(legacy);return !!opened.data && (await (await h.getFile()).text())===raw}}""")
        assert page.evaluate("""async()=>{const root=await navigator.storage.getDirectory();const folder=await root.getDirectoryHandle("backup-only-"+PetModel.uid(),{create:true});await folder.getDirectoryHandle("backups",{create:true});try{await PetDB.requireEmpty(await PetDB.dataFolder(folder));return false}catch(e){return (await PetStorage.open(folder)).data===null}}""")
        assert page.evaluate("""async()=>{try{await PetDB.requireEmpty(await PetDB.dataFolder(window.testAutoDir));return false}catch(e){return !!(await PetStorage.open(window.testAutoDir)).data}}""")
        # Same browser origin, different URL (not a proof of cross-file Windows permissions).
        another=context.new_page()
        another.on("pageerror",lambda error:errors.append(str(error)))
        another.goto(url+"?versao=1.0.7")
        expect(another.locator("#summary")).to_contain_text("3 itens")
        expect(another.locator("#welcomeFiles")).to_be_hidden()
        another.close()
        print("Catálogo externo aprovado: criação explícita, abertura, proteção de pasta existente e reconexão em outra URL da mesma origem.",flush=True)
        assert page.evaluate("async()=>PetDB.granted(await PetDB.recall())"), "OPFS permission must be retained in isolated browser"
        page.reload()
        expect(page.locator("#saveState")).to_have_text("Salvo")
        expect(page.locator("#summary")).to_contain_text("3 itens")
        expect(page.locator("#welcomeFiles")).to_be_hidden()
        expect(page.locator("#catalogPage")).to_be_visible()
        # Simulate expired permission on reload, then authorize remembered handle.
        page.add_init_script("""(() => {
          const proto=FileSystemHandle.prototype;
          Object.defineProperty(proto,"queryPermission",{configurable:true,value:async()=> "prompt"});
          Object.defineProperty(proto,"requestPermission",{configurable:true,value:async()=> "granted"});
          window.showDirectoryPicker=async()=>{throw Error("Picker must not reopen for remembered handle")};
        })()""")
        page.reload()
        expect(page.locator("#quickNew")).to_have_text("Reabrir catálogo")
        expect(page.locator("#catalogPage")).to_be_hidden()
        page.locator("#quickNew").click()
        expect(page.locator("#saveState")).to_have_text("Salvo")
        expect(page.locator("#summary")).to_contain_text("3 itens")
        expect(page.locator("#welcomeFiles")).to_be_hidden()
        expect(page.locator("#catalogPage")).to_be_visible()
    print("Armazenamento real no navegador isolado:",storage_result,flush=True)
    assert not errors, errors
    context.close()
    browser.close()
print("Smoke de navegador aprovado: importação, busca, mapa, cadastro, paste sintético, recorte e exportação.")
