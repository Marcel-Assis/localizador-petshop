"""Optional developer smoke test. Requires Python Playwright and Chromium.
Run from any directory: python tests/browser-smoke.py
Set CHROMIUM_PATH for a locally installed Chromium. Uses fictitious data only.
"""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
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
    expect(page.locator("#result")).to_contain_text("126 verificações aprovadas")
    page.goto((ROOT / "index.html").as_uri())
    page.locator("#import").set_input_files(ROOT / "exemplos/petshop.exemplo.json")
    expect(page.locator("#summary")).to_contain_text("3 itens")
    expect(page.get_by_role("button",name="Importar JSON")).to_be_visible()
    search = page.locator("#globalSearch")
    search.fill("Medicamento fictício")
    page.get_by_role("button", name="Localizar", exact=True).click()
    expect(page.locator(".located-space")).to_contain_text("LOCALIZADO")
    expect(page.locator(".lookup-workspace")).to_have_class("lookup-workspace has-selection")
    assert page.locator(".locator-detail").bounding_box()["x"] > page.locator(".catalog-results").bounding_box()["x"]
    page.set_viewport_size({"width":900,"height":900})
    assert page.locator(".locator-detail").bounding_box()["y"] > page.locator(".catalog-results").bounding_box()["y"]
    page.set_viewport_size({"width":1440,"height":900})
    page.locator(".locator-grid").get_by_role("button", name="Aumentar zoom").click()
    expect(page.locator(".locator-grid .map-tools span")).to_have_text("125%")
    page.get_by_role("button",name="Limpar",exact=True).click()
    expect(search).to_have_value("")
    search.fill("xzz inexistente")
    expect(page.locator(".lookup-empty")).to_contain_text("Nenhum produto encontrado")
    search.fill("medicamento fictíci")
    expect(page.locator(".locate-item")).to_have_count(1)
    search.fill("")
    page.get_by_role("button",name="Sem localização (0)",exact=True).click()
    expect(page.locator(".catalog-actions button[aria-pressed=true]")).to_have_count(1)
    expect(page.locator(".catalog-results .catalog-row")).to_have_count(0)
    page.get_by_role("button",name="Mostrar localizados e não localizados (0)",exact=True).click()
    page.locator(".admin-editor > summary").click()
    page.get_by_role("button", name="Adicionar referência").click()
    ref = page.get_by_role("combobox", name="Referência", exact=True)
    expect(ref).to_be_visible()
    expect(ref.locator("option:checked")).to_have_text("Parede")
    page.get_by_role("button", name="Cadastrar em novo espaço").click()
    modal = page.locator("dialog[open]").last
    modal.get_by_label("Nome comercial").fill("Produto teste navegador")
    modal.get_by_label("Preço (R$)").fill("12,90")
    # Synthetic paste validates app handling, not Windows OS clipboard.
    modal.locator("form").evaluate("""async form => {
      const canvas=document.createElement('canvas');canvas.width=120;canvas.height=80;
      const ctx=canvas.getContext('2d');ctx.fillStyle='#176b5b';ctx.fillRect(0,0,120,80);
      const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));
      const dt=new DataTransfer();dt.items.add(new File([blob],'fixture.png',{type:'image/png'}));
      form.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}));
    }""")
    expect(modal.locator(".full-photo")).to_be_visible()
    expect(modal.get_by_role("button", name="Aplicar recorte")).to_be_enabled()
    img=modal.locator(".full-photo")
    img.scroll_into_view_if_needed()
    expect(img).to_be_visible()
    bounds=img.bounding_box()
    page.mouse.move(bounds["x"]+5,bounds["y"]+5)
    page.mouse.down()
    page.mouse.move(bounds["x"]+bounds["width"]*.75,bounds["y"]+bounds["height"]*.75)
    page.mouse.up()
    modal.get_by_role("button",name="Aplicar recorte").click()
    expect(modal.get_by_role("button",name="Salvar cadastro")).to_be_enabled()
    modal.get_by_role("button",name="Salvar cadastro").click()
    expect(page.locator("#summary")).to_contain_text("4 itens")
    search.fill("Produto teste navegador")
    page.get_by_role("button",name="Localizar",exact=True).click()
    expect(page.locator(".located-space img")).to_be_visible()
    page.get_by_role("button",name="Realocar localização selecionada").click()
    page.locator("dialog[open]").last.get_by_role("button",name="Confirmar movimentação").click()
    expect(page.locator(".located-space img")).to_be_visible()
    with page.expect_download() as download:
        page.locator("#export").click()
    data=json.loads(Path(download.value.path()).read_text(encoding="utf-8"))
    assert any(e["name"] == "Parede" and e["type"] == "wall" for s in data["sectors"] for e in s["plan"]["elements"])
    item=next(i for i in data["items"] if i["name"]=="Produto teste navegador")
    assert item["priceCents"] == 1290 and item["image"]["mime"] == "image/jpeg"
    assert item["image"]["width"] < 120
    assert any(v["itemId"] == item["id"] for v in data["placements"])
    assert not errors, errors
    context.close()
    browser.close()
print("Smoke de navegador aprovado: importação, busca, mapa, cadastro, paste sintético, recorte e exportação.")
